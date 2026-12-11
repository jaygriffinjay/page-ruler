import { describe, expect, it } from "vitest";
import { fromLastPin, nextMode, type Pin, px, shows, signedPx } from "./state";

// Two lines across the page (y 100, then y 250) and one down it (x 40), pinned in that order
const pins: Pin[] = [
  { axis: "y", at: 100 },
  { axis: "x", at: 40 },
  { axis: "y", at: 250 },
];

describe("nextMode", () => {
  // Checks: the cycle wraps from the last mode back to the first.
  // Expected: after "down" comes "both".
  it("wraps round", () => {
    expect(nextMode("down")).toBe("both");
  });

  // Checks: the cycle's order from the start.
  // Expected: after "both" comes "across".
  it("goes from both to across", () => {
    expect(nextMode("both")).toBe("across");
  });
});

describe("shows", () => {
  // Checks: "across" hides the line down the page.
  // Expected: false for the x axis.
  it("hides the vertical line in across mode", () => {
    expect(shows("across", "x")).toBe(false);
  });

  // Checks: "both" shows the line across the page.
  // Expected: true for the y axis.
  it("shows both lines in both mode", () => {
    expect(shows("both", "y")).toBe(true);
  });
});

describe("fromLastPin", () => {
  // Checks: the distance is measured from the most recent pin on the axis, not the first.
  // Expected: y 262 is 12 past the pin at 250.
  it("measures from the last pin on the axis", () => {
    expect(fromLastPin(pins, "y", 262)).toBe(12);
  });

  // Checks: a position before the pin comes out negative.
  // Expected: x 30 is -10 from the pin at 40.
  it("is negative before the pin", () => {
    expect(fromLastPin(pins, "x", 30)).toBe(-10);
  });

  // Checks: with nothing pinned on the axis there's no distance.
  // Expected: undefined.
  it("is undefined with no pin on the axis", () => {
    expect(fromLastPin([{ axis: "y", at: 5 }], "x", 30)).toBeUndefined();
  });
});

describe("px and signedPx", () => {
  // Checks: a fraction is cut to one decimal place.
  // Expected: 190.86 reads "190.9".
  it("rounds fractions to one place", () => {
    expect(px(190.86)).toBe("190.9");
  });

  // Checks: a positive distance gets a plus sign.
  // Expected: 12 reads "+12".
  it("signs positive distances", () => {
    expect(signedPx(12)).toBe("+12");
  });
});
