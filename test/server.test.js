'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createApp, sanitizeBotHtml } = require('../server');

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/health y GET /api/catalog exponen el inventario verificado 2027', async () => {
  const app = createApp({ aiClient: null, mailer: null });
  await withServer(app, async (baseUrl) => {
    const hRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(hRes.status, 200);
    const h = await hRes.json();
    assert.equal(h.ok, true);
    assert.equal(h.version, '2.0.0');

    const cRes = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(cRes.status, 200);
    const c = await cRes.json();
    assert.equal(c.courses.totalPrograms, 39);
    assert.equal(c.courses.udemy.length, 8);
    assert.equal(c.courses.academiaDq2027.length, 7);
    assert.equal(c.kits.items.length, 11);
    assert.equal(c.kits.bundle.priceUsd, 97);
    assert.equal(c.books.items.length, 3);
    assert.equal(c.owner.email, 'ceo@darwinquevedo.com');
    assert.equal(c.owner.youtubeUrl, 'https://www.youtube.com/channel/UCJdn-R_5ODXGznR-jpZGgRw');
    assert.equal(c.owner.instagramUrl, 'https://www.instagram.com/asesordarwinq/');
    assert.equal(c.owner.threadsUrl, 'https://www.threads.com/@asesordarwinq');
    assert.equal(c.owner.xUrl, 'https://x.com/asesordarwinq');
    assert.equal(c.owner.tiktokUrl, 'https://www.tiktok.com/@asesordarwinq');
    assert.equal(c.owner.facebookUrl, 'https://www.facebook.com/darwinquevedoq');
    assert.ok(Array.isArray(c.owner.socialAccounts) && c.owner.socialAccounts.length >= 9);
  });
});

test('POST /api/chat usa @google/genai models.generateContent con contexto de página e historial', async () => {
  let capturedArgs = null;
  const mockAi = {
    models: {
      async generateContent(args) {
        capturedArgs = args;
        return {
          text: JSON.stringify({
            reply_html:
              'Te recomiendo el <a href="https://darwinquevedo.com/kit-prevencion-fraude/">Kit de Prevención de Fraude (USD 37)</a> y el curso <b>Fraude con Deepfakes e IA</b>.<script>alert(1)</script>',
            suggestions: ['Ver Kit Antifraude (USD 37)', 'Cursos de fraude en Udemy', 'Agendar Google Meet'],
            action: 'none'
          })
        };
      }
    }
  };

  const app = createApp({ aiClient: mockAi, mailer: null, modelName: 'gemini-2.5-flash' });
  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Somos un equipo de siniestros de 12 personas y nos preocupa la evidencia alterada con IA.',
        history: [{ sender: 'user', text: 'Hola AWI' }, { sender: 'bot', text: '¡Hola! ¿Cómo te ayudo?' }],
        page: 'https://darwinquevedo.com/fraude/',
        pageTitle: 'Prevención y Detección de Fraude en Seguros e IA'
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.version, '2.0');
    assert.equal(data.source, 'awi-2.0-gemini');
    assert.equal(capturedArgs.model, 'gemini-2.5-flash');
    assert.equal(capturedArgs.contents.length, 3);
    assert.match(capturedArgs.config.systemInstruction, /\/fraude\//);
    assert.doesNotMatch(data.html, /<script>/i);
    assert.match(data.html, /Kit de Prevención de Fraude \(USD 37\)/);
    assert.equal(data.suggestions.length, 3);
    assert.match(data.reply, /\[LINK:Kit de Prevención de Fraude \(USD 37\)\|https:\/\/darwinquevedo\.com\/kit-prevencion-fraude\/\]/);
    assert.match(data.reply, /\[BTN:Agendar Google Meet\]/);
  });
});

test('POST /api/chat cae con gracia al motor semántico 2027 si Gemini falla o no está configurado', async () => {
  const failingAi = {
    models: {
      async generateContent() {
        throw new Error('Quota temporarily exceeded');
      }
    }
  };

  const app = createApp({ aiClient: failingAi, mailer: null });
  await withServer(app, async (baseUrl) => {
    const cases = [
      { q: '¿Qué incluye el paquete trilogía esencial?', expect: /USD 97/ },
      { q: '¿Qué libros tiene Darwin en Amazon?', expect: /IndelegAble IA/ },
      { q: 'Necesito una calculadora de reservas IBNR y Chain Ladder', expect: /Suite de Calculadoras Técnicas del Seguro \(USD 97\)/ },
      { q: 'Soy corredor de seguros y quiero usar IA para pólizas', expect: /Kit del Intermediario de Seguros Moderno \(USD 27\)/ },
      { q: 'Quiero agendar una reunión por Google Meet', expect: /Google Meet/, action: 'start_booking' },
      {
        q: '¿Cuáles son las redes sociales y el canal de YouTube de Darwin?',
        expect: /(?=.*youtube\.com\/channel\/UCJdn-R_5ODXGznR-jpZGgRw)(?=.*instagram\.com\/asesordarwinq)(?=.*threads\.com\/@asesordarwinq)(?=.*x\.com\/asesordarwinq)(?=.*tiktok\.com\/@asesordarwinq)/i
      }
    ];

    for (const c of cases) {
      const res = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: c.q, page: '/' })
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.source, 'awi-2.0-catalog');
      assert.match(data.html, c.expect);
      if (c.action) assert.equal(data.action, c.action);
    }
  });
});

test('sanitizeBotHtml neutraliza etiquetas y esquemas peligrosos conservando enlaces seguros', () => {
  const out = sanitizeBotHtml(
    '<b>Hola</b> <img src=x onerror=alert(1)> <a href="javascript:alert(1)">malo</a> <a href="/recursos/">Recursos</a>'
  );
  assert.doesNotMatch(out, /onerror|javascript:/i);
  assert.match(out, /<b>Hola<\/b>/);
  assert.match(out, /<a href="https:\/\/darwinquevedo\.com\/recursos\/">Recursos<\/a>/);
});
