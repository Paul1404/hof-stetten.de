import { afterEach, beforeEach, describe, expect, test, vi } from "bun:test";
import { observeJanuary } from "../src/scripts/january";

describe("January 2027 in Hofstetten", () => {
  let now: number;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Date, "now").mockImplementation(() => now);
    Object.assign(globalThis, { window: new EventTarget(), document: new EventTarget() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
  });

  for (const [date, before] of [["2026-12-31", false], ["2027-01-31", true]] as const) {
    test(`switches at Berlin midnight after ${date} on an open page`, () => {
      now = Date.parse(`${date}T22:59:59.999Z`);
      const states: boolean[] = [];
      const stop = observeJanuary((active) => states.push(active));
      expect(states).toEqual([before]);
      now++;
      vi.advanceTimersByTime(1);
      expect(states).toEqual([before, !before]);
      stop();
    });
  }

  test("reconciles clock changes and restored pages without replaying the scene", () => {
    now = Date.parse("2026-12-15T12:00Z");
    const states: boolean[] = [];
    const stop = observeJanuary((active) => states.push(active));
    now = Date.parse("2027-01-15T12:00Z");
    vi.advanceTimersByTime(60_000);
    expect(states).toEqual([false, true]);
    window.dispatchEvent(new Event("pageshow"));
    expect(states).toEqual([false, true]);

    now = Date.parse("2027-02-15T12:00Z");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(states).toEqual([false, true, false]);
    now = Date.parse("2027-01-15T12:00Z");
    window.dispatchEvent(new Event("pageshow"));
    expect(states).toEqual([false, true, false, true]);
    stop();
    expect(vi.getTimerCount()).toBe(0);
    now = Date.parse("2028-01-15T12:00Z");
    window.dispatchEvent(new Event("pageshow"));
    document.dispatchEvent(new Event("visibilitychange"));
    expect(states).toHaveLength(4);
  });
});
