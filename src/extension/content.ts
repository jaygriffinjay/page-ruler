// The script the extension injects into a tab each time its shortcut is pressed. The first time it
// makes the ruler; every time it toggles it. Content scripts share one isolated world per tab, so
// the ruler made the first time is still on `window` the next.

import { createRuler } from "@/ruler/mount";

declare const chrome: { runtime: { getURL(path: string): string } };

type RulerWindow = Window & { __pageRuler?: Promise<ReturnType<typeof createRuler>> };
const w = window as RulerWindow;

// The ruler's stylesheet, built beside this script, read once as text for its shadow root
w.__pageRuler ??= fetch(chrome.runtime.getURL("content.css"))
  .then((response) => response.text())
  .then((css) => createRuler({ css }));

w.__pageRuler.then((ruler) => ruler.toggle());
