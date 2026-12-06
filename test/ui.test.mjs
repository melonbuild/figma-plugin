import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../ui.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function eventTarget(properties = {}) {
  const handlers = new Map();
  return {
    ...properties,
    addEventListener(type, listener) {
      const listeners = handlers.get(type) || [];
      listeners.push(listener);
      handlers.set(type, listeners);
    },
    dispatch(type, event = {}) {
      for (const listener of handlers.get(type) || []) listener(event);
    },
  };
}

function createHarness({ reducedMotion = false, canvasAvailable = true } = {}) {
  let time = 0;
  let nextFrame = 0;
  let resize;
  let keyboardFocus = false;
  const frames = new Map();
  const rect = { left: 30, top: 350, width: 340, height: 52 };
  const attributes = new Map();
  const scene = { translations: [], ellipses: [] };
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    clearRect() { scene.translations = []; scene.ellipses = []; },
    translate(...args) { scene.translations.push(args); },
    ellipse(...args) { scene.ellipses.push(args); },
    createRadialGradient: gradient,
    createLinearGradient: gradient,
  }, { get: (target, key) => key in target ? target[key] : () => {} });
  const button = eventTarget({
    getBoundingClientRect: () => ({ ...rect }),
    matches: () => keyboardFocus,
  });
  const input = eventTarget({
    value: '',
    setAttribute: (key, value) => attributes.set(key, value),
    removeAttribute: key => attributes.delete(key),
    focus() {},
  });
  const form = eventTarget({ querySelector: () => button });
  const elements = {
    generate: form,
    url: input,
    error: { textContent: '' },
    ambient: { getContext: () => canvasAvailable ? context : null },
  };
  const document = eventTarget({
    hidden: false,
    body: { style: { setProperty() {} } },
    getElementById: id => elements[id],
  });
  const motion = eventTarget({ matches: reducedMotion });
  const window = eventTarget({
    innerWidth: 400,
    innerHeight: 500,
    devicePixelRatio: 2,
    matchMedia: () => motion,
  });
  vm.runInNewContext(script, {
    document, window, URL,
    requestAnimationFrame(callback) { const id = ++nextFrame; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    ResizeObserver: class {
      constructor(callback) { resize = callback; }
      observe() {}
    },
  });
  return {
    button, input, elements, attributes, document, motion, window, frames, scene, rect,
    resize: () => resize(),
    focusButton() { keyboardFocus = true; button.dispatch('focus'); },
    tick(count) {
      for (let i = 0; i < count; i++) {
        time += 1000 / 60;
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach(callback => callback(time));
      }
    },
    submit(value) {
      input.value = value;
      let prevented = false;
      form.dispatch('submit', { preventDefault() { prevented = true; } });
      return { prevented, value: input.value, error: elements.error.textContent };
    },
  };
}

test('copy describes the production-code workflow without promising in-plugin code generation', () => {
  assert.match(html, /从 Figma 到<br><span>生产级代码。<\/span>/);
  assert.match(html, /FROM COMPONENTS TO ENTIRE DESIGNS/);
  assert.match(html, /让 AI 用更少的 token 理解整份设计稿/);
  assert.match(html, /无需逐页拆分/);
  assert.match(html, /高还原设计、合理封装组件/);
  assert.match(html, /一键生成/);
  assert.match(html, /代码实现由你的 AI 工具结合 MelonBuild Skill 完成/);
  assert.match(html, /aria-describedby="flow-note"/);
  assert.match(html, /id="flow-note"/);
  assert.doesNotMatch(html, /BUILT FOR LARGE DESIGNS|面向大型|适用于大型|现有项目|生成页面|静态页面|HTML 下载|绑卡|订阅|Made with MelonBuild/);
});

test('plugin identity and publication copy cover frames as well as entire designs', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  const listing = fs.readFileSync(new URL('../docs/plugin-listing.md', import.meta.url), 'utf8');
  const thumbnail = fs.readFileSync(new URL('../assets/publication/thumbnail-1920x1080.svg', import.meta.url), 'utf8');
  assert.equal(manifest.name, 'MelonBuild - Figma to Code');
  assert.equal(manifest.id, '1710237470532224191');
  assert.match(listing, /High-fidelity, component-based code, from single frames to entire designs\./);
  assert.match(listing, /无需逐页拆分，让 AI 用更少的 token 理解整份设计稿，高还原设计、合理封装组件。/);
  assert.match(thumbnail, /FROM COMPONENTS TO ENTIRE DESIGNS/);
  assert.doesNotMatch(listing + thumbnail, /BUILT FOR LARGE DESIGNS|built for large Figma designs|for Large Designs|擅长处理包含多个页面和交互状态的大型/);
});

test('public documentation uses the approved two-example description', () => {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const listing = fs.readFileSync(new URL('../docs/plugin-listing.md', import.meta.url), 'utf8');
  const english = listing.split('## English Description')[1];
  const links = [...english.matchAll(/https:\/\/www\.melonbuild\.com\/#([^\s]+)/g)].map(match => match[1]);
  assert.deepEqual(links, ['shiwu-case-title', 'dating-r7-case-title']);
  assert.doesNotMatch(readme + listing, /页面不宣传价格或额度|不把静态预览和 HTML 下载作为核心卖点|不叠加独立按钮特效|不以未经实测/);
});

test('generation destination, auto-start, channel and guide remain explicit', () => {
  const action = html.match(/<form[^>]*action="([^"]+)"/)[1];
  const url = new URL(action);
  const selection = 'https://www.figma.com/design/abcde/Test?node-id=12-34&mode=design';
  url.searchParams.set('url', selection);
  for (const [, name, value] of html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]+)"/g)) {
    url.searchParams.set(name, value);
  }
  assert.equal(url.origin + url.pathname, 'https://www.melonbuild.com/zh/generate');
  assert.equal(new URL(url.href).searchParams.get('url'), selection);
  assert.equal(url.searchParams.get('auto'), '1');
  assert.equal(url.searchParams.get('channel'), 'figma_plugin');
  assert.match(html, /<form[^>]*method="get"[^>]*target="_blank"/);
  assert.match(html, /href="https:\/\/www\.melonbuild\.com\/zh\/docs\?channel=figma_plugin" target="_blank" rel="noopener noreferrer"/);
});

test('selection links are validated and valid links are trimmed', () => {
  const app = createHarness();
  for (const value of [
    '', 'not a link',
    'http://www.figma.com/design/abcde?node-id=1-2',
    'https://figma.com.evil.test/design/abcde?node-id=1-2',
    'https://user:pass@figma.com/design/abcde?node-id=1-2',
    'https://figma.com:8443/design/abcde?node-id=1-2',
    'https://figma.com/board/abcde?node-id=1-2',
    'https://figma.com/design/abcde',
    'https://figma.com/design/abcde?node-id=1-2&node-id=3-4',
    'https://figma.com/design/abcde?node-id=0:0',
    'https://figma.com/design/abcde?node-id=wrong',
  ]) assert.equal(app.submit(value).prevented, true, value);
  assert.equal(app.attributes.get('aria-invalid'), 'true');
  app.input.dispatch('input');
  assert.equal(app.elements.error.textContent, '');
  assert.equal(app.attributes.has('aria-invalid'), false);
  for (const type of ['design', 'file', 'proto']) {
    const value = `https://www.figma.com/${type}/abcde/Test?node-id=12-34`;
    assert.equal(app.submit(`  ${value}  `).prevented, false);
    assert.equal(app.input.value, value);
  }
});

test('transparent button reuses the same background scene throughout hover', () => {
  assert.equal((html.match(/<canvas\b/g) || []).length, 1);
  assert.doesNotMatch(html, /gateContext|drawGate|button-field|button::before|button::after/);
  assert.match(html, /button\{[^}]*background:transparent/);
  const app = createHarness();
  app.tick(10);
  assert.deepEqual(app.scene.translations[0], [260, 140]);
  app.button.dispatch('pointerenter', { pointerType: 'mouse' });
  app.tick(1);
  assert.ok(app.scene.translations[0][1] > 140 && app.scene.translations[0][1] < 376);
  app.tick(130);
  assert.deepEqual(app.scene.translations[0], [200, 376]);
  assert.equal(app.scene.ellipses.length, 12);
  const previousOrbit = app.scene.ellipses[0];
  app.tick(30);
  assert.notDeepEqual(app.scene.ellipses[0], previousOrbit);
  assert.equal(app.frames.size, 1);
  app.button.dispatch('pointerleave');
  app.tick(160);
  assert.deepEqual(app.scene.translations[0], [260, 140]);
});

test('background tracks layout changes, keyboard focus and ignores touch hover', () => {
  const app = createHarness();
  app.tick(10);
  app.button.dispatch('pointerenter', { pointerType: 'touch' });
  app.tick(30);
  assert.deepEqual(app.scene.translations[0], [260, 140]);
  app.focusButton();
  app.tick(140);
  assert.deepEqual(app.scene.translations[0], [200, 376]);
  app.rect.top += 30;
  app.resize();
  app.tick(1);
  assert.deepEqual(app.scene.translations[0], [200, 406]);
  app.button.dispatch('blur');
  app.tick(160);
  assert.deepEqual(app.scene.translations[0], [260, 140]);
});

test('animation pauses when hidden and respects reduced-motion changes', () => {
  const app = createHarness();
  app.tick(10);
  app.document.hidden = true;
  app.document.dispatch('visibilitychange');
  assert.equal(app.frames.size, 0);
  app.document.hidden = false;
  app.document.dispatch('visibilitychange');
  app.document.dispatch('visibilitychange');
  assert.equal(app.frames.size, 1);
  app.motion.matches = true;
  app.motion.dispatch('change');
  assert.equal(app.frames.size, 0);
  app.motion.matches = false;
  app.motion.dispatch('change');
  assert.equal(app.frames.size, 1);
  assert.equal(createHarness({ reducedMotion: true }).frames.size, 0);
});

test('link submission still works without a canvas rendering context', () => {
  const app = createHarness({ canvasAvailable: false });
  assert.equal(app.frames.size, 0);
  assert.equal(app.submit('').prevented, true);
  assert.equal(app.submit('https://figma.com/design/abcde?node-id=12-34').prevented, false);
});
