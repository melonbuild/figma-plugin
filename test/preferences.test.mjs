import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../code.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;

function createHost({ saved, readFails = false, failWrites = 0 } = {}) {
  const messages = [], writes = [];
  let stored = saved, windowOptions;
  const figma = {
    showUI(_html, options) { windowOptions = options; },
    ui: { postMessage(message) { messages.push(message); } },
    clientStorage: {
      async getAsync(key) {
        assert.equal(key, 'melonbuild-language');
        if (readFails) throw new Error('Storage unavailable');
        return stored;
      },
      async setAsync(key, value) {
        writes.push({ key, value });
        if (failWrites-- > 0) throw new Error('Storage unavailable');
        stored = value;
      },
    },
  };
  vm.runInNewContext(compiled, { figma, __html__: '' });
  return { messages, writes, windowOptions, stored: () => stored, send: message => figma.ui.onmessage(message) };
}

test('host opens the bilingual interface and defaults to English without a preference', async () => {
  const host = createHost();
  assert.equal(host.windowOptions.width, 400);
  assert.equal(host.windowOptions.height, 560);
  await host.send({ type: 'load-language' });
  assert.equal(host.messages[0].type, 'language-preference');
  assert.equal(host.messages[0].locale, 'en');
});

test('host restores saved English or Chinese and rejects unsupported stored values', async () => {
  for (const saved of ['zh', 'en', 'fr', { locale: 'zh' }, null]) {
    const host = createHost({ saved });
    await host.send({ type: 'load-language' });
    assert.equal(host.messages[0].locale, saved === 'zh' ? 'zh' : 'en');
  }
});

test('host falls back to English when preference storage cannot be read', async () => {
  const host = createHost({ readFails: true });
  await host.send({ type: 'load-language' });
  assert.equal(host.messages[0].locale, 'en');
});

test('host serializes rapid language changes so the final choice persists', async () => {
  const host = createHost();
  await Promise.all(['zh', 'en', 'zh', 'en'].map(locale => host.send({ type: 'save-language', locale })));
  assert.deepEqual(host.writes.map(write => write.value), ['zh', 'en', 'zh', 'en']);
  assert.ok(host.writes.every(write => write.key === 'melonbuild-language'));
  assert.equal(host.stored(), 'en');
});

test('failed saves do not block later preference changes', async () => {
  const host = createHost({ failWrites: 1 });
  await host.send({ type: 'save-language', locale: 'zh' });
  await host.send({ type: 'save-language', locale: 'en' });
  assert.equal(host.stored(), 'en');
});

test('host ignores malformed and unsupported messages', async () => {
  const host = createHost();
  for (const message of [null, 'zh', {}, { type: 'other' }, { type: 'save-language', locale: 'fr' }, { type: 'save-language', locale: {} }]) {
    await host.send(message);
  }
  assert.equal(host.writes.length, 0);
  assert.equal(host.messages.length, 0);
});
