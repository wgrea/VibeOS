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
    if (topBtn) {
      topBtn.click();
    }
  } else if (savedSubRoute) {
    const subBtn = document.querySelector(
      `.family-card[hx-get="${savedSubRoute}"], .family-card[data-hx-get="${savedSubRoute}"]`
    );
    if (subBtn) {
      subBtn.click();
    }
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', restoreWorkspaceState, { once: true });
} else {
  restoreWorkspaceState();
}