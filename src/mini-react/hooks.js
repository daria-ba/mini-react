// ===== hooks: mount, useState, useEffect =====
import { render, withComponent, CURRENT } from "./core.js";

function captureFocus() {
  const ae = document.activeElement;
  if (!ae) return null;
  const tag = ae.tagName;
  if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return null;

  const key = ae.getAttribute("data-focus-key");
  const id = ae.id;
  const name = ae.getAttribute("name");

  return {
    key,
    id,
    name,
    type: tag,
    start: ae.selectionStart ?? null,
    end: ae.selectionEnd ?? null,
  };
}

function restoreFocus(container, snap) {
  if (!snap) return;
  let sel = null;
  if (snap.key) {
    sel = container.querySelector(`[data-focus-key="${CSS.escape(snap.key)}"]`);
  }
  if (!sel && snap.id) {
    sel = container.querySelector(`#${CSS.escape(snap.id)}`);
  }
  if (!sel && snap.name) {
    sel = container.querySelector(`[name="${CSS.escape(snap.name)}"]`);
  }
  if (sel) {
    sel.focus();
    if (snap.type === "INPUT" || snap.type === "TEXTAREA") {
      try {
        sel.setSelectionRange(snap.start, snap.end);
      } catch {}
    }
  }
}

export function mount(rootVNode, container) {
  const rootCtx = {
    hooks: [],
    hookIndex: 0,
    rerender: null,
    childIndex: 0,
    children: [],
  };

  let renders = 0;
  function doRender() {
    const snap = captureFocus(container);
    container.innerHTML = "";
    withComponent(rootCtx, () => {
      render(rootVNode, container);
    });
    restoreFocus(container, snap);
  }
  rootCtx.rerender = doRender;
  doRender();
  return { rerender: doRender, rootCtx };
}

export function useState(initial) {
  if (!CURRENT) throw new Error("useState must be called inside a component");
  const ctx = CURRENT;
  const i = ctx.hookIndex++;
  const hooks = ctx.hooks;

  if (hooks[i] === undefined) {
    hooks[i] = typeof initial === "function" ? initial() : initial;
  }

  const setState = (next) => {
    const prev = hooks[i];
    const value = typeof next === "function" ? next(prev) : next;
    if (value !== prev) {
      hooks[i] = value;
      ctx.rerender && ctx.rerender();
    }
  };
  return [hooks[i], setState];
}

export function useEffect(effect, deps) {
  if (!CURRENT) throw new Error("useEffect must be called inside a component");
  const ctx = CURRENT;
  const i = ctx.hookIndex++;
  const prev = ctx.hooks[i];
  let changed = true;

  if (prev && deps) changed = deps.some((d, j) => d !== prev.deps[j]);
  if (!prev || changed || !deps) {
    queueMicrotask(() => {
      prev?.cleanup?.();
      const cleanup = effect();
      ctx.hooks[i] = {
        deps,
        cleanup: typeof cleanup === "function" ? cleanup : null,
      };
    });
  } else {
    ctx.hooks[i] = prev;
  }
}
