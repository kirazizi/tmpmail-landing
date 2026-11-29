const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToString } = require('react-dom/server');
const code = ts.transpileModule(fs.readFileSync('components/Stack.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
const context = { exports: {}, require, setInterval, clearInterval };
vm.runInNewContext(code, context);
const Stack = context.exports.default;
test('random-looking card rotations produce identical initial markup', () => {
  const cards = [1, 2, 3].map(n => React.createElement('div', { key: n }, `Card ${n}`));
  const render = () => renderToString(React.createElement(Stack, { cards, randomRotation: true }));
  const original = Math.random;
  try {
    Math.random = () => 0.1;
    const server = render();
    Math.random = () => 0.9;
    assert.equal(render(), server);
    assert.match(server, /rotateZ/);
  } finally { Math.random = original; }
});
