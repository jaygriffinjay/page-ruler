/** Which of the cursor's lines show: both, the one across the page only, or the one down it only. */
export type Mode = "both" | "across" | "down";

/** A line across the page sits at a y; a line down it, at an x. */
export type Axis = "x" | "y";

/** A pinned line: where it sits, in CSS pixels from the top left of the page (not the window), so it
 * stays with the content as the page scrolls. */
export type Pin = { axis: Axis; at: number };

const MODES: Mode[] = ["both", "across", "down"];

/** The next mode in the cycle: both, across, down, then both again. */
export function nextMode(mode: Mode): Mode {
  return MODES[(MODES.indexOf(mode) + 1) % MODES.length] ?? "both";
}

/** Whether the mode shows the cursor's line on that axis. */
export function shows(mode: Mode, axis: Axis): boolean {
  return mode === "both" || (axis === "y" ? mode === "across" : mode === "down");
}

/** The most recently pinned line on an axis, if any. */
export function lastPin(pins: Pin[], axis: Axis): Pin | undefined {
  return pins.findLast((pin) => pin.axis === axis);
}

/** How far a position is past the last pinned line on its axis (negative when before it), or
 * undefined with no line pinned on that axis. */
export function fromLastPin(pins: Pin[], axis: Axis, at: number): number | undefined {
  const pin = lastPin(pins, axis);
  return pin && at - pin.at;
}

/** A position as the readout shows it: whole pixels as they are, fractions (from zoom or a
 * high-density screen) to one decimal place. */
export function px(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** A distance with its sign, as the readout shows it: +12, -3.5, 0. */
export function signedPx(value: number): string {
  return value > 0 ? `+${px(value)}` : px(value);
}
