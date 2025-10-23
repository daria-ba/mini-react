const CTX = new WeakMap();
export const Fragment = Symbol("Fragment");

export function h(type, props, ...rest) {
  const children = (rest.flat ? rest.flat() : rest).filter(
    (c) => c !== null && c !== undefined && c !== false,
  );
  return { type, props: props || {}, children };
}

const isText = (v) => typeof v === "string" || typeof v === "number";
const isEventProp = (k) => /^on[A-Z]/.test(k);
const toEvent = (k) => k.slice(2).toLowerCase();

export let CURRENT = null;
export function withComponent(compCtx, fn, props) {
  const prev = CURRENT;
  CURRENT = compCtx;
  compCtx.hookIndex = 0;
  compCtx.childIndex = 0;
  const out = fn(props || {});
  CURRENT = prev;
  return out;
}

export function render(vnode, container) {
  if (vnode == null || vnode === false) return;

  if (isText(vnode)) {
    container.appendChild(document.createTextNode(String(vnode)));
    return;
  }

  if (vnode.type === Fragment) {
    vnode.children.forEach((child) => render(child, container));
    return;
  }

  if (typeof vnode.type === "function") {
    const parent = CURRENT;
    let ctx;

    if (parent) {
      parent.children ??= [];
      const idx = parent.childIndex++ | 0;
      ctx = parent.children[idx] ??= {
        hooks: [],
        hookIndex: 0,
        childIndex: 0,
        children: [],
        rerender: parent.rerender,
      };
      ctx.rerender = parent.rerender;
    } else {
      ctx = CTX.get(vnode);
      if (!ctx) {
        ctx = {
          hooks: [],
          hookIndex: 0,
          childIndex: 0,
          children: [],
          rerender: null,
        };
        CTX.set(vnode, ctx);
      }
    }

    const out = withComponent(ctx, vnode.type, vnode.props);
    render(out, container);
    return;
  }
  if (typeof vnode.type !== "string") {
    throw new Error(
      "Unknown vnode.type: expect string/Fragment or function component.",
    );
  }

  const el = document.createElement(vnode.type);
  const props = vnode.props || {};

  for (const k of Object.keys(props)) {
    if (k === "children") continue;
    const v = props[k];

    if (isEventProp(k) && typeof v === "function") {
      el.addEventListener(toEvent(k), v);
    } else if (k === "className") {
      el.setAttribute("class", v);
    } else if (k === "style" && v && typeof v === "object") {
      Object.assign(el.style, v);
    } else if (v === true) {
      el.setAttribute(k, "");
    } else if (v === false || v == null) {
      // skip
    } else {
      el.setAttribute(k, v);
    }
  }

  vnode.children.forEach((child) => render(child, el));
  container.appendChild(el);
}
