export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

/** Critically-damped-ish spring for deliberate, non-bouncy transitions (expand/collapse). */
export const SPRING_DELIBERATE: SpringConfig = { stiffness: 420, damping: 42 };

/** Looser, bouncier spring for momentum-driven motion (drag release / edge snap). */
export const SPRING_MOMENTUM: SpringConfig = { stiffness: 300, damping: 26 };

/** Loose, underdamped spring the pill's position chases the pointer with while
 * held - this is what makes it lag and bounce behind the cursor instead of
 * tracking it 1:1, like a jelly bubble on a leash. */
export const SPRING_DRAG_FOLLOW: SpringConfig = { stiffness: 220, damping: 20 };

/** Mildly underdamped spring for the tab-bar active-pill indicator - a touch
 * of overshoot so the slide feels alive without turning into a bounce. */
export const SPRING_TAB_PILL: SpringConfig = { stiffness: 380, damping: 32 };

export interface Rect4 {
  x: number;
  y: number;
  width: number;
  height: number;
}

const AXES = ["x", "y", "width", "height"] as const;

export function step1D(position: number, velocity: number, target: number, config: SpringConfig, dt: number) {
  const mass = config.mass ?? 1;
  const displacement = position - target;
  const acceleration = (-config.stiffness * displacement - config.damping * velocity) / mass;
  const nextVelocity = velocity + acceleration * dt;
  const nextPosition = position + nextVelocity * dt;
  const settled = Math.abs(displacement) < 0.25 && Math.abs(nextVelocity) < 0.5;
  return { position: nextPosition, velocity: nextVelocity, settled };
}

/** Animates a {x,y,width,height} rect toward a target using an independent spring per axis. */
export function animateSpring(
  from: Rect4,
  to: Rect4,
  config: SpringConfig,
  onUpdate: (value: Rect4) => void,
  initialVelocity: Partial<Rect4> = {},
  onComplete?: () => void
): () => void {
  const position: Rect4 = { ...from };
  const velocity: Rect4 = {
    x: initialVelocity.x ?? 0,
    y: initialVelocity.y ?? 0,
    width: initialVelocity.width ?? 0,
    height: initialVelocity.height ?? 0,
  };

  let rafId = 0;
  let lastTime = performance.now();
  let cancelled = false;

  function step(now: number) {
    if (cancelled) return;
    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;

    let settled = true;
    for (const axis of AXES) {
      const result = step1D(position[axis], velocity[axis], to[axis], config, dt);
      position[axis] = result.position;
      velocity[axis] = result.velocity;
      if (!result.settled) settled = false;
    }

    onUpdate(position);

    if (settled) {
      onUpdate(to);
      onComplete?.();
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  rafId = requestAnimationFrame(step);

  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}
