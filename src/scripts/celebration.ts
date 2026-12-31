import { launchFireworks } from "./fireworks";
import { startSnow } from "./snow";

export function celebrate(hero: HTMLElement, replay: HTMLButtonElement, signal: AbortSignal) {
  const stopSnow = startSnow(hero.querySelector<HTMLCanvasElement>(".snow")!);
  const canvas = hero.querySelector<HTMLCanvasElement>(".fireworks")!;
  let stopFireworks: (() => void) | undefined;

  function launch() {
    replay.hidden = true;
    stopFireworks = launchFireworks(canvas, () => { replay.hidden = false; });
  }

  const timer = window.setTimeout(launch, 2400);
  replay.addEventListener("click", () => {
    hero.querySelector<HTMLButtonElement>(".scene-toggle")?.focus({ preventScroll: true });
    launch();
  }, { signal });

  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    stopFireworks?.();
    stopSnow();
  }, { once: true });
}
