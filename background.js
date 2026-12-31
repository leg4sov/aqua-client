/* Aqua · service worker (Chrome) / event page (Firefox). */
'use strict';
const LIB_FILES = [
  'src/i18n.js',
  'src/errors.js',
  'src/textNormalizer.js',
  'src/settings.js',
  'src/lock.js',
  'src/prompts.js',
  'src/answerValidator.js',
  'src/geminiClient.js',
  'src/localClient.js',
  'src/pdfIndex.js',
  'src/docStore.js',
  'src/askService.js',
];
// En Chrome (service worker) se cargan con importScripts; en Firefox los carga el manifiesto (background.scripts).
if (typeof importScripts === 'function') importScripts(...LIB_FILES);

const api = globalThis.browser || globalThis.chrome;
const { settings: S, lock: LK, geminiClient, localClient, askService, errors: E, docStore, textNormalizer: NORM } = globalThis.Aqua;
const CONTENT_FILES = [
  'src/i18n.js',
  'src/errors.js',
  'src/textNormalizer.js',
  'src/moodleDetector.js',
  'src/questionExtractor.js',
  'src/imageUtil.js',
  'src/ui.js',
  'src/controller.js',
  'content.js',
];
const KEY = 'aqua.apiKey';
const KEY2 = 'aqua.apiKey2'; // clave de reserva (opcional)
const SETTINGS = 'aqua.settings';
const PREFS = 'aqua.prefs';

// La clave solo debe ser legible desde contextos de confianza (no desde content scripts). Chrome 102+.
try {
  api.storage.local.setAccessLevel && api.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
} catch (_) {
  /* no disponible en este navegador */
}

async function getConfig() {
  const o = await api.storage.local.get([KEY, KEY2, SETTINGS]);
  return { apiKey: typeof o[KEY] === 'string' ? o[KEY] : '', apiKey2: typeof o[KEY2] === 'string' ? o[KEY2] : '', settings: S.sanitizeSettings(o[SETTINGS]) };
}

// Contraseña de acceso: una vez por sesión del navegador. Con ella bloqueada no se atiende nada que gaste la API.
const lock = LK.createLock(api.storage.session);
const GATED = ['AQUA_ASK', 'AQUA_IMG_READ', 'AQUA_DOCS_SEARCH', 'AQUA_TEST', 'AQUA_SET_DOCS'];

// Avisa a los paneles abiertos de que ya se puede usar (contraseña puesta en Ajustes, popup u otra pestaña).
async function broadcastUnlocked() {
  try {
    for (const t of await api.tabs.query({})) api.tabs.sendMessage(t.id, { type: 'AQUA_UNLOCKED' }).catch(() => {});
  } catch (_) {
    /* sin pestañas que avisar */
  }
}

// PDF de referencia del usuario: índice local en IndexedDB (se llena desde la página de Ajustes).
const docService = docStore.createDocService(docStore.createDocStore({ indexedDB }));
const service = askService.createAskService({ getConfig, gemini: geminiClient, local: localClient, docs: docService });

// El navegador apaga el background tras ~30 s sin eventos, aunque haya una petición en curso, y la respuesta se pierde.
// Mientras se espera a la IA, un latido cada 20 s en storage.session (con quien lo escuche) reinicia ese contador en Firefox y Chrome.
api.storage.onChanged.addListener(() => {});
async function keepAlive(run) {
  const beat = setInterval(() => api.storage.session && api.storage.session.set({ 'aqua.beat': Date.now() }).catch(() => {}), 20000);
  try {
    return await run();
  } finally {
    clearInterval(beat);
  }
}

let cssCache = null;
async function getCss() {
  if (cssCache === null) {
    try {
      cssCache = await (await fetch(api.runtime.getURL('styles.css'))).text();
    } catch (_) {
      cssCache = '';
    }
  }
  return cssCache;
}

function flagError(tabId) {
  api.action.setBadgeText({ text: '!', tabId }).catch(() => {});
  api.action.setBadgeBackgroundColor({ color: '#b3261e', tabId }).catch(() => {});
  setTimeout(() => api.action.setBadgeText({ text: '', tabId }).catch(() => {}), 4000);
}

async function ensureInjected(tabId) {
  try {
    await api.tabs.sendMessage(tabId, { type: 'AQUA_PING' });
    return true;
  } catch (_) {
    /* aún no inyectado */
  }
  try {
    await api.scripting.executeScript({ target: { tabId }, files: CONTENT_FILES });
    return true;
  } catch (_) {
    return false; // página restringida (about:, chrome://, tienda de extensiones...) o sin permiso
  }
}

async function activate(tab) {
  if (!tab || tab.id === undefined) return;
  if (!(await ensureInjected(tab.id))) return flagError(tab.id);
  try {
    await api.tabs.sendMessage(tab.id, { type: 'AQUA_SHOW', css: await getCss() });
  } catch (_) {
    flagError(tab.id);
  }
}

async function hide(tab) {
  if (!tab || tab.id === undefined) return;
  service.cancelTab(tab.id);
  try {
    await api.tabs.sendMessage(tab.id, { type: 'AQUA_HIDE' });
  } catch (_) {
    /* el panel nunca se abrió en esta pestaña: nada que ocultar */
  }
}

// Guarda el lado (para el resto de pestañas) y, si el panel está abierto en esta, lo mueve al instante.
async function moveSide(side, tab) {
  const o = await api.storage.local.get(SETTINGS);
  const cur = S.sanitizeSettings(o[SETTINGS]);
  await api.storage.local.set({ [SETTINGS]: S.sanitizeSettings({ ...cur, ui: { ...cur.ui, side } }) });
  if (tab && tab.id !== undefined) {
    try {
      await api.tabs.sendMessage(tab.id, { type: 'AQUA_SIDE', side });
    } catch (_) {
      /* el panel no está abierto en esta pestaña: el ajuste ya queda guardado */
    }
  }
}

// Aviso mínimo «Local» / «Online» en una esquina de la página: solo texto, con la paleta, tamaño y opacidad del panel.
// Se inyecta aparte: no abre el panel. En páginas internas del navegador no se puede inyectar y no se muestra nada.
function pageToast(text, o) {
  const ID = 'aqua-provider-toast';
  const old = document.getElementById(ID);
  if (old) old.remove();
  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = `all:initial;position:fixed;top:6px;${o.side === 'right' ? 'right' : 'left'}:8px;z-index:2147483647;pointer-events:none;opacity:${o.opacity};transition:opacity .4s ease;`;
  const t = document.createElement('span');
  t.textContent = text;
  t.style.cssText = `font:500 ${o.fontSize} system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:${o.color};`;
  host.attachShadow({ mode: 'closed' }).appendChild(t);
  document.documentElement.appendChild(host);
  setTimeout(() => (host.style.opacity = '0'), 1200);
  setTimeout(() => host.remove(), 1700);
}

// Cambia entre Gemini y la IA local (siempre a mano, con el atajo). Avisa al panel si está abierto.
async function toggleProvider(tab) {
  const o = await api.storage.local.get(SETTINGS);
  const cur = S.sanitizeSettings(o[SETTINGS]);
  const provider = cur.provider === 'local' ? 'gemini' : 'local';
  await api.storage.local.set({ [SETTINGS]: S.sanitizeSettings({ ...cur, provider }) });
  if (!tab || tab.id === undefined) return;
  const ui = cur.ui;
  const style = { side: ui.side, opacity: String(Math.max(0.3, (ui.opacity / 100) * 0.6)), color: S.PALETTES[ui.palette], fontSize: ui.size === 'm' ? '11px' : '9px' };
  api.scripting.executeScript({ target: { tabId: tab.id }, func: pageToast, args: [provider === 'local' ? 'Local' : 'Online', style] }).catch(() => {});
  api.tabs.sendMessage(tab.id, { type: 'AQUA_PROVIDER', provider }).catch(() => {}); // panel cerrado o sin inyectar: nada que actualizar
}

async function activeTab() {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// Al pulsar el icono se abre el popup rápido (action.default_popup); desde él se puede abrir el panel (AQUA_OPEN_PANEL).
api.commands.onCommand.addListener(async (command, tab) => {
  const t = tab || (await activeTab());
  if (command === 'activate-aqua') await activate(t);
  else if (command === 'hide-aqua') await hide(t);
  else if (command === 'move-left') await moveSide('left', t);
  else if (command === 'move-right') await moveSide('right', t);
  else if (command === 'toggle-provider') await toggleProvider(t);
});

api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || sender.id !== api.runtime.id) return false;
  const tabId = sender.tab && sender.tab.id;
  // La página de Ajustes puede abrirse en una pestaña (sender.tab existe), así que se comprueba el ORIGEN (URL de la extensión).
  // Un content script tiene como sender.url la de la web, nunca la de la extensión.
  const fromExtensionPage = typeof sender.url === 'string' && sender.url.startsWith(api.runtime.getURL(''));

  (async () => {
    if (GATED.includes(msg.type) && (await lock.isLocked())) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
    switch (msg.type) {
      case 'AQUA_LOCK_STATUS':
        return { ok: true, locked: await lock.isLocked() };
      case 'AQUA_UNLOCK': {
        const unlocked = await lock.unlock(msg.password);
        if (unlocked) broadcastUnlocked();
        return { ok: true, unlocked };
      }
      case 'AQUA_GET_STATE': {
        if (tabId === undefined) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        const o = await api.storage.local.get([KEY, KEY2, SETTINGS, PREFS]);
        const settings = S.sanitizeSettings(o[SETTINGS]);
        return { ok: true, locked: await lock.isLocked(), hasKey: !!o[KEY] || !!o[KEY2], provider: settings.provider, maxChars: settings.maxChars, ui: settings.ui, idle: settings.idle, docs: settings.docs, auto: settings.auto, lang: settings.lang, prefs: S.sanitizePrefs(o[PREFS]) };
      }
      case 'AQUA_SET_DOCS': { // interruptor rápido de los PDF desde el panel (el resto de ajustes de docs no cambia)
        if (tabId === undefined) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        const cur = S.sanitizeSettings((await api.storage.local.get([SETTINGS]))[SETTINGS]);
        const next = S.sanitizeSettings({ ...cur, docs: { ...cur.docs, enabled: msg.enabled === true } });
        await api.storage.local.set({ [SETTINGS]: next });
        return { ok: true, enabled: next.docs.enabled };
      }
      case 'AQUA_SET_PREFS':
        if (tabId === undefined) return { ok: false };
        await api.storage.local.set({ [PREFS]: S.sanitizePrefs(msg.prefs) });
        return { ok: true };
      case 'AQUA_ASK':
        if (tabId === undefined) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        return keepAlive(() => service.handleAsk(msg, tabId));
      case 'AQUA_IMG_READ':
        if (tabId === undefined) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        return keepAlive(() => service.handleImageRead(msg, tabId));
      case 'AQUA_CANCEL':
        if (tabId !== undefined && typeof msg.requestId === 'string') service.cancel(tabId, msg.requestId);
        return { ok: true };
      case 'AQUA_OPEN_OPTIONS':
        await api.runtime.openOptionsPage();
        return { ok: true };
      case 'AQUA_DOCS_SEARCH': {
        // Búsqueda local en los PDF para la vista previa: devuelve fragmentos ya redactados, sin nombres de archivo.
        if (tabId === undefined) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        const { settings } = await getConfig();
        if (!settings.docs.enabled || typeof msg.query !== 'string' || !msg.query.trim()) return { ok: true, hits: [] };
        const hits = await docService.search(msg.query.slice(0, 4000), { k: settings.docs.k });
        return { ok: true, hits: hits.map((h) => ({ id: h.id, page: h.page, text: NORM.redactSensitive(NORM.normalizeText(h.text)).text })) };
      }
      case 'AQUA_OPEN_PANEL': {
        // Solo desde el popup de la extensión; la pulsación del icono concede activeTab a la pestaña activa.
        if (!fromExtensionPage) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        await activate(await activeTab());
        return { ok: true };
      }
      case 'AQUA_TEST': {
        // Solo desde la página de opciones: petición mínima para comprobar clave y modelo.
        if (!fromExtensionPage) return { ok: false, error: E.toPlain(new E.AquaError('FORBIDDEN_SENDER')) };
        try {
          const { apiKey, settings } = await getConfig();
          const userText = 'Responde únicamente con la palabra OK.';
          if (msg.target === 'local') {
            const L = settings.local;
            const r = await localClient.generate({ url: L.url, model: L.model, timeoutMs: L.timeoutMs, userText, maxOutputTokens: 16 });
            return { ok: true, model: L.model, sample: r.text.slice(0, 40) };
          }
          const r = await geminiClient.generate({ apiKey, model: settings.model, timeoutMs: settings.timeoutMs, userText });
          return { ok: true, model: settings.model, sample: r.text.slice(0, 40) };
        } catch (e) {
          return { ok: false, error: E.toPlain(e) };
        }
      }
      default:
        return { ok: false, error: E.toPlain(new E.AquaError('INVALID_INPUT')) };
    }
  })().then(sendResponse, () => sendResponse({ ok: false, error: E.toPlain(new E.AquaError('UNKNOWN')) }));
  return true;
});

api.tabs.onRemoved.addListener((tabId) => service.cancelTab(tabId));
