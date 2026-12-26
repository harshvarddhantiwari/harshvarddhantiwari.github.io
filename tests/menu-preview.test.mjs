import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachMenuPreview } from '../src/lib/menu-preview.ts';

// Exercise the actual event handlers with synthetic rows; no browser required.
function setup(t) {
  class Row {
    constructor(top) { this.offsetTop = top; this.offsetHeight = 46; }
    closest() { return this; }
    setAttribute() {}
    removeAttribute() {}
  }
  const rows = [new Row(12), new Row(58)];
  const states = new Set();
  const layer = {style:{}, setAttribute(){}, classList:{
    add: k => states.add(k), remove: k => states.delete(k),
    toggle: (k, on) => on ? states.add(k) : states.delete(k),
  }};
  globalThis.Element = Row;
  globalThis.document = {
    createElement: () => layer,
    elementFromPoint: (_, y) => rows.find(r => y >= r.offsetTop && y < r.offsetTop + 46),
  };
  t.after(() => { delete globalThis.document; delete globalThis.Element; });
  const listeners = {};
  const reset = attachMenuPreview({
    prepend() {}, contains: node => rows.includes(node),
    addEventListener: (event, handler) => { listeners[event] = handler; },
  });
  function fire(type, y, pointerType = 'touch', detail = 1) {
    let blocked = false;
    listeners[type]({ pointerType, pointerId: 1, isPrimary: true, button: 0, target: rows[0],
      clientX: 40, clientY: y, detail, preventDefault() { blocked = true; }, stopPropagation() {} });
    return blocked;
  }
  return { fire, states, layer, reset };
}

test('mouse glides between rows and leaves without changing selection', t => {
  const { fire, states, layer } = setup(t);
  fire('pointermove', 20, 'mouse');
  assert.ok(states.has('visible'));
  fire('pointermove', 65, 'mouse');
  assert.ok(states.has('moving'));
  assert.equal(layer.style.transform, 'translate3d(0,58px,0)');
  fire('pointerleave', 110, 'mouse');
  assert.ok(!states.has('visible'));
});

test('touch follows hit testing despite capture, allows scrolling and blocks drag clicks', t => {
  const { fire, states, layer } = setup(t);
  fire('pointerdown', 20);
  assert.equal(fire('pointermove', 65), false);
  assert.equal(layer.style.transform, 'translate3d(0,58px,0)');
  fire('pointerup', 20);
  assert.ok(!states.has('visible'));
  assert.equal(fire('click', 20), true);
});

test('cancellation clears feedback, preserves keyboard input and allows the next tap', t => {
  const { fire, states, reset } = setup(t);
  fire('pointerdown', 20);
  fire('pointercancel', 20);
  assert.ok(!states.has('visible'));
  assert.equal(fire('click', 20, 'keyboard', 0), false);
  assert.equal(fire('click', 20), true);
  fire('pointerdown', 20);
  fire('pointerup', 23);
  assert.equal(fire('click', 23), false);
  fire('pointermove', 65, 'mouse');
  reset();
  assert.ok(!states.has('visible'));
});
