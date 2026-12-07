/**
 * Boucle d'animation économe : elle ne tourne que lorsque c'est utile.
 * - Avec `target`, elle s'arrête dès que l'élément sort de l'écran (IntersectionObserver),
 *   au lieu d'appeler getBoundingClientRect à chaque image pour le vérifier.
 * - `frame` renvoie `true` tant qu'il reste du mouvement (lissage en cours, animation continue) ;
 *   `false` met la boucle en veille jusqu'au prochain défilement, mouvement de souris ou redimensionnement,
 *   ou jusqu'à un appel à `wake()`.
 */
export type MotionLoop = { wake: () => void; stop: () => void };

type Options = {
  target?: Element | null;
  rootMargin?: string;
  wakeOn?: (keyof WindowEventMap)[];
};

export function motionLoop(frame: (now: number) => boolean, opts: Options = {}): MotionLoop {
  const { target, rootMargin = "0px", wakeOn = ["scroll", "pointermove", "resize"] } = opts;
  let raf = 0;
  let visible = !target;
  let stopped = false;

  const tick = (now: number) => {
    raf = 0;
    if (stopped || !visible) return;
    if (frame(now)) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && visible && !stopped) raf = requestAnimationFrame(tick);
  };
  const sleep = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const io = target
    ? new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
          if (visible) wake();
          else sleep();
        },
        { rootMargin },
      )
    : null;
  if (target && io) io.observe(target);
  wakeOn.forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
  wake();

  return {
    wake,
    stop() {
      stopped = true;
      sleep();
      io?.disconnect();
      wakeOn.forEach((ev) => window.removeEventListener(ev, wake));
    },
  };
}
