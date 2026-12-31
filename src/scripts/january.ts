// Both midnights in Hofstetten fall in Central European standard time.
const start = Date.parse("2027-01-01T00:00:00+01:00");
const end = Date.parse("2027-02-01T00:00:00+01:00");

export function observeJanuary(callback: (active: boolean) => void): () => void {
  let previous: boolean | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function update() {
    clearTimeout(timer);
    const now = Date.now();
    const active = now >= start && now < end;
    // Wake at midnight, and recheck the wall clock in case it changes while the tab is open.
    const boundary = now < start ? start : end;
    if (now < end) timer = setTimeout(update, Math.min(boundary - now, 60_000));

    if (active !== previous) {
      previous = active;
      callback(active);
    }
  }

  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
  update();

  return () => {
    clearTimeout(timer);
    window.removeEventListener("pageshow", update);
    document.removeEventListener("visibilitychange", update);
  };
}
