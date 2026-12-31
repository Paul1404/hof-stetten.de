import { launchFireworks } from "./fireworks";
import { startSnow } from "./snow";

export function celebrate(hero: HTMLElement, signal: AbortSignal) {
  const stopSnow = startSnow(hero.querySelector<HTMLCanvasElement>(".snow")!);
  let stopFireworks: (() => void) | undefined;
  const launch = window.setTimeout(() => {
    stopFireworks = launchFireworks(hero.querySelector<HTMLCanvasElement>(".fireworks")!);
  }, 2400);

  signal.addEventListener("abort", () => {
    clearTimeout(launch);
    stopFireworks?.();
    stopSnow();
  }, { once: true });
}
