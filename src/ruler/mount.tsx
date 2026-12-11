import { createRoot, type Root } from "react-dom/client";
import { Ruler } from "./ruler";

/** How the host element sits: over the whole window, above everything, taking no clicks. Set through
 * the CSSOM, not a style attribute, so a site's content security policy can't refuse it. */
const HOST_STYLE = {
  all: "initial",
  position: "fixed",
  inset: "0",
  width: "100vw",
  height: "100vh",
  margin: "0",
  padding: "0",
  border: "0",
  background: "transparent",
  overflow: "visible",
  pointerEvents: "none",
  zIndex: "2147483647",
} satisfies Partial<CSSStyleDeclaration>;

/**
 * Puts the ruler on the page, off until toggled. On a site (`css` given) it lives in a shadow root,
 * so the site's styles can't reach it and its own can't leak out, with its stylesheet adopted into
 * that root. In the playground (no `css`) it's an ordinary element, styled by the page's own CSS.
 * The host is a manual popover where the browser has them, which puts it in the top layer, above
 * the site's own dialogs and popovers.
 */
export function createRuler({ css }: { css?: string } = {}) {
  let host: HTMLElement | null = null;
  let root: Root | null = null;

  function on() {
    host = document.createElement("page-ruler");
    Object.assign(host.style, HOST_STYLE);
    let container: Element | ShadowRoot = host;
    if (css !== undefined) {
      const shadow = host.attachShadow({ mode: "open" });
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      shadow.adoptedStyleSheets = [sheet];
      container = shadow;
    }
    document.documentElement.append(host);
    if ("showPopover" in host) {
      host.popover = "manual";
      host.showPopover();
    }
    root = createRoot(container);
    root.render(<Ruler onExit={off} />);
  }

  function off() {
    root?.unmount();
    host?.remove();
    root = null;
    host = null;
  }

  return {
    toggle: () => (host ? off() : on()),
  };
}
