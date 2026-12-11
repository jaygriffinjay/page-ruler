import { KeyboardIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./ruler.module.css";
import {
  type Axis,
  fromLastPin,
  type Mode,
  nextMode,
  type Pin,
  px,
  shows,
  signedPx,
} from "./state";

type Point = { x: number; y: number };

/** A position passed to the module as --at, for it to place a line or a label. */
const at = (value: number) => ({ "--at": `${value}px` }) as React.CSSProperties;

/** Whether a key press is someone typing: then the ruler leaves the letter keys alone. */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

/**
 * The ruler: a red line across the page and one down it, through the cursor, with its position
 * read out beside it, and the lines pinned so far. It takes no clicks: everything under it works
 * as usual, except the keyboard icon in the corner, which lists its keys on hover. The keys only
 * act while it's mounted.
 */
export function Ruler({ onExit, className }: { onExit: () => void; className?: string }) {
  const [pointer, setPointer] = useState<Point | null>(null);
  const [scroll, setScroll] = useState<Point>({ x: window.scrollX, y: window.scrollY });
  const [mode, setMode] = useState<Mode>("both");
  const [pins, setPins] = useState<Pin[]>([]);

  // The keys read the latest pointer and scroll without re-adding their listener on every move
  const latest = useRef({ pointer, scroll, onExit });
  latest.current = { pointer, scroll, onExit };

  useEffect(() => {
    let frame = 0;
    let next: Point | null = null;
    const move = (e: PointerEvent) => {
      next = { x: e.clientX, y: e.clientY };
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        setPointer(next);
      });
    };
    // Off the window entirely: no lines until the pointer comes back
    const leave = (e: PointerEvent) => {
      if (!e.relatedTarget) setPointer(null);
    };
    const scrolled = () => setScroll({ x: window.scrollX, y: window.scrollY });

    const key = (e: KeyboardEvent) => {
      const { pointer, scroll, onExit } = latest.current;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onExit();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const pin = (axis: Axis) => {
        if (!pointer) return;
        const value = axis === "y" ? pointer.y + scroll.y : pointer.x + scroll.x;
        setPins((pins) => [...pins, { axis, at: value }]);
      };
      const actions: Record<string, () => void> = {
        d: () => setMode(nextMode),
        h: () => pin("y"),
        v: () => pin("x"),
        z: () => setPins((pins) => pins.slice(0, -1)),
        c: () => setPins([]),
      };
      const action = actions[e.key.toLowerCase()];
      if (!action) return;
      // The page's own shortcuts for these keys don't fire while the ruler is on
      e.preventDefault();
      e.stopImmediatePropagation();
      action();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave);
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("keydown", key, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("keydown", key, true);
    };
  }, []);

  // Where the cursor is on the page, and how far past the last pinned line on each axis
  const page = pointer && { x: pointer.x + scroll.x, y: pointer.y + scroll.y };
  const dx = page ? fromLastPin(pins, "x", page.x) : undefined;
  const dy = page ? fromLastPin(pins, "y", page.y) : undefined;

  return (
    <div className={cn(styles.ruler, className)}>
      {pins.map((pin, i) =>
        pin.axis === "y" ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: pins are only added and removed at the end
          <div key={i} className={cn(styles.across, styles.pinned)} style={at(pin.at - scroll.y)}>
            <span className={styles.pinLabel}>y {px(pin.at)}</span>
          </div>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: pins are only added and removed at the end
          <div key={i} className={cn(styles.down, styles.pinned)} style={at(pin.at - scroll.x)}>
            <span className={styles.pinLabel}>x {px(pin.at)}</span>
          </div>
        ),
      )}

      {pointer && page && (
        <>
          {shows(mode, "y") && <div className={styles.across} style={at(pointer.y)} />}
          {shows(mode, "x") && <div className={styles.down} style={at(pointer.x)} />}
          <div
            className={styles.readout}
            data-flip-x={pointer.x > window.innerWidth - 180 ? "" : undefined}
            data-flip-y={pointer.y > window.innerHeight - 90 ? "" : undefined}
            style={{ "--x": `${pointer.x}px`, "--y": `${pointer.y}px` } as React.CSSProperties}
          >
            <span>
              x {px(page.x)} · y {px(page.y)}
            </span>
            {dy !== undefined && <span className={styles.delta}>Δy {signedPx(dy)}</span>}
            {dx !== undefined && <span className={styles.delta}>Δx {signedPx(dx)}</span>}
          </div>
        </>
      )}

      <Keys mode={mode} />
    </div>
  );
}

/** The keys, as the corner's list shows them. */
const KEYS: [key: string, what: string][] = [
  ["Alt R", "Ruler on or off"],
  ["D", "Cycle the lines"],
  ["H", "Pin a line across"],
  ["V", "Pin a line down"],
  ["Z", "Remove the last pin"],
  ["C", "Clear the pins"],
  ["Esc", "Ruler off"],
];

/** The visible part of the page (the visual viewport): moves and shrinks when you pinch-zoom. */
type View = { left: number; top: number; height: number; scale: number };

function readView(): View {
  const vv = window.visualViewport;
  return vv
    ? { left: vv.offsetLeft, top: vv.offsetTop, height: vv.height, scale: vv.scale }
    : { left: 0, top: 0, height: window.innerHeight, scale: 1 };
}

/**
 * A keyboard icon in the bottom-left corner that lists the keys while it's hovered, and the mode
 * the lines are in. It holds the corner of what you can see, not of the page: pinch-zoomed in,
 * it moves with the view and is scaled back down, so it stays in the corner at its own size.
 */
function Keys({ mode }: { mode: Mode }) {
  const [view, setView] = useState(readView);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setView(readView());
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      className={styles.corner}
      style={
        {
          "--view-left": `${view.left}px`,
          "--view-bottom": `${view.top + view.height}px`,
          "--view-scale": view.scale,
        } as React.CSSProperties
      }
    >
      <div className={styles.keys}>
        <div className={styles.keysPanel}>
          <dl className={styles.keysList}>
            {KEYS.map(([key, what]) => (
              <div key={key} className={styles.keysRow}>
                <dt>
                  <kbd className={styles.kbd}>{key}</kbd>
                </dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.keysMode}>Lines: {mode}</p>
        </div>
        <span className={styles.keysIcon} role="img" aria-label="Ruler keys">
          <KeyboardIcon aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
