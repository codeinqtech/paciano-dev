import { useEffect, useRef } from "react";
import loaderArt from "@/images/paciano-loader.png";
import "./paciano-loader/paciano-loader.css";
import "./paciano-page-loader/paciano-page-loader.css";

const EXIT_MS = 1200;

const LOADING_LETTERS = [
  { letter: "L", className: "paciano-loader__letter--l" },
  { letter: "O", className: "paciano-loader__letter--o" },
  { letter: "A", className: "paciano-loader__letter--a" },
  { letter: "D", className: "paciano-loader__letter--d" },
  { letter: "I", className: "paciano-loader__letter--i" },
  { letter: "N", className: "paciano-loader__letter--n" },
  { letter: "G", className: "paciano-loader__letter--g" },
] as const;

type Props = {
  exiting?: boolean;
  onExitComplete?: () => void;
};

const ARC_RADIUS = {
  inner: 80,
  outer: 88,
} as const;

/** Visible arc ~34% of ring (shorter than a full semicircle). */
const ARC_DASH = "340 660";

/** Same colours as home `RingGlowSvg` ring layers (scaled stroke). */
const ARC_GLOW = {
  inner: {
    bloom: { stroke: "rgb(170 210 85 / 0.38)", width: 11 },
    soft: { stroke: "rgb(185 225 95 / 0.48)", width: 6 },
    core: { stroke: "rgb(220 245 160 / 0.78)", width: 2.35 },
    bloomFilter: "url(#paciano-page-glow-outer-bloom)",
  },
  outer: {
    bloom: { stroke: "rgb(170 210 85 / 0.38)", width: 11 },
    soft: { stroke: "rgb(185 225 95 / 0.48)", width: 6 },
    core: { stroke: "rgb(220 245 160 / 0.78)", width: 2.35 },
    bloomFilter: "url(#paciano-page-glow-outer-bloom)",
  },
} as const;

/** Short arc of light per ring; whole SVG spins in CSS. */
function LoaderHalfArc({
  className,
  variant,
}: {
  className: string;
  variant: keyof typeof ARC_GLOW;
}) {
  const layers = ARC_GLOW[variant];
  const r = ARC_RADIUS[variant];
  const arcCommon = {
    cx: 100,
    cy: 100,
    r,
    fill: "none" as const,
    pathLength: 1000,
    strokeDasharray: ARC_DASH,
    strokeLinecap: "round" as const,
    transform: "rotate(-90 100 100)",
  };

  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden>
      <circle
        {...arcCommon}
        stroke={layers.bloom.stroke}
        strokeWidth={layers.bloom.width}
        filter={layers.bloomFilter}
      />
      <circle
        {...arcCommon}
        stroke={layers.soft.stroke}
        strokeWidth={layers.soft.width}
        filter="url(#paciano-page-glow-soft)"
      />
      <circle
        {...arcCommon}
        className="paciano-page-loader__arc-core"
        stroke={layers.core.stroke}
        strokeWidth={layers.core.width}
      />
    </svg>
  );
}

export default function PacianoPageLoader({
  exiting = false,
  onExitComplete,
}: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!exiting || !onExitComplete) {
      return;
    }
    completedRef.current = false;

    const finish = () => {
      if (completedRef.current) {
        return;
      }
      completedRef.current = true;
      onExitComplete();
    };

    const node = overlayRef.current;
    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target === node && e.propertyName === "opacity") {
        finish();
      }
    };
    node?.addEventListener("transitionend", onTransitionEnd);
    const fallback = window.setTimeout(finish, EXIT_MS + 80);

    return () => {
      node?.removeEventListener("transitionend", onTransitionEnd);
      window.clearTimeout(fallback);
    };
  }, [exiting, onExitComplete]);

  return (
    <div
      ref={overlayRef}
      className={`paciano-loader-overlay fixed inset-0 z-[9999] flex items-center justify-center${
        exiting ? " paciano-loader-overlay--exit" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label={exiting ? "Loading complete" : "Loading Paciano"}
      aria-hidden={exiting}
    >
      <div className="paciano-page-loader" role="img" aria-label="Paciano loading">
        <svg className="paciano-page-loader__svg-defs" aria-hidden focusable="false">
          <defs>
            <filter
              id="paciano-page-glow-bloom"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter
              id="paciano-page-glow-soft"
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <filter
              id="paciano-page-glow-outer-bloom"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="6.5" />
            </filter>
          </defs>
        </svg>

        <div className="paciano-page-loader__arc-wrap paciano-page-loader__arc-wrap--outer">
          <LoaderHalfArc
            className="paciano-page-loader__arc"
            variant="outer"
          />
        </div>
        <div className="paciano-page-loader__arc-wrap paciano-page-loader__arc-wrap--inner">
          <LoaderHalfArc
            className="paciano-page-loader__arc"
            variant="inner"
          />
        </div>

        <div className="paciano-page-loader__core">
          <img
            className="paciano-page-loader__artwork"
            src={loaderArt}
            alt=""
            draggable={false}
          />
          <div className="paciano-loader__letters" aria-hidden>
            {LOADING_LETTERS.map((item) => (
              <img
                key={item.letter}
                className={`paciano-loader__letter ${item.className}`}
                src={loaderArt}
                alt=""
                draggable={false}
                data-letter={item.letter}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}