import { useEffect, useRef, type ReactNode, type RefObject } from "react";

type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

/** How close (px) the pointer may get before the button flees. */
const TRIGGER_DISTANCE = 70;
/** Minimum distance (px) between the pointer and the new position. */
const SAFE_DISTANCE = 160
/** The button returns home this long after its last jump. */
const RETURN_DELAY_MS = 3000;
/** Recheck interval while the pointer is still sitting on the home spot. */
const RETURN_RETRY_MS = 300;
const EDGE_MARGIN = 16;
const OBSTACLE_GAP = 12;

const distanceToBox = (p: Point, b: Box) =>
  Math.hypot(
    Math.max(b.left - p.x, 0, p.x - b.right),
    Math.max(b.top - p.y, 0, p.y - b.bottom),
  );

const overlaps = (a: Box, b: Box) =>
  a.left < b.right + OBSTACLE_GAP &&
  a.right > b.left - OBSTACLE_GAP &&
  a.top < b.bottom + OBSTACLE_GAP &&
  a.bottom > b.top - OBSTACLE_GAP;

/** Random on-screen spot away from the pointer and clear of the obstacles. */
function pickSpot(width: number, height: number, pointer: Point, obstacles: Box[]) {
  const maxX = Math.max(0, window.innerWidth - width - EDGE_MARGIN * 2)
  const maxY = Math.max(0, window.innerHeight - height - EDGE_MARGIN * 2)
  let best: Box | undefined
  let bestDistance = -1

  for (let i = 0; i < 60; i++) {
    const left = EDGE_MARGIN + Math.random() * maxX
    const top = EDGE_MARGIN + Math.random() * maxY
    const box = { left, top, right: left + width, bottom: top + height }
    const distance = distanceToBox(pointer, box)

    if (distance >= SAFE_DISTANCE && !obstacles.some((o) => overlaps(box, o))) return box
    // On tiny screens nothing may qualify: settle for the farthest spot seen.
    if (distance > bestDistance) {
      best = box
      bestDistance = distance
    }
  }
  return best!
}

type Props = {
  children: ReactNode;
  /** Elements the button must not land on. */
  avoid: RefObject<HTMLElement | null>[];
};

export default function RunawayButton({ children, avoid }: Props) {
  // The wrapper stays in the layout and marks the button's home position.
  const homeRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const avoidRef = useRef(avoid);

  useEffect(() => {
    // Where the button is, or is gliding to. Null means its home position.
    let target: Box | null = null;
    let lastPointer: Point | null = null;
    let returnTimer: number | undefined;

    const goHome = () => {
      window.clearTimeout(returnTimer);
      target = null;
      if (buttonRef.current) buttonRef.current.style.transform = "";
    };

    // Never return underneath a resting pointer: wait until it moves away.
    const tryGoHome = () => {
      const home = homeRef.current;
      if (!home) return;
      if (
        lastPointer &&
        distanceToBox(lastPointer, home.getBoundingClientRect()) <=
          TRIGGER_DISTANCE
      ) {
        returnTimer = window.setTimeout(tryGoHome, RETURN_RETRY_MS);
      } else {
        goHome();
      }
    };

    // Pointer events cover mouse, pen and touch. Listening on window catches
    // the pointer approaching, and a finger dragged in from elsewhere.
    const onPointer = (event: PointerEvent) => {
      const home = homeRef.current;
      const button = buttonRef.current;
      if (!home || !button) return;

      const pointer = { x: event.clientX, y: event.clientY };
      lastPointer = pointer;

      // Compare with the destination, not the animated position: re-aiming on
      // every move mid-glide would cancel out and pin the button in place.
      const origin = home.getBoundingClientRect();
      if (distanceToBox(pointer, target ?? origin) > TRIGGER_DISTANCE) return;

      const obstacles = avoidRef.current.flatMap((ref) =>
        ref.current ? [ref.current.getBoundingClientRect()] : [],
      );
      const { width, height } = button.getBoundingClientRect();
      const spot = pickSpot(width, height, pointer, obstacles);
      target = spot;
      button.style.transform = `translate(${spot.left - origin.left}px, ${spot.top - origin.top}px)`;

      window.clearTimeout(returnTimer);
      returnTimer = window.setTimeout(tryGoHome, RETURN_DELAY_MS);
    };

    // Fires when the mouse leaves the page and when a finger is lifted.
    const onPointerLeave = () => {
      lastPointer = null;
    };

    const root = document.documentElement;

    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerdown", onPointer);
    root.addEventListener("pointerleave", onPointerLeave);
    // Offsets are viewport-dependent, so go home on resize or rotation.
    window.addEventListener("resize", goHome);
    return () => {
      window.clearTimeout(returnTimer);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      root.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", goHome);
    };
  }, []);

  return (
    <span ref={homeRef} className="relative z-10 inline-block">
      {/* No click handler and no tab stop: this button can never be chosen. */}
      <button
        ref={buttonRef}
        type="button"
        tabIndex={-1}
        className="min-w-28 rounded-full border-2 border-rose-300 bg-white px-8 py-3 text-xl font-semibold text-rose-400 shadow-lg shadow-rose-200/60 transition-transform duration-500 ease-out will-change-transform"
      >
        {children}
      </button>
    </span>
  );
}
