interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

interface Env {
  ASSETS: Fetcher;
  SITE_PASSWORD?: string;
  SESSION_SECRET?: string;
}

const COOKIE_NAME = '__arminius_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 horas
const encoder = new TextEncoder();

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256(value: string): Promise<Uint8Array<ArrayBuffer>> {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return new Uint8Array(buf);
}

async function verifyPassword(provided: string, expected: string): Promise<boolean> {
  const [providedHash, expectedHash] = await Promise.all([
    sha256(provided),
    sha256(expected),
  ]);
  return timingSafeEqualBytes(providedHash, expectedHash);
}

async function getSigningKey(env: Env): Promise<CryptoKey> {
  // Deriva a chave usando SESSION_SECRET (quando definido) + SITE_PASSWORD para que
  // alterar a senha invalide automaticamente sessões antigas.
  const material = `${env.SESSION_SECRET ?? ''}|arminius-session-v1|${env.SITE_PASSWORD ?? ''}`;
  const keyBytes = await sha256(material);
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

async function createSessionToken(env: Env): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const payload = `${exp}.${bytesToHex(nonceBytes)}`;
  const key = await getSigningKey(env);
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const sig = base64UrlEncode(new Uint8Array(sigBuf));
  return `${payload}.${sig}`;
}

async function verifySessionToken(token: string, env: Env): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, providedSig] = parts;
  if (!/^\d{10,12}$/.test(expStr) || !/^[a-f0-9]{32}$/.test(nonce) || !providedSig) {
    return false;
  }

  const exp = Number(expStr);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(exp) || exp <= now) return false;

  const payload = `${expStr}.${nonce}`;
  const key = await getSigningKey(env);
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const expectedSig = base64UrlEncode(new Uint8Array(sigBuf));
  return timingSafeEqualBytes(encoder.encode(providedSig), encoder.encode(expectedSig));
}

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return part.slice(idx + 1).trim();
    }
  }
  return null;
}

function isSameOriginPost(request: Request, requestUrl: URL): boolean {
  if (request.headers.get('Sec-Fetch-Site') === 'same-origin') return true;
  const origin = request.headers.get('Origin');
  if (!origin) {
    const fetchSite = request.headers.get('Sec-Fetch-Site');
    return !fetchSite || fetchSite === 'same-origin' || fetchSite === 'none';
  }
  try {
    return new URL(origin).origin === requestUrl.origin;
  } catch {
    return false;
  }
}

function isLoopbackHttp(url: URL): boolean {
  return (
    url.protocol === 'http:' &&
    (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1')
  );
}

function buildCookieHeader(value: string, maxAge: number, url: URL): string {
  const secureFlag = isLoopbackHttp(url) ? '' : '; Secure';
  return `${COOKIE_NAME}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secureFlag}`;
}

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return '/';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/';
  if (raw.startsWith('/__auth/')) return '/';
  // Remove caracteres de controle
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '');
  return cleaned.startsWith('/') ? cleaned : '/';
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function baseSecurityHeaders(): Headers {
  const headers = new Headers();
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return headers;
}

function renderLoginPage(options: {
  nextPath: string;
  errorMessage?: string;
  unconfigured?: boolean;
}): Response {
  const { nextPath, errorMessage, unconfigured } = options;
  const safeNext = escapeHtmlAttr(nextPath);

  const errorBlock = errorMessage
    ? `<div class="error-box" role="alert">${escapeHtmlAttr(errorMessage)}</div>`
    : '';

  const formBlock = unconfigured
    ? `
      <p class="subtitle">Acesso ainda não configurado. Defina o segredo <code>SITE_PASSWORD</code> no Cloudflare Workers para liberar o portal.</p>
      <div class="hint-box">npx wrangler secret put SITE_PASSWORD</div>
    `
    : `
      <p class="subtitle">Insira a senha de acesso para visualizar a arquitetura institucional interativa.</p>
      <form method="POST" action="/__auth/login" autocomplete="off" novalidate>
        <input type="hidden" name="next" value="${safeNext}" />
        <label class="field-label" for="password-input">SENHA DE ENTRADA</label>
        <div class="input-wrap">
          <input
            id="password-input"
            name="password"
            type="password"
            placeholder="Digite a senha"
            required
            autofocus
            autocomplete="current-password"
          />
          <button
            id="toggle-vis"
            type="button"
            class="eye-btn"
            aria-label="Mostrar ou ocultar senha"
            title="Mostrar ou ocultar senha"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
        ${errorBlock}
        <button type="submit" class="submit-btn">ENTRAR</button>
      </form>
    `;

  const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Arminius — Acesso Restrito</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        min-height: 100%;
        background: #000000;
        color: #f2f0ec;
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      body {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background-image: radial-gradient(rgba(242, 240, 236, 0.065) 1px, transparent 1px);
        background-size: 28px 28px;
        position: relative;
      }
      .corner {
        position: fixed;
        width: 18px;
        height: 18px;
        border-color: rgba(242, 240, 236, 0.16);
        border-style: solid;
        pointer-events: none;
      }
      .tl { top: 20px; left: 20px; border-width: 1px 0 0 1px; }
      .tr { top: 20px; right: 20px; border-width: 1px 1px 0 0; }
      .bl { bottom: 20px; left: 20px; border-width: 0 0 1px 1px; }
      .br { bottom: 20px; right: 20px; border-width: 0 1px 1px 0; }
      .card {
        width: 100%;
        max-width: 420px;
        background: rgba(12, 13, 16, 0.94);
        border: 1px solid #9c8043;
        border-radius: 4px;
        padding: 36px 32px 30px;
        position: relative;
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.85);
      }
      .card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, #5e4b23 0%, #e8d49e 50%, #5e4b23 100%);
      }
      .kicker {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.18em;
        color: #c4a863;
        text-transform: uppercase;
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 14px;
      }
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #c4a863;
        display: inline-block;
      }
      h1 {
        margin: 0;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 0.1em;
        color: #faf8f4;
        line-height: 1.15;
      }
      .subtitle {
        margin: 12px 0 26px;
        font-size: 14px;
        line-height: 1.58;
        color: #b8b5ae;
      }
      code {
        font-family: 'IBM Plex Mono', monospace;
        color: #e8d49e;
        font-size: 12.5px;
      }
      .hint-box {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 12.5px;
        background: #14120c;
        border: 1px solid #7d6534;
        border-radius: 3px;
        padding: 12px 14px;
        color: #e8d49e;
        overflow-x: auto;
      }
      .field-label {
        display: block;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.14em;
        color: #9e9b93;
        margin-bottom: 8px;
      }
      .input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      input[type="password"],
      input[type="text"] {
        width: 100%;
        height: 44px;
        background: #060708;
        border: 1px solid rgba(242, 240, 236, 0.2);
        border-radius: 3px;
        padding: 0 44px 0 14px;
        color: #faf8f4;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 14.5px;
        outline: none;
        transition: border-color 150ms ease, box-shadow 150ms ease;
      }
      input:focus {
        border-color: #c4a863;
        box-shadow: 0 0 0 2px rgba(196, 168, 99, 0.18);
      }
      .eye-btn {
        position: absolute;
        right: 8px;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        color: #82807a;
        cursor: pointer;
        border-radius: 3px;
        transition: color 150ms ease;
      }
      .eye-btn:hover { color: #e8d49e; }
      .error-box {
        margin-top: 12px;
        padding: 10px 12px;
        font-size: 13px;
        color: #ffd7d7;
        background: rgba(140, 32, 32, 0.24);
        border: 1px solid rgba(214, 88, 88, 0.45);
        border-radius: 3px;
      }
      .submit-btn {
        margin-top: 18px;
        width: 100%;
        height: 44px;
        background: linear-gradient(90deg, #5e4b23 0%, #8c733c 50%, #5e4b23 100%);
        border: 1px solid #e8d49e;
        border-radius: 3px;
        color: #fffdf5;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.18em;
        cursor: pointer;
        transition: filter 150ms ease, transform 120ms ease;
      }
      .submit-btn:hover { filter: brightness(1.1); }
      .submit-btn:active { transform: translateY(1px); }
      .footer {
        margin-top: 24px;
        padding-top: 14px;
        border-top: 1px solid rgba(242, 240, 236, 0.08);
        display: flex;
        justify-content: space-between;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10px;
        letter-spacing: 0.12em;
        color: #706e68;
      }
    </style>
  </head>
  <body>
    <span class="corner tl" aria-hidden="true"></span>
    <span class="corner tr" aria-hidden="true"></span>
    <span class="corner bl" aria-hidden="true"></span>
    <span class="corner br" aria-hidden="true"></span>

    <main class="card">
      <div class="kicker">
        <span class="dot" aria-hidden="true"></span>
        <span>Acesso Restrito</span>
      </div>
      <h1>ARMINIUS</h1>
      ${formBlock}
      <div class="footer">
        <span>ARQUITETURA INSTITUCIONAL</span>
        <span>NÍVEIS 0–4</span>
      </div>
    </main>

    <script>
      (function () {
        var btn = document.getElementById('toggle-vis');
        var input = document.getElementById('password-input');
        if (!btn || !input) return;
        btn.addEventListener('click', function () {
          input.type = input.type === 'password' ? 'text' : 'password';
          input.focus();
        });
      })();
    </script>
  </body>
</html>`;

  const headers = baseSecurityHeaders();
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'no-store, private');
  headers.set(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
  );

  return new Response(html, {
    status: unconfigured ? 503 : 401,
    headers,
  });
}

function expectsHtml(request: Request, url: URL): boolean {
  const accept = request.headers.get('Accept') ?? '';
  if (accept.includes('text/html')) return true;
  return !/\.[a-z0-9]{1,8}$/i.test(url.pathname);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const configuredPassword = env.SITE_PASSWORD?.trim();

    if (!configuredPassword) {
      if (expectsHtml(request, url)) {
        return renderLoginPage({ nextPath: '/', unconfigured: true });
      }
      const headers = baseSecurityHeaders();
      headers.set('Cache-Control', 'no-store, private');
      return new Response('SITE_PASSWORD not configured', { status: 503, headers });
    }

    // Rota de login
    if (url.pathname === '/__auth/login') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { Allow: 'POST' },
        });
      }
      if (!isSameOriginPost(request, url)) {
        return new Response('Forbidden', { status: 403, headers: baseSecurityHeaders() });
      }

      let provided = '';
      let nextPath = '/';
      const contentType = request.headers.get('Content-Type') ?? '';
      try {
        if (contentType.includes('application/json')) {
          const body = (await request.json()) as { password?: unknown; next?: unknown };
          if (typeof body.password === 'string') provided = body.password;
          if (typeof body.next === 'string') nextPath = sanitizeNextPath(body.next);
        } else {
          const form = await request.formData();
          const rawPwd = form.get('password');
          const rawNext = form.get('next');
          if (typeof rawPwd === 'string') provided = rawPwd;
          if (typeof rawNext === 'string') nextPath = sanitizeNextPath(rawNext);
        }
      } catch {
        return renderLoginPage({
          nextPath: '/',
          errorMessage: 'Não foi possível processar o envio. Tente novamente.',
        });
      }

      const valid =
        provided.length > 0 &&
        provided.length <= 256 &&
        (await verifyPassword(provided, configuredPassword));
      if (!valid) {
        return renderLoginPage({
          nextPath,
          errorMessage: 'Senha incorreta. Verifique e tente novamente.',
        });
      }

      const token = await createSessionToken(env);
      const headers = baseSecurityHeaders();
      headers.set('Location', nextPath);
      headers.set('Set-Cookie', buildCookieHeader(token, SESSION_MAX_AGE_SECONDS, url));
      headers.set('Cache-Control', 'no-store, private');
      return new Response(null, { status: 303, headers });
    }

    // Rota de logout
    if (url.pathname === '/__auth/logout') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { Allow: 'POST' },
        });
      }
      if (!isSameOriginPost(request, url)) {
        return new Response('Forbidden', { status: 403, headers: baseSecurityHeaders() });
      }
      const headers = baseSecurityHeaders();
      headers.set('Location', '/');
      headers.set('Set-Cookie', buildCookieHeader('', 0, url));
      headers.set('Cache-Control', 'no-store, private');
      return new Response(null, { status: 303, headers });
    }

    // Verificação de sessão para TODOS os recursos (HTML, JS, CSS, imagens, SVGs)
    const token = getCookie(request, COOKIE_NAME);
    const isAuthenticated = token ? await verifySessionToken(token, env) : false;

    if (!isAuthenticated) {
      if (expectsHtml(request, url)) {
        const nextPath = sanitizeNextPath(`${url.pathname}${url.search}`);
        return renderLoginPage({ nextPath });
      }
      const headers = baseSecurityHeaders();
      headers.set('Cache-Control', 'no-store, private');
      return new Response('Unauthorized', { status: 401, headers });
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const responseHeaders = new Headers(assetResponse.headers);
    responseHeaders.set('X-Content-Type-Options', 'nosniff');
    responseHeaders.set('Referrer-Policy', 'no-referrer');
    responseHeaders.set('X-Robots-Tag', 'noindex, nofollow');
    if ((responseHeaders.get('Content-Type') ?? '').includes('text/html')) {
      responseHeaders.set('Cache-Control', 'private, no-store');
    } else {
      responseHeaders.set('Cache-Control', 'private, max-age=300');
    }

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers: responseHeaders,
    });
  },
};
