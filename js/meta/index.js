// js/meta/index.js
import { mountDemandPaging } from './demand-paging.js';
import { mountLifecycle } from './lifecycle.js';
import { mountIpcBus } from './ipc-bus.js';
import { mountIsolation } from './isolation.js';
import { mountIoStreams } from './io-streams.js';
import { mountPermissions } from './permissions.js';
import { mountKernel } from './kernel.js';
import { mountFragmentation } from './fragmentation.js';

const DEMO_REGISTRY = {
  paging: mountDemandPaging,
  lifecycle: mountLifecycle,
  ipc: mountIpcBus,
  isolation: mountIsolation,
  io: mountIoStreams,
  permissions: mountPermissions,
  kernel: mountKernel,
  fragmentation: mountFragmentation
};



// Store { el, instance } per key so stale DOM nodes are detected after swaps
const activeDemos = new Map();

function disposeEntry(key, entry) {
  if (!entry) return;
  const { instance } = entry;
  try {
    if (typeof instance === 'function') {
      instance();
    } else if (instance && typeof instance.cleanup === 'function') {
      instance.cleanup();
    }
  } catch (err) {
    console.error(`[VibeOS] Cleanup failed for "${key}":`, err);
  }
}

function pruneDisconnectedDemos() {
  for (const [key, entry] of activeDemos.entries()) {
    if (!entry.el || !entry.el.isConnected) {
      disposeEntry(key, entry);
      activeDemos.delete(key);
    }
  }
}

export function initOsDemos(root = document) {
  pruneDisconnectedDemos();
  if (!root || typeof root.querySelectorAll !== 'function') return;

  const candidates = root.matches?.('[data-os-demo]')
    ? [root]
    : Array.from(root.querySelectorAll('[data-os-demo]'));

  candidates.forEach((el) => {
    const key = el.getAttribute('data-os-demo');
    const mountFn = DEMO_REGISTRY[key];
    if (!mountFn) return;

    const existing = activeDemos.get(key);
    if (existing && existing.el === el && el.isConnected) {
      return;
    }
    if (existing) {
      disposeEntry(key, existing);
      activeDemos.delete(key);
    }

    try {
      const instance = mountFn(el);
      if (instance) {
        activeDemos.set(key, { el, instance });
      }
    } catch (err) {
      console.error(`[VibeOS] Failed to mount "${key}":`, err);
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
    const entry = activeDemos.get(key);
    if (!entry) return;

    disposeEntry(key, entry);
    activeDemos.delete(key);
  });
}

document.body.addEventListener('click', (evt) => {
  const btn = evt.target.closest('.btn-noise-toggle');
  if (!btn) return;

  const key = btn.getAttribute('data-noise-target');
  const nextState = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(nextState));

  const instance = activeDemos.get(key)?.instance;
  if (instance && typeof instance.setNoise === 'function') {
    instance.setNoise(nextState);
  }

  const note = document.querySelector(`[data-noise-note="${key}"]`);
  if (note) {
    note.hidden = !nextState;
  }
});

document.body.addEventListener('htmx:beforeCleanupElement', (evt) => {
  cleanupOsDemos(evt.detail?.elt || evt.target);
});

document.body.addEventListener('htmx:afterSettle', () => {
  requestAnimationFrame(() => initOsDemos(document));
});


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initOsDemos(document));
} else {
  requestAnimationFrame(() => initOsDemos(document));
}