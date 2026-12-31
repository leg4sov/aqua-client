const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const ex = require('../src/questionExtractor');
const idx = require('../src/pdfIndex');
const prompts = require('../src/prompts');

const sub = (n, cls) => `<span class="subquestion"><label class="${cls}" for="q${n}">Respuesta</label><input type="text" id="q${n}" name="q1:1_sub${n}_answer"></span>`;
const quiz = (cls) => new JSDOM(`<div id="q1" class="que multianswer"><div class="qtext"><p>Activa un rol con: ${sub(1, cls)} 'rol_ventas';</p></div></div>`).window.document;

test('rellenar: la etiqueta oculta de accesibilidad no entra en el enunciado', () => {
  for (const cls of ['subq accesshide', 'sr-only', 'visually-hidden']) {
    const [q] = ex.extractQuestions(quiz(cls));
    assert.strictEqual(q.type, 'fill');
    assert.strictEqual(q.fields, 1);
    assert.ok(!/Respuesta/.test(q.text), `${cls}: ${q.text}`);
    assert.match(q.text, /Activa un rol con: \[CAMPO 1\] 'rol_ventas'/);
  }
  const [q] = ex.extractQuestions(quiz('otra-clase')); // una etiqueta visible sí se conserva
  assert.match(q.text, /Respuesta/);
});

test('buscador de apuntes: las marcas CAMPO y HUECO no cuentan como palabras de la consulta', () => {
  const t = idx.tokenize('Activa un rol con: [CAMPO 1] y [HUECO 2] en los campos');
  assert.deepStrictEqual(t, ['activa', 'rol']);
});

test('modo rellenar: el prompt avisa de que el texto puede ser un comando de varias palabras', () => {
  const m = prompts.buildUserMessage({ text: 'x', mode: 'fill', meta: { type: 'fill', optionCount: 0 }, nonce: 'n', reference: [], web: null });
  assert.match(m, /multi-word keyword or command/);
});
