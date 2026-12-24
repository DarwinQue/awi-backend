#!/usr/bin/env node
/**
 * Automatizador multi-red Edición 2027 — Darwin Quevedo
 *
 * Uso:
 *   node scripts/sync-social-2027.mjs --dry-run
 *   node scripts/sync-social-2027.mjs --apply --assets-dir ./assets2027
 *
 * Usa únicamente módulos nativos de Node.js 22 (sin dependencias adicionales)
 * y nunca imprime ni registra valores de credenciales.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const YOUTUBE_VIDEO_ID = 'ZuMHpTDr-U4';

const COPY_2027 = {
  youtubeChannelDescription: [
    'Canal oficial de Darwin Quevedo — CEO de Consultoría Empresarial DQ, C.A.',
    '',
    'Más de 20 años de experiencia en finanzas, auditoría, gestión de riesgos, prevención de fraude, InsurTech e inteligencia artificial aplicada al sector asegurador y financiero en Latinoamérica.',
    '',
    'Qué encontrarás aquí (Edición 2027):',
    '• Prevención y detección de fraude con IA y deepfakes',
    '• IA aplicada a seguros, suscripción, siniestros y corretaje',
    '• Auditoría estratégica, control interno y gobierno de IA',
    '• InsurTech, tendencias y transformación digital en LATAM',
    '',
    'Recursos y formación oficial:',
    '• 39 programas de formación (8 cursos disponibles hoy en Udemy): https://darwinquevedo.com/cursos/',
    '• 11 kits profesionales editables + Paquete Trilogía Esencial: https://darwinquevedo.com/recursos/',
    '• Soluciones Antifraude e IA: https://darwinquevedo.com/fraude/',
    '• 3 libros en Amazon (IndelegAble IA · ConfIAble · VerificAble): https://darwinquevedo.com/publicaciones/#libros',
    '• Canal Radar IA y Seguros en Telegram: https://t.me/darwinquevedo',
    '• Consultoría y conferencias: https://darwinquevedo.com/servicios/',
    '• Contacto directo: ceo@darwinquevedo.com | https://darwinquevedo.com/contacto/'
  ].join('\n'),
  youtubeKeywords:
    '"darwin quevedo" "inteligencia artificial en seguros" "prevención de fraude" deepfakes insurtech auditoría "gestión de riesgos" "control interno" seguros latinoamérica sudeaseg',
  youtubeVideoTitle: 'Fraude con IA y Deepfakes en Seguros: Cómo Detectarlos y Prevenirlos (Edición 2027)',
  youtubeVideoDescription: [
    'El fraude potenciado por inteligencia artificial (voz clonada, imágenes de siniestros alteradas e identidades sintéticas) ya es un riesgo operativo real en aseguradoras, corredoras y empresas de Latinoamérica.',
    '',
    'Profundiza con las herramientas y formación Edición 2027:',
    '• Curso Udemy (NUEVO) — Fraude con Deepfakes e IA: Detección y Prevención: https://www.udemy.com/course/fraude-con-deepfakes-e-ia-deteccion-y-prevencion/',
    '• Kit de Prevención de Fraude en Seguros (USD 37, editable Excel + 74 banderas rojas): https://darwinquevedo.com/kit-prevencion-fraude/',
    '• Libro VerificAble en Amazon: https://a.co/d/0arTi4rH',
    '• Hub de Soluciones Antifraude e IA: https://darwinquevedo.com/fraude/',
    '• Talleres y consultoría In-Company: https://darwinquevedo.com/contacto/',
    '',
    'Conecta con Darwin Quevedo:',
    'Web: https://darwinquevedo.com | Telegram: https://t.me/darwinquevedo | LinkedIn: https://www.linkedin.com/in/darwinquevedo/'
  ].join('\n'),
  youtubeVideoTags: [
    'fraude con IA',
    'deepfakes',
    'prevención de fraude en seguros',
    'Darwin Quevedo',
    'insurtech',
    'inteligencia artificial',
    'auditoría',
    'siniestros',
    'ciberseguridad',
    'seguros latinoamérica'
  ],
  xBio: 'Consultor y conferencista +20 años en seguros, riesgos, antifraude e IA. 39 programas, 11 kits editables y 3 libros en Amazon. darwinquevedo.com',
  xTweet: [
    'Edición 2027 disponible en darwinquevedo.com 🚀',
    '',
    '• 39 programas de formación (8 cursos disponibles hoy en Udemy)',
    '• 11 kits editables con revisión experta',
    '• 3 libros en Amazon: IndelegAble IA, ConfIAble y VerificAble',
    '• Consultoría y conferencias en IA, riesgos y antifraude',
    '',
    'Explora todo aquí: https://darwinquevedo.com'
  ].join('\n'),
  linkedinPost: [
    'Presentamos la Edición 2027 de darwinquevedo.com: un ecosistema integral para aseguradoras, corredoras y líderes que buscan convertir la inteligencia artificial, la gestión de riesgos y la prevención del fraude en resultados medibles.',
    '',
    'Qué ya está disponible hoy:',
    '• 39 programas de formación (incluyendo 8 cursos a tu ritmo en Udemy, como "Fraude con Deepfakes e IA").',
    '• 11 kits profesionales descargables (Excel editable + PDF + revisión experta personalizada) y el Paquete Trilogía Esencial.',
    '• 3 libros en Amazon: IndelegAble IA, ConfIAble y VerificAble.',
    '• 5 nuevos servicios 2027: Consultoría en IA Aplicada a Seguros, Prevención de Fraude con IA, Madurez Digital y Ciberseguridad, Estrategia InsurTech y Reportes Ejecutivos.',
    '',
    'Visita https://darwinquevedo.com o únete al radar diario en Telegram: https://t.me/darwinquevedo',
    '',
    '#Seguros #InteligenciaArtificial #InsurTech #PrevenciónDeFraude #GestiónDeRiesgos #Auditoría'
  ].join('\n'),
  facebookPost: [
    '¡Ya está activa la Edición 2027 de darwinquevedo.com!',
    '',
    'Encuentra en un solo lugar:',
    '• 39 programas de formación (8 cursos en Udemy disponibles hoy y lista de espera prioritaria 2027).',
    '• 11 kits descargables para auditoría, fraude, IA, siniestros, KPIs y cálculo técnico.',
    '• 3 libros publicados en Amazon: IndelegAble IA, ConfIAble y VerificAble.',
    '• Consultoría estratégica y conferencias en Latinoamérica.',
    '',
    'Conoce más en https://darwinquevedo.com y síguenos en Telegram: https://t.me/darwinquevedo'
  ].join('\n'),
  threadsPost: [
    'Lanzamos la Edición 2027 de darwinquevedo.com.',
    '',
    '39 programas de formación (8 cursos hoy en Udemy), 11 kits editables con revisión experta, 3 libros en Amazon y nuevos servicios de IA y antifraude para el sector asegurador.',
    '',
    'Todo en: https://darwinquevedo.com'
  ].join('\n'),
  tiktokCaption:
    'Edición 2027: cómo detectar fraude con deepfakes e IA en seguros. Conoce el curso, el kit editable y el libro VerificAble en darwinquevedo.com/fraude #Seguros #InteligenciaArtificial #FraudeIA #Deepfakes #InsurTech'
};

function parseArgs(argv) {
  const apply = argv.includes('--apply');
  const dryRun = !apply || argv.includes('--dry-run');
  const assetsIdx = argv.indexOf('--assets-dir');
  const assetsDir =
    assetsIdx !== -1 && argv[assetsIdx + 1]
      ? path.resolve(argv[assetsIdx + 1])
      : path.resolve(process.env.SOCIAL_ASSETS_DIR || path.join(process.cwd(), 'assets2027'));
  return { apply: apply && !argv.includes('--dry-run'), dryRun: argv.includes('--dry-run') || !apply, assetsDir };
}

function rfc3986Encode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function buildOAuth1Header({ method, url, params = {}, apiKey, apiSecret, accessToken, accessTokenSecret }) {
  const parsed = new URL(url);
  const baseUrl = `${parsed.origin}${parsed.pathname}`;
  const oauthParams = {
    oauth_consumer_key: apiKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: accessToken,
    oauth_version: '1.0'
  };

  const allPairs = [];
  for (const [k, v] of parsed.searchParams.entries()) {
    allPairs.push([rfc3986Encode(k), rfc3986Encode(v)]);
  }
  for (const [k, v] of Object.entries(params)) {
    allPairs.push([rfc3986Encode(k), rfc3986Encode(String(v))]);
  }
  for (const [k, v] of Object.entries(oauthParams)) {
    allPairs.push([rfc3986Encode(k), rfc3986Encode(v)]);
  }
  allPairs.sort((a, b) => (a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0])));

  const normalized = allPairs.map(([k, v]) => `${k}=${v}`).join('&');
  const signatureBase = `${method.toUpperCase()}&${rfc3986Encode(baseUrl)}&${rfc3986Encode(normalized)}`;
  const signingKey = `${rfc3986Encode(apiSecret)}&${rfc3986Encode(accessTokenSecret)}`;
  oauthParams.oauth_signature = crypto.createHmac('sha1', signingKey).update(signatureBase).digest('base64');

  const headerFields = Object.keys(oauthParams)
    .sort()
    .map((k) => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`)
    .join(', ');
  return `OAuth ${headerFields}`;
}

function readAsset(assetsDir, filename) {
  const fullPath = path.join(assetsDir, filename);
  if (!fs.existsSync(fullPath)) {
    return { exists: false, path: fullPath, buffer: null };
  }
  return { exists: true, path: fullPath, buffer: fs.readFileSync(fullPath) };
}

async function safeJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text.slice(0, 300) };
  }
}

async function syncYouTube({ apply, assetsDir }) {
  const token = process.env.YOUTUBE_OAUTH_TOKEN_2027 || process.env.YOUTUBE_ACCESS_TOKEN;
  const tokenSource = process.env.YOUTUBE_OAUTH_TOKEN_2027
    ? 'YOUTUBE_OAUTH_TOKEN_2027'
    : process.env.YOUTUBE_ACCESS_TOKEN
      ? 'YOUTUBE_ACCESS_TOKEN'
      : null;

  const banner = readAsset(assetsDir, 'youtube-banner-darwin-quevedo-2027.png');
  const thumb = readAsset(assetsDir, 'youtube-miniatura-fraude-ia-2027.png');

  if (!token) {
    return { platform: 'YouTube', status: 'skipped', reason: 'Credencial no configurada (YOUTUBE_OAUTH_TOKEN_2027 / YOUTUBE_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'YouTube',
      status: 'ready (dry-run)',
      credentialVar: tokenSource,
      assets: {
        banner: banner.exists ? 'found' : `missing (${banner.path})`,
        thumbnail: thumb.exists ? 'found' : `missing (${thumb.path})`
      },
      actions: [
        'GET /youtube/v3/channels?part=snippet,brandingSettings&mine=true',
        'POST /upload/youtube/v3/channelBanners/insert',
        'PUT /youtube/v3/channels?part=brandingSettings (banner + descripción + keywords 2027)',
        `POST /upload/youtube/v3/thumbnails/set?videoId=${YOUTUBE_VIDEO_ID}`,
        `PUT /youtube/v3/videos?part=snippet (${YOUTUBE_VIDEO_ID})`
      ]
    };
  }

  const headers = { Authorization: `Bearer ${token}` };
  const chRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,brandingSettings&mine=true', { headers });
  const chData = await safeJson(chRes);
  if (!chRes.ok || !chData.items?.length) {
    return { platform: 'YouTube', status: 'error', httpStatus: chRes.status, message: chData?.error?.message || 'Canal no encontrado o token inválido/expirado' };
  }

  const channel = chData.items[0];
  let bannerExternalUrl = channel.brandingSettings?.image?.bannerExternalUrl;
  if (banner.exists) {
    const bRes = await fetch('https://www.googleapis.com/upload/youtube/v3/channelBanners/insert?uploadType=media', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'image/png' },
      body: banner.buffer
    });
    const bData = await safeJson(bRes);
    if (!bRes.ok || !bData.url) {
      return { platform: 'YouTube', status: 'error', step: 'bannerUpload', httpStatus: bRes.status, message: bData?.error?.message || 'Fallo subiendo banner' };
    }
    bannerExternalUrl = bData.url;
  }

  const updateChannelBody = {
    id: channel.id,
    brandingSettings: {
      channel: {
        ...channel.brandingSettings?.channel,
        description: COPY_2027.youtubeChannelDescription,
        keywords: COPY_2027.youtubeKeywords
      },
      image: bannerExternalUrl ? { bannerExternalUrl } : channel.brandingSettings?.image
    }
  };
  const updRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=brandingSettings', {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(updateChannelBody)
  });
  if (!updRes.ok) {
    const err = await safeJson(updRes);
    return { platform: 'YouTube', status: 'error', step: 'channelUpdate', httpStatus: updRes.status, message: err?.error?.message || 'Fallo actualizando canal' };
  }

  if (thumb.exists) {
    const tRes = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${YOUTUBE_VIDEO_ID}&uploadType=media`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'image/png' },
      body: thumb.buffer
    });
    if (!tRes.ok) {
      const err = await safeJson(tRes);
      return { platform: 'YouTube', status: 'partial', step: 'thumbnailUpload', httpStatus: tRes.status, message: err?.error?.message || 'Canal actualizado, fallo en miniatura' };
    }
  }

  const vGetRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${YOUTUBE_VIDEO_ID}`, { headers });
  const vGet = await safeJson(vGetRes);
  if (vGetRes.ok && vGet.items?.length) {
    const snippet = vGet.items[0].snippet;
    const vUpdRes = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet', {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: YOUTUBE_VIDEO_ID,
        snippet: {
          title: COPY_2027.youtubeVideoTitle,
          description: COPY_2027.youtubeVideoDescription,
          tags: COPY_2027.youtubeVideoTags,
          categoryId: snippet.categoryId || '27',
          ...(snippet.defaultLanguage ? { defaultLanguage: snippet.defaultLanguage } : {})
        }
      })
    });
    if (!vUpdRes.ok) {
      const err = await safeJson(vUpdRes);
      return { platform: 'YouTube', status: 'partial', step: 'videoUpdate', httpStatus: vUpdRes.status, message: err?.error?.message || 'Canal y miniatura actualizados, fallo en metadata de video' };
    }
  }

  return { platform: 'YouTube', status: 'updated', channelId: channel.id, videoId: YOUTUBE_VIDEO_ID };
}

async function syncX({ apply, assetsDir }) {
  const apiKey = process.env.X_API_KEY;
  const apiSecret = process.env.X_API_SECRET;
  const accessToken = process.env.X_ACCESS_TOKEN;
  const accessTokenSecret = process.env.X_ACCESS_TOKEN_SECRET;
  const header = readAsset(assetsDir, 'x-header-darwin-quevedo-2027.png');
  const avatar = readAsset(assetsDir, 'youtube-avatar-darwin-quevedo-2027.png');

  if (!apiKey || !apiSecret || !accessToken || !accessTokenSecret) {
    return {
      platform: 'X (@asesordarwinq)',
      status: 'skipped',
      reason: 'Faltan variables OAuth 1.0a (X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET)'
    };
  }
  if (!apply) {
    return {
      platform: 'X (@asesordarwinq)',
      status: 'ready (dry-run)',
      bioLength: COPY_2027.xBio.length,
      assets: {
        header: header.exists ? 'found' : `missing (${header.path})`,
        avatar: avatar.exists ? 'found' : `missing (${avatar.path})`
      },
      actions: [
        'POST /1.1/account/update_profile_banner.json',
        'POST /1.1/account/update_profile_image.json',
        'POST /1.1/account/update_profile.json',
        'POST upload.twitter.com/1.1/media/upload.json + POST api.x.com/2/tweets'
      ]
    };
  }

  const creds = { apiKey, apiSecret, accessToken, accessTokenSecret };
  const postForm = async (url, params) => {
    const body = new URLSearchParams(params).toString();
    const auth = buildOAuth1Header({ method: 'POST', url, params, ...creds });
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: auth, 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    return { res, data: await safeJson(res) };
  };

  if (header.exists) {
    const { res, data } = await postForm('https://api.twitter.com/1.1/account/update_profile_banner.json', {
      banner: header.buffer.toString('base64')
    });
    if (!res.ok) {
      return { platform: 'X (@asesordarwinq)', status: 'error', step: 'banner', httpStatus: res.status, message: data?.errors?.[0]?.message || 'Fallo actualizando banner' };
    }
  }

  if (avatar.exists) {
    const { res, data } = await postForm('https://api.twitter.com/1.1/account/update_profile_image.json', {
      image: avatar.buffer.toString('base64')
    });
    if (!res.ok) {
      return { platform: 'X (@asesordarwinq)', status: 'partial', step: 'avatar', httpStatus: res.status, message: data?.errors?.[0]?.message || 'Fallo actualizando avatar' };
    }
  }

  const prof = await postForm('https://api.twitter.com/1.1/account/update_profile.json', {
    name: 'Darwin Quevedo',
    url: 'https://darwinquevedo.com',
    description: COPY_2027.xBio
  });
  if (!prof.res.ok) {
    return { platform: 'X (@asesordarwinq)', status: 'partial', step: 'profile', httpStatus: prof.res.status, message: prof.data?.errors?.[0]?.message || 'Fallo actualizando perfil' };
  }

  let mediaId = null;
  if (header.exists) {
    const media = await postForm('https://upload.twitter.com/1.1/media/upload.json', {
      media_data: header.buffer.toString('base64')
    });
    if (media.res.ok && media.data.media_id_string) {
      mediaId = media.data.media_id_string;
    }
  }

  const tweetUrl = 'https://api.x.com/2/tweets';
  const tweetAuth = buildOAuth1Header({ method: 'POST', url: tweetUrl, ...creds });
  const tweetPayload = mediaId
    ? { text: COPY_2027.xTweet, media: { media_ids: [mediaId] } }
    : { text: COPY_2027.xTweet };
  const tRes = await fetch(tweetUrl, {
    method: 'POST',
    headers: { Authorization: tweetAuth, 'Content-Type': 'application/json' },
    body: JSON.stringify(tweetPayload)
  });
  const tData = await safeJson(tRes);
  if (!tRes.ok) {
    return { platform: 'X (@asesordarwinq)', status: 'partial', step: 'tweet', httpStatus: tRes.status, message: tData?.detail || tData?.title || 'Perfil actualizado, fallo publicando tweet' };
  }

  return { platform: 'X (@asesordarwinq)', status: 'updated', tweetId: tData?.data?.id };
}

async function syncLinkedIn({ apply, assetsDir }) {
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  const cover = readAsset(assetsDir, 'x-header-darwin-quevedo-2027.png');
  if (!token) {
    return { platform: 'LinkedIn (in/darwinquevedo)', status: 'skipped', reason: 'Credencial no configurada (LINKEDIN_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'LinkedIn (in/darwinquevedo)',
      status: 'ready (dry-run)',
      assets: { cover: cover.exists ? 'found' : `missing (${cover.path})` },
      actions: [
        'GET /v2/userinfo',
        'POST /rest/images?action=initializeUpload + PUT uploadUrl',
        'POST /rest/posts (publicación ejecutiva Edición 2027)'
      ]
    };
  }

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'LinkedIn-Version': '202501',
    'X-Restli-Protocol-Version': '2.0.0'
  };
  const meRes = await fetch('https://api.linkedin.com/v2/userinfo', { headers: { Authorization: `Bearer ${token}` } });
  const me = await safeJson(meRes);
  if (!meRes.ok || !me.sub) {
    return { platform: 'LinkedIn (in/darwinquevedo)', status: 'error', httpStatus: meRes.status, message: me?.message || 'No se pudo obtener sub de LinkedIn' };
  }

  const author = `urn:li:person:${me.sub}`;
  let imageUrn = null;
  if (cover.exists) {
    const initRes = await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ initializeUploadRequest: { owner: author } })
    });
    const initData = await safeJson(initRes);
    const uploadUrl = initData?.value?.uploadUrl;
    const urn = initData?.value?.image;
    if (initRes.ok && uploadUrl && urn) {
      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/png' },
        body: cover.buffer
      });
      if (putRes.ok) {
        imageUrn = urn;
      }
    }
  }

  const postBody = {
    author,
    commentary: COPY_2027.linkedinPost,
    visibility: 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
    ...(imageUrn
      ? { content: { media: { title: 'Darwin Quevedo — Edición 2027', id: imageUrn } } }
      : {})
  };
  const postRes = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify(postBody)
  });
  if (!postRes.ok) {
    const err = await safeJson(postRes);
    return { platform: 'LinkedIn (in/darwinquevedo)', status: 'error', step: 'post', httpStatus: postRes.status, message: err?.message || 'Fallo publicando en LinkedIn' };
  }

  return { platform: 'LinkedIn (in/darwinquevedo)', status: 'published', postUrn: postRes.headers.get('x-restli-id') || 'ok' };
}

async function syncFacebook({ apply }) {
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) {
    return { platform: 'Facebook (darwinquevedoq)', status: 'skipped', reason: 'Credencial no configurada (FACEBOOK_PAGE_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'Facebook (darwinquevedoq)',
      status: 'ready (dry-run)',
      actions: ['GET graph.facebook.com/v21.0/me?fields=id,name', 'POST /v21.0/{pageId}/feed (Edición 2027)']
    };
  }

  const meRes = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${encodeURIComponent(token)}`);
  const me = await safeJson(meRes);
  if (!meRes.ok || !me.id) {
    return { platform: 'Facebook (darwinquevedoq)', status: 'error', httpStatus: meRes.status, message: me?.error?.message || 'Token de página inválido' };
  }

  const feedRes = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(me.id)}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: COPY_2027.facebookPost, link: 'https://darwinquevedo.com', access_token: token })
  });
  const feedData = await safeJson(feedRes);
  if (!feedRes.ok) {
    return { platform: 'Facebook (darwinquevedoq)', status: 'error', step: 'feed', httpStatus: feedRes.status, message: feedData?.error?.message || 'Fallo publicando en página' };
  }

  return { platform: 'Facebook (darwinquevedoq)', status: 'published', pageId: me.id, postId: feedData.id };
}

async function syncThreads({ apply }) {
  const token = process.env.THREADS_ACCESS_TOKEN;
  if (!token) {
    return { platform: 'Threads (@asesordarwinq)', status: 'skipped', reason: 'Credencial no configurada (THREADS_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'Threads (@asesordarwinq)',
      status: 'ready (dry-run)',
      actions: ['GET graph.threads.net/v1.0/me?fields=id,username', 'POST /v1.0/{id}/threads + /threads_publish']
    };
  }

  const meRes = await fetch(`https://graph.threads.net/v1.0/me?fields=id,username&access_token=${encodeURIComponent(token)}`);
  const me = await safeJson(meRes);
  if (!meRes.ok || !me.id) {
    return { platform: 'Threads (@asesordarwinq)', status: 'error', httpStatus: meRes.status, message: me?.error?.message || 'Token de Threads inválido' };
  }

  const cRes = await fetch(`https://graph.threads.net/v1.0/${encodeURIComponent(me.id)}/threads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ media_type: 'TEXT', text: COPY_2027.threadsPost, access_token: token }).toString()
  });
  const cData = await safeJson(cRes);
  if (!cRes.ok || !cData.id) {
    return { platform: 'Threads (@asesordarwinq)', status: 'error', step: 'container', httpStatus: cRes.status, message: cData?.error?.message || 'Fallo creando contenedor Threads' };
  }

  const pRes = await fetch(`https://graph.threads.net/v1.0/${encodeURIComponent(me.id)}/threads_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: cData.id, access_token: token }).toString()
  });
  const pData = await safeJson(pRes);
  if (!pRes.ok) {
    return { platform: 'Threads (@asesordarwinq)', status: 'error', step: 'publish', httpStatus: pRes.status, message: pData?.error?.message || 'Fallo publicando en Threads' };
  }

  return { platform: 'Threads (@asesordarwinq)', status: 'published', postId: pData.id };
}

async function syncInstagram({ apply }) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    return { platform: 'Instagram (@asesordarwinq)', status: 'skipped', reason: 'Credencial no configurada (INSTAGRAM_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'Instagram (@asesordarwinq)',
      status: 'ready (dry-run)',
      actions: [
        'GET graph.facebook.com/v21.0/me/accounts (o graph.instagram.com/v21.0/me)',
        'Publicación de carrusel si INSTAGRAM_PUBLIC_IMAGE_URLS está definida'
      ]
    };
  }

  let igUserId = process.env.INSTAGRAM_IG_USER_ID || null;
  let host = 'https://graph.facebook.com/v21.0';
  if (!igUserId) {
    const fbRes = await fetch(`https://graph.facebook.com/v21.0/me/accounts?fields=instagram_business_account{id,username}&access_token=${encodeURIComponent(token)}`);
    const fbData = await safeJson(fbRes);
    const linked = fbData?.data?.find((p) => p.instagram_business_account?.id)?.instagram_business_account;
    if (fbRes.ok && linked?.id) {
      igUserId = linked.id;
    } else {
      host = 'https://graph.instagram.com/v21.0';
      const igRes = await fetch(`${host}/me?fields=id,username&access_token=${encodeURIComponent(token)}`);
      const igData = await safeJson(igRes);
      if (!igRes.ok || !igData.id) {
        return { platform: 'Instagram (@asesordarwinq)', status: 'error', httpStatus: igRes.status, message: igData?.error?.message || 'Token de Instagram inválido' };
      }
      igUserId = igData.id;
    }
  }

  const publicUrls = (process.env.INSTAGRAM_PUBLIC_IMAGE_URLS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);
  if (!publicUrls.length) {
    return {
      platform: 'Instagram (@asesordarwinq)',
      status: 'verified_token_only',
      igUserId,
      message: 'Identidad verificada. Define INSTAGRAM_PUBLIC_IMAGE_URLS (URLs HTTPS públicas) para publicar carruseles por API.'
    };
  }

  const childIds = [];
  for (const imageUrl of publicUrls) {
    const itemRes = await fetch(`${host}/${encodeURIComponent(igUserId)}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ image_url: imageUrl, is_carousel_item: 'true', access_token: token }).toString()
    });
    const itemData = await safeJson(itemRes);
    if (!itemRes.ok || !itemData.id) {
      return { platform: 'Instagram (@asesordarwinq)', status: 'error', step: 'carouselItem', httpStatus: itemRes.status, message: itemData?.error?.message || 'Fallo creando lámina de carrusel' };
    }
    childIds.push(itemData.id);
  }

  const parentRes = await fetch(`${host}/${encodeURIComponent(igUserId)}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption: COPY_2027.linkedinPost.slice(0, 2100),
      access_token: token
    }).toString()
  });
  const parentData = await safeJson(parentRes);
  if (!parentRes.ok || !parentData.id) {
    return { platform: 'Instagram (@asesordarwinq)', status: 'error', step: 'carouselContainer', httpStatus: parentRes.status, message: parentData?.error?.message || 'Fallo creando contenedor de carrusel' };
  }

  const pubRes = await fetch(`${host}/${encodeURIComponent(igUserId)}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: parentData.id, access_token: token }).toString()
  });
  const pubData = await safeJson(pubRes);
  if (!pubRes.ok) {
    return { platform: 'Instagram (@asesordarwinq)', status: 'error', step: 'publish', httpStatus: pubRes.status, message: pubData?.error?.message || 'Fallo publicando carrusel en Instagram' };
  }

  return { platform: 'Instagram (@asesordarwinq)', status: 'published', postId: pubData.id };
}

async function syncTikTok({ apply }) {
  const token = process.env.TIKTOK_ACCESS_TOKEN;
  if (!token) {
    return { platform: 'TikTok (@asesordarwinq)', status: 'skipped', reason: 'Credencial no configurada (TIKTOK_ACCESS_TOKEN)' };
  }
  if (!apply) {
    return {
      platform: 'TikTok (@asesordarwinq)',
      status: 'ready (dry-run)',
      actions: [
        'GET open.tiktokapis.com/v2/user/info/',
        'POST /v2/post/publish/content/init/ (si TIKTOK_PUBLIC_IMAGE_URLS está definida)'
      ]
    };
  }

  const meRes = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const me = await safeJson(meRes);
  if (!meRes.ok || me?.error?.code && me.error.code !== 'ok') {
    return { platform: 'TikTok (@asesordarwinq)', status: 'error', httpStatus: meRes.status, message: me?.error?.message || 'Token de TikTok inválido' };
  }

  const publicUrls = (process.env.TIKTOK_PUBLIC_IMAGE_URLS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);
  if (!publicUrls.length) {
    return {
      platform: 'TikTok (@asesordarwinq)',
      status: 'verified_token_only',
      username: me?.data?.user?.username || 'ok',
      message: 'Identidad verificada. Define TIKTOK_PUBLIC_IMAGE_URLS (URLs HTTPS de dominio verificado) para enviar el carrusel en Modo Foto.'
    };
  }

  const initRes = await fetch('https://open.tiktokapis.com/v2/post/publish/content/init/', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      post_info: {
        title: 'Edición 2027 · Antifraude e IA',
        description: COPY_2027.tiktokCaption,
        privacy_level: 'SELF_ONLY'
      },
      source_info: {
        source: 'PULL_FROM_URL',
        photo_cover_index: 0,
        photo_images: publicUrls
      },
      post_mode: 'MEDIA_UPLOAD',
      media_type: 'PHOTO'
    })
  });
  const initData = await safeJson(initRes);
  if (!initRes.ok || (initData?.error?.code && initData.error.code !== 'ok')) {
    return { platform: 'TikTok (@asesordarwinq)', status: 'error', step: 'publishInit', httpStatus: initRes.status, message: initData?.error?.message || 'Fallo enviando borrador a TikTok' };
  }

  return { platform: 'TikTok (@asesordarwinq)', status: 'uploaded_to_inbox', publishId: initData?.data?.publish_id };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  console.log(`=== AWI 2027 · Sincronizador Multi-Red (${opts.apply ? 'APPLY' : 'DRY-RUN'}) ===`);
  console.log(`Directorio de activos: ${opts.assetsDir}`);

  const runners = [syncYouTube, syncX, syncLinkedIn, syncFacebook, syncThreads, syncInstagram, syncTikTok];
  const results = [];
  for (const run of runners) {
    try {
      results.push(await run(opts));
    } catch (err) {
      results.push({ platform: run.name, status: 'error', message: err?.message || String(err) });
    }
  }

  console.log(JSON.stringify({ mode: opts.apply ? 'apply' : 'dry-run', results }, null, 2));
}

main();
