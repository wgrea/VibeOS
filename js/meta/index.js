import { mountDemandPaging } from './demand-paging.js';
import { mountLifecycle } from './lifecycle.js';
import { mountIpcBus } from './ipc-bus.js';
import { mountIsolation } from './isolation.js';
import { mountIoStreams } from './io-streams.js';
import { mountPermissions } from './permissions.js';

const DEMO_REGISTRY = {
  paging: mountDemandPaging,
  lifecycle: mountLifecycle,
  ipc: mountIpcBus,
  isolation: mountIsolation,
  io: mountIoStreams,
  permissions: mountPermissions
};


const activeDemos = new Map();

export function initOsDemos(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  root.querySelectorAll('[data-os-demo]').forEach((el) => {
    const key = el.getAttribute('data-os-demo');
    if (activeDemos.has(key)) return;
    const mountFn = DEMO_REGISTRY[key];
    if (mountFn) {
      activeDemos.set(key, mountFn(el));
    }
  });
}

export function cleanupOsDemos(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  const targets = root.matches?.('[data-os-demo]')
    ? [root]
    : Array.from(root.querySelectorAll('[data-os-demo]'));

  targets.forEach((el) => {
    const key = el.getAttribute('data-os-demo');
    const instance = activeDemos.get(key);
    if (!instance) return;

    if (typeof instance === 'function') {
      instance();
    } else if (typeof instance.cleanup === 'function') {
      instance.cleanup();
    }
    activeDemos.delete(key);
  });
}

document.body.addEventListener('click', (evt) => {
  const btn = evt.target.closest('.btn-noise-toggle');
  if (!btn) return;

  const key = btn.getAttribute('data-noise-target');
  const nextState = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(nextState));

  const instance = activeDemos.get(key);
  if (instance && typeof instance.setNoise === 'function') {
    instance.setNoise(nextState);
  }

  const note = document.querySelector(`[data-noise-note="${key}"]`);
  if (note) {
    note.hidden = !nextState;
  }
});

document.body.addEventListener('htmx:afterSettle', (evt) => {
  initOsDemos(evt.detail?.elt || evt.target || document);
});

document.body.addEventListener('htmx:beforeCleanupElement', (evt) => {
  cleanupOsDemos(evt.detail?.elt || evt.target);
});
