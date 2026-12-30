import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  TOUR_STATUS,
  TOUR_STEPS,
  computeTourLayout,
  getTourStatus,
  saveTourStatus,
} from "./tourSteps.js";
import "./GuidedTour.css";

function findTargetElement(step) {
  if (!step || typeof document === "undefined") return null;
  const primary = document.querySelector(`[data-tour-target="${step.target}"]`);
  if (primary) return primary;
  if (step.fallbackTarget) {
    return document.querySelector(`[data-tour-target="${step.fallbackTarget}"]`);
  }
  return null;
}

export default function GuidedTour({ booting = false }) {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState(() =>
    getTourStatus() === TOUR_STATUS.NOT_STARTED ? "invite" : "idle"
  ); // idle | invite | active
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 720,
  }));

  const previousFocusRef = useRef(null);
  const primaryActionRef = useRef(null);

  const currentStep = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];

  const startTour = useCallback(() => {
    if (typeof document !== "undefined") {
      previousFocusRef.current = document.activeElement;
    }
    setStepIndex(0);
    setMode("active");
  }, []);

  const dismissTour = useCallback((status) => {
    saveTourStatus(status);
    setMode("idle");
    setTargetRect(null);
    const prev = previousFocusRef.current;
    if (prev && typeof prev.focus === "function") {
      setTimeout(() => prev.focus(), 0);
    }
  }, []);

  // Listen for manual restart from Spotlight or Terminal
  useEffect(() => {
    const onRestart = () => {
      startTour();
    };
    window.addEventListener("portfolio:start-tour", onRestart);
    return () => window.removeEventListener("portfolio:start-tour", onRestart);
  }, [startTour]);

  // Measure active target & keep aligned on resize, scroll, orientation change, and layout shifts
  const measureTarget = useCallback(() => {
    if (mode !== "active") return;
    setViewport({
      width: window.innerWidth,
      height: window.innerHeight,
    });
    const el = findTargetElement(currentStep);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    });
  }, [mode, currentStep]);

  useEffect(() => {
    if (mode !== "active") return;

    const el = findTargetElement(currentStep);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }

    const rafId = window.requestAnimationFrame(measureTarget);
    const settleTimer = window.setTimeout(measureTarget, 220);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("orientationchange", measureTarget);
    window.addEventListener("scroll", measureTarget, true);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measureTarget);
      resizeObserver.observe(document.body);
      if (el) resizeObserver.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("orientationchange", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
      resizeObserver?.disconnect();
    };
  }, [mode, currentStep, measureTarget, reduceMotion]);

  // Keyboard navigation & Escape dismissal
  useEffect(() => {
    if (mode !== "active") return;
    setTimeout(() => primaryActionRef.current?.focus(), 40);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismissTour(TOUR_STATUS.SKIPPED);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (stepIndex < TOUR_STEPS.length - 1) {
          setStepIndex((i) => i + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (stepIndex > 0) {
          setStepIndex((i) => i - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, stepIndex, dismissTour]);

  const layout = useMemo(
    () =>
      computeTourLayout({
        targetRect,
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
      }),
    [targetRect, viewport.width, viewport.height]
  );

  if (booting || mode === "idle") return null;

  const transition = reduceMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] };

  return (
    <AnimatePresence>
      {mode === "invite" && (
        <motion.div
          key="tour-invite"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={transition}
          role="dialog"
          aria-label="Portfolio Tour Invitation"
          className="fixed left-1/2 top-1/2 z-[9990] -translate-x-1/2 -translate-y-1/2 px-6 py-5 text-center select-none pointer-events-auto max-w-[92vw]"
          style={{
            background: "rgba(0, 0, 0, 0.48)",
            borderRadius: "20px",
          }}
        >
          <p className="guided-tour-handwriting text-[30px] sm:text-[36px] leading-tight">
            First time here?
          </p>
          <p className="guided-tour-handwriting text-[22px] sm:text-[26px] leading-snug text-white/90 mt-1">
            Take a quick tour of my portfolio.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startTour}
              className="guided-tour-pill px-4 py-1.5 text-xs sm:text-sm font-medium cursor-pointer"
            >
              Start Tour
            </button>
            <button
              type="button"
              onClick={() => dismissTour(TOUR_STATUS.SKIPPED)}
              className="guided-tour-pill px-4 py-1.5 text-xs sm:text-sm font-medium text-white/85 cursor-pointer"
            >
              Explore on my own
            </button>
          </div>
        </motion.div>
      )}

      {mode === "active" && (
        <motion.div
          key="tour-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          role="dialog"
          aria-modal="true"
          aria-label={`Guided Tour: ${currentStep.title}`}
          className="fixed inset-0 z-[9990] select-none"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.54)" }}
        >
          {/* Screen-reader live announcement */}
          <div className="sr-only" aria-live="polite">
            {`Step ${currentStep.progress}: ${currentStep.title}. ${currentStep.instruction}`}
          </div>

          {/* Target Highlight Ring */}
          {targetRect && (
            <div
              aria-hidden="true"
              className="guided-tour-target-ring pointer-events-none fixed rounded-[16px]"
              style={{
                left: Math.round(targetRect.left - 6),
                top: Math.round(targetRect.top - 6),
                width: Math.round(targetRect.width + 12),
                height: Math.round(targetRect.height + 12),
              }}
            />
          )}

          {/* Curved Hand-drawn White SVG Arrow */}
          {layout.arrow && (
            <svg
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 h-full w-full"
              viewBox={`0 0 ${viewport.width} ${viewport.height}`}
              fill="none"
            >
              <path
                d={layout.arrow.curvePath}
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={layout.arrow.headPath}
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}

          {/* Handwritten Instruction & Minimal Pill Controls */}
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
            className="fixed flex flex-col gap-3"
            style={layout.blockStyle}
          >
            {/* Progress indicator */}
            <div className="flex items-center gap-2.5 text-white/85">
              <span className="text-xs font-medium tracking-wider">{currentStep.progress}</span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {TOUR_STEPS.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                      idx === stepIndex ? "bg-white opacity-100" : "bg-white/40 opacity-60"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Handwritten Instruction */}
            <p className="guided-tour-handwriting text-[25px] sm:text-[31px] leading-[1.15]">
              {currentStep.instruction}
            </p>

            {/* Navigation Pill Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  className="guided-tour-pill px-3.5 py-1 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Back
                </button>
              )}

              {stepIndex < TOUR_STEPS.length - 1 ? (
                <button
                  ref={primaryActionRef}
                  type="button"
                  onClick={() => setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                  className="guided-tour-pill px-4 py-1 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Next
                </button>
              ) : (
                <button
                  ref={primaryActionRef}
                  type="button"
                  onClick={() => dismissTour(TOUR_STATUS.COMPLETED)}
                  className="guided-tour-pill px-4 py-1 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Finish
                </button>
              )}

              <button
                type="button"
                onClick={() => dismissTour(TOUR_STATUS.SKIPPED)}
                className="guided-tour-pill px-3.5 py-1 text-xs sm:text-sm font-medium text-white/80 cursor-pointer"
              >
                Skip
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
