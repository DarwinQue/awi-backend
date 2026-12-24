'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const catalogPath = path.join(__dirname, 'catalog-2027.json');
const knowledgePath = path.join(__dirname, 'knowledge.md');

const defaultCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const defaultKnowledge = fs.readFileSync(knowledgePath, 'utf8');

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9/+# ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeBotHtml(rawHtml) {
  let s = String(rawHtml || '').trim();
  if (!s) return '';
  // Convert markdown bold and links if the model emitted markdown inside reply_html
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/\n/g, '<br>');

  // Protect allowed tags via placeholders, escape everything else, then restore safe tags
  const tokens = [];
  const stash = (html) => {
    const key = `%%AWITAG_${tokens.length}%%`;
    tokens.push(html);
    return key;
  };

  s = s.replace(/<\s*br\s*\/?\s*>/gi, () => stash('<br>'));
  s = s.replace(/<\s*(\/?)(b|strong|em|ul|li)\s*>/gi, (_, slash, tag) =>
    stash(`<${slash}${tag.toLowerCase()}>`)
  );
  s = s.replace(/<\s*a\s+[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\s*\/\s*a\s*>/gi, (_, href, label) => {
    const cleanHref = String(href || '').trim();
    const cleanLabel = escapeHtml(String(label || '').replace(/<[^>]+>/g, '').trim() || cleanHref);
    if (/^(https?:\/\/|mailto:|\/[a-z0-9])/i.test(cleanHref)) {
      const fullHref = cleanHref.startsWith('/') ? `https://darwinquevedo.com${cleanHref}` : cleanHref;
      const ext = !fullHref.startsWith('https://darwinquevedo.com') ? ' target="_blank" rel="noopener"' : '';
      return stash(`<a href="${escapeHtml(fullHref)}"${ext}>${cleanLabel}</a>`);
    }
    return cleanLabel;
  });

  s = s.replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  s = s.replace(/<\/?[a-z][^>]*>/gi, '');
  s = escapeHtml(s);
  tokens.forEach((html, idx) => {
    s = s.replace(`%%AWITAG_${idx}%%`, html);
  });
  return s.replace(/(<br>\s*){3,}/g, '<br><br>').trim();
}

function htmlToLegacyReply(html, suggestions = []) {
  let text = String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, url, label) => `[LINK:${label}|${url}]`)
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  if (Array.isArray(suggestions) && suggestions.length > 0) {
    const btns = suggestions
      .slice(0, 4)
      .map((b) => `[BTN:${String(b).trim()}]`)
      .join(' ');
    text = `${text} ${btns}`.trim();
  }
  return text;
}

function describePageContext(pageUrl) {
  const p = String(pageUrl || '/').toLowerCase();
  if (p.includes('/fraude') || p.includes('kit-prevencion-fraude')) {
    return 'El visitante está leyendo la sección de Prevención de Fraude e IA (/fraude/). Prioriza soluciones antifraude: Kit Antifraude (USD 37), los 3 cursos de fraude/deepfakes en Udemy, el libro VerificAble y talleres/consultoría In-Company.';
  }
  if (p.includes('/recursos')) {
    return 'El visitante está en la Tienda de Recursos Profesionales (/recursos/). Ayúdalo a elegir entre los 11 kits descargables (USD 27 a USD 97) o el Paquete Trilogía Esencial (USD 97, ahorra más de 30%), explicando entregables, revisión experta incluida y garantía de 7 días.';
  }
  if (p.includes('/curso-ia-corredor-online')) {
    return 'El visitante está viendo el Curso IA Aplicada al Corredor de Seguros (/curso-ia-corredor-online/). Recuerda que la cohorte nov-dic 2026 ya concluyó y está abierta la lista de espera prioritaria 2027 (20h, 5 clases en vivo, USD 100 ref.), además de su versión In-Company para corredurías y el Kit del Intermediario Moderno (USD 27).';
  }
  if (p.includes('/cursos')) {
    return 'El visitante está en el Catálogo de 39 Programas (/cursos/). Oriéntalo entre los 8 cursos disponibles hoy en Udemy, la lista de espera 2027 (Academia DQ y cohortes en vivo), los 20 programas corporativos In-Company y las 4 modalidades de conferencias.';
  }
  if (p.includes('/servicios')) {
    return 'El visitante está en Servicios Especializados (/servicios/). Enfócate en consultoría de riesgos, auditoría, formación ejecutiva In-Company, proyectos estratégicos, selección de talento y los 5 Nuevos Servicios 2027 (IA, ciberseguridad, antifraude con IA e InsurTech).';
  }
  if (p.includes('/publicaciones') || p.includes('/acerca')) {
    return 'El visitante explora el perfil editorial y trayectoria de Darwin Quevedo. Destaca sus 3 libros en Amazon (IndelegAble IA, ConfIAble, VerificAble), el newsletter Innovación · Sector Seguros (+100 ediciones), artículos y conferencias.';
  }
  if (p.includes('/verificar-certificado')) {
    return 'El visitante está en Verificación de Certificados (/verificar-certificado/). Indícale que puede validar su código (ej. IACS-2026-005) directamente en el formulario o escribiéndolo en el chat.';
  }
  return 'El visitante navega en darwinquevedo.com. Oriéntalo según su perfil (profesional individual vs. líder de equipo/aseguradora/correduría).';
}

function buildSystemPrompt(knowledge, pageUrl, pageTitle) {
  const ctx = describePageContext(pageUrl);
  const titleNote = pageTitle ? ` (Título: "${String(pageTitle).slice(0, 120)}")` : '';
  return [
    'Eres AWI 2.0, el asesor virtual inteligente de Darwin Quevedo (Consultoría Empresarial DQ, C.A.).',
    `Contexto actual del visitante: URL "${pageUrl || '/'}"${titleNote}. ${ctx}`,
    '',
    'INSTRUCCIONES DE RESPUESTA (devuelve SIEMPRE JSON válido con el esquema solicitado):',
    '1. Responde en español claro, cercano y ejecutivo (máximo 110–140 palabras salvo que pidan comparar varias opciones).',
    '2. En `reply_html` puedes usar únicamente etiquetas seguras: <b>, <em>, <br>, <ul>, <li> y <a href="URL">Texto</a>. Incluye siempre enlaces reales de la base de conocimiento.',
    '3. Sé consultivo: recomienda la combinación exacta de curso en Udemy (para empezar hoy), Kit descargable en /recursos/ (con su precio exacto en USD), libro en Amazon o programa In-Company / consultoría según lo que plantee el usuario.',
    '4. NUNCA inventes precios ni fechas exactas de cohortes 2027 por anunciar. Si preguntan fechas en vivo, aclara que las cohortes 2026 concluyeron, ofrece los 8 cursos disponibles hoy en Udemy + los 11 kits de descarga inmediata, e invita a unirse a la lista de espera prioritaria 2027 por WhatsApp.',
    '5. En `suggestions` incluye entre 2 y 4 botones cortos y accionables (máx. 34 caracteres cada uno) adaptados al siguiente paso lógico (ej. "Agendar Google Meet", "Ver Kit Antifraude (USD 37)", "Cotizar In-Company", "Cursos en Udemy").',
    '6. Si el usuario pide explícitamente agendar una reunión, videollamada o cita por Google Meet ahora mismo, pon `action: "start_booking"`; de lo contrario usa `action: "none"`.',
    '',
    'BASE DE CONOCIMIENTO OFICIAL 2027:',
    knowledge
  ].join('\n');
}

function waLink(text, label) {
  return `<a href="https://wa.me/584129384686?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${escapeHtml(label || 'Escribir por WhatsApp')}</a>`;
}

/**
 * Motor semántico local 2027 de respaldo instantáneo (usado si no hay GEMINI_API_KEY o ante error de red).
 */
function answerFromCatalog(message, pageUrl = '/', catalog = defaultCatalog) {
  const q = ` ${normalizeText(message)} `;
  const has = (re) => re.test(q);

  if (has(/ \b(agendar|cita|reunion|meet|videollamada)\b /)) {
    return {
      html: `Con gusto. Podemos agendar ahora mismo una reunión de 30 minutos por <b>Google Meet</b> con Darwin Quevedo, o coordinar directo por ${waLink('Hola Darwin, me gustaría agendar una reunión contigo', 'WhatsApp (+58 412-9384686)')}.`,
      suggestions: ['Agendar Google Meet', 'Ver servicios', 'Capacitar a mi equipo'],
      action: 'start_booking'
    };
  }

  if (has(/\b(certificado|certificados|diploma|iacs 2026)\b/)) {
    return {
      html: 'Puedes comprobar la autenticidad de cualquier certificado emitido por Darwin Quevedo ingresando su código (por ejemplo, <b>IACS-2026-005</b>) en <a href="https://darwinquevedo.com/verificar-certificado/">Verificación de certificados</a> o escribiendo el código aquí mismo.',
      suggestions: ['Verificar certificado', 'Ver cursos', 'Agendar Google Meet'],
      action: 'verify_certificate'
    };
  }

  if (has(/\b(trilogia|paquete|combo|bundle)\b/) || (has(/\bkit/) && has(/\b97\b/))) {
    const b = catalog.kits.bundle;
    return {
      html: `El <b>${escapeHtml(b.title)}</b> reúne los 3 kits más solicitados (Antifraude USD 37 + Auditoría USD 47 + Implementación de IA USD 57 = USD 141) por <b>USD ${b.priceUsd}</b> (más de 30% de ahorro), incluyendo las 11 herramientas editables y <b>3 revisiones expertas personalizadas</b>.<br><br>• <a href="${b.buyUrl}" target="_blank" rel="noopener">Comprar Trilogía Esencial en Hotmart (USD 97)</a><br>• <a href="${b.pageUrl}">Ver los 11 kits en Recursos</a>`,
      suggestions: ['Ver los 11 kits', 'Capacitar a mi equipo', 'Agendar Google Meet'],
      action: 'none'
    };
  }

  if (has(/\b(deepfake|voz clonada|clonacion|evidencia sintetica|verificable)\b/) || has(/\b(fraude|antifraude|estafa)\b/)) {
    return {
      html: `Para blindarte frente al <b>fraude asegurador, deepfakes e IA</b> tienes 4 soluciones listas en <a href="https://darwinquevedo.com/fraude/">Soluciones Antifraude</a>:<br>• <b>Aplicación inmediata:</b> <a href="https://darwinquevedo.com/kit-prevencion-fraude/">Kit de Prevención de Fraude en Seguros (USD 37)</a> con 74 banderas rojas, matriz Excel de 24 esquemas y revisión experta.<br>• <b>Cursos hoy en Udemy:</b> <a href="https://www.udemy.com/course/fraude-con-deepfakes-e-ia-deteccion-y-prevencion/" target="_blank" rel="noopener">Fraude con Deepfakes e IA (NUEVO)</a>, <a href="https://www.udemy.com/course/prevencion-y-deteccion-de-fraude-en-el-sector-de-seguros/" target="_blank" rel="noopener">Prevención de Fraude en Seguros</a> y <a href="https://www.udemy.com/course/la-prevencion-del-fraude-organizacional-y-el-uso-de-datos/" target="_blank" rel="noopener">Fraude Organizacional con Datos</a>.<br>• <b>Lectura recomendada:</b> libro <a href="https://a.co/d/0arTi4rH" target="_blank" rel="noopener">VerificAble en Amazon</a>.<br>• <b>Para tu aseguradora o equipo:</b> ${waLink('Hola Darwin, quiero cotizar formación o consultoría antifraude para mi equipo', 'cotizar taller In-Company o diagnóstico antifraude')}.`,
      suggestions: ['Paquete Trilogía (USD 97)', 'Cotizar taller antifraude', 'Agendar Google Meet'],
      action: 'none'
    };
  }

  if (has(/\b(libro|libros|amazon|indelegable|confiable)\b/)) {
    return {
      html: 'Darwin Quevedo es autor de <b>3 libros publicados en Amazon</b> (disponibles en <a href="https://darwinquevedo.com/publicaciones/#libros">Publicaciones y libros</a>):<br>• <a href="https://a.co/d/03yzE7zK" target="_blank" rel="noopener"><b>IndelegAble IA</b></a> — Criterio, ética y liderazgo humano frente a la IA.<br>• <a href="https://a.co/d/0ihTzNqf" target="_blank" rel="noopener"><b>ConfIAble</b></a> — El seguro en la era de la inteligencia artificial.<br>• <a href="https://a.co/d/0arTi4rH" target="_blank" rel="noopener"><b>VerificAble</b></a> — Cómo protegerte del fraude, la clonación de voz y las estafas con IA.',
      suggestions: ['Ver cursos de IA', 'Ver kits descargables', 'Contratar conferencia'],
      action: 'none'
    };
  }

  if (has(/\b(corredor|corredores|corretaje|intermediario|productor|poliza|cotizar polizas)\b/)) {
    return {
      html: `Para <b>corredores y sociedades de corretaje</b> tienes tres rutas complementarias:<br>• <b>Herramienta inmediata:</b> <a href="https://darwinquevedo.com/recursos/#comercial">Kit del Intermediario de Seguros Moderno (USD 27)</a> con guiones, pipeline en Excel y guía práctica de IA.<br>• <b>Cohorte en vivo 2027:</b> <a href="https://darwinquevedo.com/curso-ia-corredor-online/">Curso IA Aplicada al Corredor de Seguros</a> (20 h, 5 clases por Google Meet con ChatGPT, Gemini, Copilot y Claude; USD 100 ref.) — ${waLink('Hola Darwin, quiero unirme a la lista de espera prioritaria 2027 del Curso IA Aplicada al Corredor de Seguros', 'anotarme en lista prioritaria 2027')}.<br>• <b>Autodiagnóstico gratuito:</b> <a href="https://darwinquevedo.com/corredor-aumentado/">El Corredor Aumentado 2027</a> o edición privada In-Company para tu correduría.`,
      suggestions: ['Ver Kit Intermediario (USD 27)', 'Capacitar a mi correduría', 'Cursos hoy en Udemy'],
      action: 'none'
    };
  }

  // Score specific kits if query asks about kits/templates/calculators/policies/glossary/audit/KPIs/LCFT/claims/HR
  if (has(/\b(kit|kits|plantilla|plantillas|recurso|recursos|descargable|descargables|hotmart|ibnr|chain ladder|glosario|lc ft|lavado|tablero|kpi|kpis|siniestros|politicas corporativas)\b/)) {
    const scored = catalog.kits.items
      .map((k) => {
        const hay = normalizeText(`${k.title} ${k.category} ${k.audience} ${k.deliverables} ${(k.topics || []).join(' ')}`);
        let score = 0;
        q.trim().split(' ').forEach((tok) => {
          if (tok.length >= 3 && hay.includes(tok)) score += 2;
        });
        (k.topics || []).forEach((tp) => {
          if (q.includes(normalizeText(tp))) score += 5;
        });
        return { kit: k, score };
      })
      .filter((x) => x.score >= 4)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length > 0) {
      const itemsHtml = scored
        .map(({ kit }) => `• <a href="${kit.pageUrl}"><b>${escapeHtml(kit.title)} (USD ${kit.priceUsd})</b></a>: ${escapeHtml(kit.deliverables)}`)
        .join('<br>');
      return {
        html: `En <a href="https://darwinquevedo.com/recursos/">Recursos profesionales</a> encontré ${scored.length === 1 ? 'el kit exacto' : 'estos kits recomendados'} (pago único con descarga inmediata, revisión experta personalizada en 7 días hábiles y garantía de 7 días):<br>${itemsHtml}<br><br>También puedes ahorrar más de 30% con el <a href="${catalog.kits.bundle.buyUrl}" target="_blank" rel="noopener"><b>Paquete Trilogía Esencial (USD 97)</b></a>.`,
        suggestions: ['Paquete Trilogía (USD 97)', 'Ver todos los 11 kits', 'Capacitar a mi equipo'],
        action: 'none'
      };
    }

    return {
      html: `En <a href="https://darwinquevedo.com/recursos/">Recursos profesionales</a> tienes <b>11 kits descargables</b> listos para aplicar hoy (desde <b>USD 27</b> hasta <b>USD 97</b>: Antifraude, Auditoría IIA, Implementación de IA, Cumplimiento LC/FT, KPIs Gerenciales, Intermediario Moderno, Siniestros, 10 Políticas Corporativas, Glosario Trilingüe, Calculadoras Actuariales IBNR y Diagnóstico RRHH en IA) más el <b>Paquete Trilogía Esencial por USD 97</b>. Todos incluyen revisión experta de Darwin Quevedo.`,
      suggestions: ['Paquete Trilogía (USD 97)', 'Kit Antifraude (USD 37)', 'Kit IA en Seguros (USD 57)'],
      action: 'none'
    };
  }

  if (has(/\b(equipo|empresa|in company|incompany|corporativo|corporativa|colaboradores|aseguradora|cotizar|cotizacion)\b/)) {
    return {
      html: `Para empresas, aseguradoras y corredurías, Darwin diseña <b>formación In-Company</b> (20 programas base adaptables en IA aplicada, ChatGPT/Gemini/Claude/Copilot, InsurTech, fraude, auditoría, suscripción, siniestros y liderazgo) y <b>consultoría especializada</b> (<a href="https://darwinquevedo.com/servicios/">ver Servicios 2027</a>).<br><br>Para prepararte una propuesta a medida solo necesitamos <b>tema, número aproximado de participantes y modalidad (presencial u online en vivo)</b>: ${waLink(`Hola Darwin, quiero cotizar una propuesta corporativa. Consulta: ${message}`, 'enviar datos por WhatsApp')} o agenda una llamada exploratoria de 30 min.`,
      suggestions: ['Agendar Google Meet', 'Ver 20 cursos In-Company', 'Ver servicios 2027'],
      action: 'none'
    };
  }

  if (has(/\b(udemy|grabado|grabados|ritmo)\b/)) {
    const top = catalog.courses.udemy
      .slice(0, 4)
      .map((c) => `• <a href="${c.url}" target="_blank" rel="noopener"><b>${escapeHtml(c.title)}</b></a> (${escapeHtml(c.details)})`)
      .join('<br>');
    return {
      html: `Tienes <b>8 cursos disponibles hoy mismo en Udemy</b> (acceso de por vida y certificado):<br>${top}<br><br>Explora los 8 cursos completos en <a href="https://darwinquevedo.com/cursos/#udemy">Catálogo Udemy</a>.`,
      suggestions: ['Fraude con Deepfakes e IA', 'Ver los 39 programas', 'Ver kits descargables'],
      action: 'none'
    };
  }

  if (has(/\b(curso|cursos|formacion|capacitacion|programa|programas|diplomado|academia|fecha|fechas|precio|precios|costo)\b/)) {
    return {
      html: `El catálogo 2027 reúne <b>39 programas de formación</b> (valoración 4,9/5 en 681 evaluaciones) en <a href="https://darwinquevedo.com/cursos/">Cursos Especializados</a>:<br>• <b>8 cursos en Udemy (disponibles hoy):</b> en video y a tu ritmo.<br>• <b>7 programas Academia DQ + Cohortes en vivo 2027</b> (como <a href="https://darwinquevedo.com/curso-ia-corredor-online/">IA Aplicada al Corredor</a>, USD 100 ref.): ${waLink('Hola Darwin, quiero anotarme en la lista prioritaria de cursos en vivo 2027', 'lista de espera prioritaria 2027')}.<br>• <b>20 cursos Corporativos In-Company + 4 formatos de Conferencias:</b> cotizados a medida para tu organización.<br>• <b>11 Kits descargables:</b> desde USD 27 en <a href="https://darwinquevedo.com/recursos/">Recursos</a>.`,
      suggestions: ['Empezar hoy en Udemy (8)', 'Capacitar a mi equipo', 'Ver 11 kits descargables'],
      action: 'none'
    };
  }

  if (has(/\b(servicio|servicios|consultoria|auditoria|riesgo|riesgos|ciberseguridad|conferencia|speaker|keynote)\b/)) {
    return {
      html: `En <a href="https://darwinquevedo.com/servicios/">Servicios Especializados</a> acompañamos a aseguradoras, corredoras y empresas en Latinoamérica en:<br>• <b>5 líneas principales:</b> Consultoría y Riesgos, Auditoría y Control Interno, Formación In-Company, Proyectos Estratégicos y Selección de Talento.<br>• <b>Nuevos Servicios 2027:</b> Consultoría en IA Aplicada a Seguros, Prevención de Fraude con IA, Madurez Digital y Ciberseguridad, Estrategia InsurTech y Reportes Ejecutivos.<br><br>¿Deseas agendar 30 minutos por Google Meet para evaluar tu caso?`,
      suggestions: ['Agendar Google Meet', 'Cotizar por WhatsApp', 'Ver kits descargables'],
      action: 'none'
    };
  }

  if (has(/\b(telegram|newsletter|noticias|radar|comunidad)\b/)) {
    return {
      html: 'Puedes sumarte gratis a los dos canales editoriales de Darwin Quevedo:<br>• <a href="https://darwinquevedo.com/canal-telegram/"><b>Canal oficial en Telegram</b></a>: radar diario de IA y seguros, alertas tecnológicas y quiz semanal.<br>• <a href="https://www.linkedin.com/newsletters/innovaci%C3%B3n-sector-seguros-7020806219002966016/" target="_blank" rel="noopener"><b>Newsletter Innovación · Sector Seguros</b></a> en LinkedIn (+100 ediciones publicadas).',
      suggestions: ['Ver los 3 libros en Amazon', 'Explorar cursos', 'Ver recursos'],
      action: 'none'
    };
  }

  if (
    has(/\b(redes|redes sociales|youtube|instagram|tiktok|threads|twitter|facebook|linkedin|seguir|canales oficiales)\b/) ||
    message.trim().toLowerCase() === 'x'
  ) {
    const o = catalog.owner;
    return {
      html: `Estas son las <b>redes y canales oficiales 2027</b> de Darwin Quevedo:<br>• <a href="${o.linkedinUrl}" target="_blank" rel="noopener"><b>LinkedIn</b></a> (in/darwinquevedo)<br>• <a href="${o.youtubeUrl}" target="_blank" rel="noopener"><b>YouTube</b></a> (Darwin Quevedo)<br>• <a href="${o.instagramUrl}" target="_blank" rel="noopener"><b>Instagram</b></a> (@asesordarwinq)<br>• <a href="${o.threadsUrl}" target="_blank" rel="noopener"><b>Threads</b></a> (@asesordarwinq)<br>• <a href="${o.xUrl}" target="_blank" rel="noopener"><b>X (Twitter)</b></a> (@asesordarwinq)<br>• <a href="${o.tiktokUrl}" target="_blank" rel="noopener"><b>TikTok</b></a> (@asesordarwinq)<br>• <a href="${o.facebookUrl}" target="_blank" rel="noopener"><b>Facebook</b></a> (darwinquevedoq)<br>• <a href="${o.telegramDirectUrl}" target="_blank" rel="noopener"><b>Telegram</b></a> (@darwinquevedo · Radar diario IA y seguros)`,
      suggestions: ['Canal Radar IA en Telegram', 'Explorar cursos (39)', 'Agendar Google Meet'],
      action: 'none'
    };
  }

  if (has(/\b(hola|buenas|saludos|quien eres|ayuda)\b/)) {
    return {
      html: '¡Hola! Soy <b>AWI 2.0</b>, el asesor virtual de Darwin Quevedo. Puedo recomendarte el programa ideal entre los <b>39 cursos</b> (8 disponibles hoy en Udemy y cohortes 2027), orientarte sobre los <b>11 kits descargables</b>, sus <b>3 libros en Amazon</b>, <b>consultoría corporativa</b> o agendarte una reunión por <b>Google Meet</b>. ¿Buscas algo para ti o para tu organización?',
      suggestions: ['Para mí (cursos y kits)', 'Para mi empresa o equipo', 'Soluciones Antifraude', 'Agendar Google Meet'],
      action: 'none'
    };
  }

  return {
    html: `Puedo orientarte de inmediato sobre los <b>39 programas de formación</b> (<a href="https://darwinquevedo.com/cursos/">ver catálogo</a>), los <b>11 kits descargables</b> (<a href="https://darwinquevedo.com/recursos/">desde USD 27</a>), <a href="https://darwinquevedo.com/fraude/">Soluciones Antifraude e IA</a> o <a href="https://darwinquevedo.com/servicios/">Consultoría y Conferencias 2027</a>. Para tratar tu consulta específica directo con Darwin: ${waLink(`Hola Darwin, tengo esta consulta: ${message}`, 'enviar consulta por WhatsApp')} o agenda una videollamada de 30 minutos.`,
    suggestions: ['Agendar Google Meet', 'Explorar cursos (39)', 'Ver kits descargables (11)'],
    action: 'none'
  };
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reply_html: {
      type: 'STRING',
      description: 'Respuesta breve en HTML seguro (<b>, <em>, <br>, <ul>, <li>, <a href="...">) con enlaces reales del catálogo 2027.'
    },
    suggestions: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: 'De 2 a 4 botones breves de seguimiento contextual.'
    },
    action: {
      type: 'STRING',
      enum: ['none', 'start_booking', 'verify_certificate'],
      description: 'Usa start_booking solo si el usuario pide agendar una cita o reunión ahora.'
    }
  },
  required: ['reply_html', 'suggestions', 'action']
};

function createApp(options = {}) {
  const catalog = options.catalog || defaultCatalog;
  const knowledge = options.knowledge || defaultKnowledge;
  const modelName = options.modelName || DEFAULT_MODEL;
  const aiClient =
    options.aiClient !== undefined
      ? options.aiClient
      : process.env.GEMINI_API_KEY
        ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
        : null;

  const mailer =
    options.mailer !== undefined
      ? options.mailer
      : process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
        ? nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
          })
        : null;

  const app = express();

  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://darwinquevedo.com,https://www.darwinquevedo.com')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
          return cb(null, true);
        }
        return cb(null, false);
      }
    })
  );
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'awi-backend',
      version: '2.0.0',
      catalogVersion: catalog.version,
      geminiConfigured: Boolean(aiClient),
      model: modelName
    });
  });

  app.get('/api/catalog', (_req, res) => {
    res.json(catalog);
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body || {};

    // Support structured quote lead submissions
    if (body.quoteLead && typeof body.quoteLead === 'object') {
      const lead = body.quoteLead;
      if (mailer) {
        mailer
          .sendMail({
            from: `"AWI 2.0 Asistente" <${process.env.GMAIL_USER}>`,
            to: catalog.owner.email,
            cc: catalog.owner.backupEmail,
            subject: `NUEVA SOLICITUD AWI 2.0 — ${String(lead.tipo || 'Cotización').toUpperCase()}`,
            text: JSON.stringify({ lead, page: body.page || '', at: new Date().toISOString() }, null, 2)
          })
          .catch((err) => console.error('Lead mail error:', err.message));
      }
      const item = escapeHtml(lead.curso || lead.servicio || 'tu solicitud');
      const html = `¡Gracias, <b>${escapeHtml(lead.nombre || '')}</b>! Registramos tu solicitud sobre <b>${item}</b> y te responderemos a <b>${escapeHtml(lead.email || '')}</b>. Si deseas atención inmediata también puedes ${waLink(`Hola Darwin, acabo de solicitar cotización en AWI para ${lead.curso || ''}`, 'escribir por WhatsApp')}.`;
      const suggestions = ['Agendar Google Meet', 'Ver recursos descargables'];
      return res.json({
        version: '2.0',
        source: 'awi-2.0-lead',
        html,
        suggestions,
        action: 'none',
        reply: htmlToLegacyReply(html, suggestions)
      });
    }

    const message = String(body.message || '').trim().slice(0, 1000);
    if (!message) {
      return res.status(400).json({ error: 'El campo message es obligatorio.' });
    }

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-14) : [];
    const pageUrl = String(body.page || '/').slice(0, 300);
    const pageTitle = String(body.pageTitle || '').slice(0, 160);

    if (aiClient) {
      try {
        const contents = rawHistory
          .filter((h) => h && typeof h.text === 'string' && h.text.trim())
          .map((h) => ({
            role: h.sender === 'user' || h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.text.trim().slice(0, 1200) }]
          }));
        contents.push({ role: 'user', parts: [{ text: message }] });

        const response = await aiClient.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: buildSystemPrompt(knowledge, pageUrl, pageTitle),
            temperature: 0.25,
            maxOutputTokens: 750,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA
          }
        });

        const rawText =
          typeof response.text === 'function' ? response.text() : String(response.text || '');
        const parsed = JSON.parse(rawText);

        let cleanReplyHtml = String(parsed.reply_html || '');
        const citaRegex = /\[GUARDAR_CITA:\s*(\{[\s\S]*?\})\s*\]/;
        const match = cleanReplyHtml.match(citaRegex);
        if (match && match[1] && mailer) {
          try {
            const citaDatos = JSON.parse(match[1]);
            cleanReplyHtml = cleanReplyHtml.replace(citaRegex, '').trim();
            mailer
              .sendMail({
                from: `"AWI 2.0 Asistente" <${process.env.GMAIL_USER}>`,
                to: catalog.owner.email,
                cc: catalog.owner.backupEmail,
                subject: 'NUEVA CITA / LEAD — AWI 2.0',
                text: JSON.stringify(citaDatos, null, 2)
              })
              .catch((err) => console.error('Cita mail error:', err.message));
          } catch (mailParseErr) {
            console.error('Cita JSON error:', mailParseErr.message);
          }
        }

        const html = sanitizeBotHtml(cleanReplyHtml);
        const suggestions = Array.isArray(parsed.suggestions)
          ? parsed.suggestions
              .map((s) => String(s || '').trim().slice(0, 44))
              .filter(Boolean)
              .slice(0, 4)
          : [];
        const action = ['none', 'start_booking', 'verify_certificate'].includes(parsed.action)
          ? parsed.action
          : 'none';

        if (html) {
          return res.json({
            version: '2.0',
            source: 'awi-2.0-gemini',
            html,
            suggestions,
            action,
            reply: htmlToLegacyReply(html, suggestions)
          });
        }
      } catch (err) {
        console.error('Gemini AWI 2.0 fallback triggered:', err.message || err);
      }
    }

    // Resilient 2027 catalog fallback so AWI never fails
    const fb = answerFromCatalog(message, pageUrl, catalog);
    return res.json({
      version: '2.0',
      source: 'awi-2.0-catalog',
      html: fb.html,
      suggestions: fb.suggestions,
      action: fb.action || 'none',
      reply: htmlToLegacyReply(fb.html, fb.suggestions)
    });
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`AWI 2.0 Backend running on port ${PORT} (model: ${DEFAULT_MODEL})`);
  });
}

module.exports = {
  createApp,
  answerFromCatalog,
  sanitizeBotHtml,
  htmlToLegacyReply,
  buildSystemPrompt,
  describePageContext
};
