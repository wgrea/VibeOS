// js/workspace-nav.js
export function syncWorkspaceFocus() {
  const activeRoute = sessionStorage.getItem('vibeos_top_route');
  const activeBtn = activeRoute
    ? document.querySelector(
        `button.vibe-btn[hx-get="${activeRoute}"], button.vibe-btn[data-hx-get="${activeRoute}"]`
      )
    : null;
  const activeDrawer = activeBtn?.nextElementSibling?.classList.contains('drawer-output')
    ? activeBtn.nextElementSibling
    : null;

  document.querySelectorAll('.os-workspace .drawer-output').forEach((drawer) => {
    if (drawer.innerHTML.trim() === '') {
      drawer.style.display = '';
      return;
    }
    drawer.style.display = !activeDrawer || drawer === activeDrawer ? '' : 'none';
  });
}

let pendingSubRoute = null;
let isRestoringSubRoute = false;

document.body.addEventListener('htmx:beforeRequest', (evt) => {
  const triggerEl = evt.detail.elt;
  if (!triggerEl) return;

  // 1. Top-level OS drawer buttons (.vibe-btn)
  if (triggerEl.classList.contains('vibe-btn') && triggerEl.tagName === 'BUTTON') {
    const targetDrawer = triggerEl.nextElementSibling?.classList.contains('drawer-output')
      ? triggerEl.nextElementSibling
      : null;
    const route = triggerEl.getAttribute('hx-get') || triggerEl.getAttribute('data-hx-get');

    document.querySelectorAll('.drawer-output').forEach((drawer) => {
      if (drawer !== targetDrawer) drawer.innerHTML = '';
    });

    if (targetDrawer && targetDrawer.innerHTML.trim() !== '') {
      evt.preventDefault();
      targetDrawer.innerHTML = '';
      sessionStorage.removeItem('vibeos_top_route');
      sessionStorage.removeItem('vibeos_sub_route');
      pendingSubRoute = null;
      syncWorkspaceFocus();
      return;
    }

    if (route) {
      sessionStorage.setItem('vibeos_top_route', route);
      if (!isRestoringSubRoute) {
        sessionStorage.removeItem('vibeos_sub_route');
      }
    }

    syncWorkspaceFocus();
    return;
  }

  // 2. Mega-aesthetic family cards in the merged grid
  if (triggerEl.classList.contains('family-card')) {
    const subRoute = triggerEl.getAttribute('hx-get') || triggerEl.getAttribute('data-hx-get');
    const targetFamilyDrawer = triggerEl.nextElementSibling?.classList.contains('family-drawer')
      ? triggerEl.nextElementSibling
      : null;

    if (targetFamilyDrawer) {
      document.querySelectorAll('.family-drawer').forEach((drawer) => {
        if (drawer !== targetFamilyDrawer) drawer.innerHTML = '';
      });

      if (targetFamilyDrawer.innerHTML.trim() !== '') {
        evt.preventDefault();
        targetFamilyDrawer.innerHTML = '';
        sessionStorage.removeItem('vibeos_sub_route');
        sessionStorage.removeItem('vibeos_active_era');
        return;
      }


    }

    if (subRoute) {
      sessionStorage.setItem('vibeos_sub_route', subRoute);
    }
    return;
  }

  // 3. Sub-navigation buttons inside top-level drawers (Design Process & UX/DX Priority)
  if (triggerEl.closest('.drawer-output')) {
    const subRoute = triggerEl.getAttribute('hx-get') || triggerEl.getAttribute('data-hx-get');
    if (subRoute) {
      sessionStorage.setItem('vibeos_sub_route', subRoute);
    }
  }
});

document.body.addEventListener('htmx:afterSettle', () => {
  syncWorkspaceFocus();

  if (pendingSubRoute && !isRestoringSubRoute) {
    const subBtn = document.querySelector(
      `[hx-get="${pendingSubRoute}"], [data-hx-get="${pendingSubRoute}"]`
    );
    if (subBtn && !subBtn.classList.contains('vibe-btn')) {
      const routeToOpen = pendingSubRoute;
      pendingSubRoute = null;
      isRestoringSubRoute = true;
      subBtn.click();
      queueMicrotask(() => {
        isRestoringSubRoute = false;
        sessionStorage.setItem('vibeos_sub_route', routeToOpen);
      });
    }
  }
});

let hasRestoredInitialState = false;

function restoreWorkspaceState() {
  if (sessionStorage.getItem('vibeos_top_route') === 'aesthetics/index.html') {
    sessionStorage.removeItem('vibeos_top_route');
  }

  syncWorkspaceFocus();

  const savedTopRoute = sessionStorage.getItem('vibeos_top_route');
  const savedSubRoute = sessionStorage.getItem('vibeos_sub_route');

  if (savedTopRoute) {
    pendingSubRoute = savedSubRoute;
    const topBtn = document.querySelector(
      `button.vibe-btn[hx-get="${savedTopRoute}"], button.vibe-btn[data-hx-get="${savedTopRoute}"]`
    );
    const targetDrawer = topBtn?.nextElementSibling;
    if (topBtn && targetDrawer) {
      htmx.ajax('GET', savedTopRoute, { target: targetDrawer, swap: 'innerHTML' });
    }
  } else if (savedSubRoute) {
    const subBtn = document.querySelector(
      `.family-card[hx-get="${savedSubRoute}"], .family-card[data-hx-get="${savedSubRoute}"]`
    );
    const targetFamilyDrawer = subBtn?.nextElementSibling;
    if (subBtn && targetFamilyDrawer) {
      htmx.ajax('GET', savedSubRoute, { target: targetFamilyDrawer, swap: 'innerHTML' });
    }
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => setTimeout(restoreWorkspaceState, 0), { once: true });
} else {
  setTimeout(restoreWorkspaceState, 0);
}
