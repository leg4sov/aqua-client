const test = require('node:test');
const assert = require('node:assert/strict');
const { createAskService } = require('../src/askService');
const gemini = require('../src/geminiClient');
const { redactSensitive } = require('../src/textNormalizer');
const { geminiOk, httpError } = require('../testkit/helpers');

const ok = () => geminiOk({ status: 'confirmed', answer_text: 'bien' });
const ask = { requestId: 'r1', mode: 'long', text: '¿Qué es DNS?', meta: { type: 'free', optionCount: 0 } };
function run(replies, over = {}) {
  let calls = 0;
  const seen = [];
  const settings = { model: 'gemini-3.5-flash-lite', timeoutMs: 30000, maxChars: 6000, ...over.settings };
  const g = { generate: (o) => { seen.push(o); return gemini.generate(o); } };
  const s = createAskService({ getConfig: async () => ({ apiKey: 'FAKE_KEY_FOR_TESTS_0123456789', settings }), gemini: g, retryDelayMs: over.delay || 0, fetchImpl: async () => replies[Math.min(calls++, replies.length - 1)]() });
  return { s, seen, calls: () => calls };
}

test('un fallo pasajero (503, red, vacía, JSON cortado) se repite una vez y responde', async () => {
  for (const bad of [() => httpError(503, 'overloaded', 'UNAVAILABLE'), () => { throw new TypeError('x'); }, () => geminiOk(''), () => geminiOk('{"status":"conf')]) {
    const t = run([bad, ok]);
    assert.equal((await t.s.handleAsk(ask, 1)).ok, true);
    assert.equal(t.calls(), 2);
  }
});
test('solo una repetición, y ninguna con cuota agotada', async () => {
  const a = run([() => httpError(503, 'overloaded', 'UNAVAILABLE')]);
  assert.equal((await a.s.handleAsk(ask, 1)).error.code, 'SERVER');
  assert.equal(a.calls(), 2);
  const b = run([() => httpError(429, 'quota', 'RESOURCE_EXHAUSTED')]);
  assert.equal((await b.s.handleAsk(ask, 1)).error.code, 'QUOTA');
  assert.equal(b.calls(), 1);
});
test('cancelar durante la pausa no lanza otra petición', async () => {
  const t = run([() => httpError(503, 'overloaded', 'UNAVAILABLE'), ok], { delay: 40 });
  const p = t.s.handleAsk(ask, 1);
  setTimeout(() => t.s.cancel(1, 'r1'), 10);
  assert.equal((await p).error.code, 'CANCELLED');
  assert.equal(t.calls(), 1);
});
test('las respuestas largas esperan 60 s como mínimo; las cortas, lo configurado', async () => {
  const t = run([ok]);
  await t.s.handleAsk(ask, 1);
  await t.s.handleAsk({ ...ask, mode: 'short' }, 1);
  assert.deepEqual(t.seen.map((o) => o.timeoutMs), [60000, 30000]);
});
test('razonamiento bajo solo en Gemini 3+ que no sea Lite', () => {
  const level = (model) => gemini.buildRequestBody({ model, userText: 'x' }).generationConfig.thinkingConfig;
  for (const m of ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-4-argon']) assert.deepEqual(level(m), { thinkingLevel: 'low' });
  for (const m of ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash']) assert.equal(level(m), undefined);
});
test('usuario@equipo de comandos se conserva; los correos se siguen ocultando', () => {
  for (const s of ['ssh root@srv.lan', 'ssh -p 2222 oleg@servidor.com', 'scp a.txt root@srv.example.com:/tmp']) assert.equal(redactSensitive(s).text, s);
  const r = redactSensitive('Uso ssh. Mi correo es ana@gmail.com: escribe');
  assert.ok(r.text.includes('[EMAIL]') && r.redactions[0].count === 1);
  assert.deepEqual(redactSensitive('ssh root@srv.lan').redactions, []);
});
test('textos técnicos se conservan y los datos personales se siguen ocultando', () => {
  for (const s of ['PASSWORD: campo de tipo VARCHAR(50)', 'token: unidad mínima del analizador', 'ocupa 734003200 bytes', 'git clone git@github.com:user/repo.git', 'rsync -av a/ root@srv.example.com:backup', 'ServerAdmin webmaster@ejemplo.com', 'CREATE USER ana@empresa.com']) assert.equal(redactSensitive(s).text, s);
  for (const [s, secret] of [['password: abc123 y ya', 'abc123'], ['contraseña: perrito', 'perrito'], ['password=perrito es la mía', 'perrito'], ['mysql --password=1234 -u root', '1234'], ['llama al 612345678', '612345678'], ['llama al 612 345 678 bien', '612 345 678'], ['escribe a ana@gmail.com: gracias', 'ana@gmail.com']]) assert.ok(!redactSensitive(s).text.includes(secret), s);
});
