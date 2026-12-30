export const TOUR_STORAGE_KEY = "mathan-os-guided-tour-v1";

export const TOUR_STATUS = {
  NOT_STARTED: "not_started",
  COMPLETED: "completed",
  SKIPPED: "skipped",
};

export const TOUR_STEPS = [
  {
    id: "my-journey",
    target: "my-journey",
    fallbackTarget: "story",
    title: "My Journey",
    instruction: "Discover who I am and how my journey began.",
    progress: "1/3",
  },
  {
    id: "projects",
    target: "projects",
    title: "Projects",
    instruction: "Explore the ideas I've turned into real-world applications.",
    progress: "2/3",
  },
  {
    id: "resume",
    target: "resume",
    title: "Resume",
    instruction: "View or download my latest resume.",
    progress: "3/3",
  },
];

export function getTourStatus() {
  if (typeof window === "undefined") return TOUR_STATUS.NOT_STARTED;
  try {
    const raw = window.localStorage.getItem(TOUR_STORAGE_KEY);
    if (raw === TOUR_STATUS.COMPLETED || raw === TOUR_STATUS.SKIPPED) {
      return raw;
    }
    return TOUR_STATUS.NOT_STARTED;
  } catch {
    return TOUR_STATUS.NOT_STARTED;
  }
}

export function saveTourStatus(status) {
  if (typeof window === "undefined") return false;
  if (
    status !== TOUR_STATUS.COMPLETED &&
    status !== TOUR_STATUS.SKIPPED &&
    status !== TOUR_STATUS.NOT_STARTED
  ) {
    return false;
  }
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, status);
    return true;
  } catch {
    return false;
  }
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes annotation block position and smooth hand-drawn SVG curved arrow
 * pointing from the annotation toward the target's bounding rect.
 */
export function computeTourLayout({ targetRect, viewportWidth, viewportHeight }) {
  const vw = Math.max(320, viewportWidth || 1024);
  const vh = Math.max(480, viewportHeight || 768);
  const isMobile = vw < 640;
  const blockWidth = isMobile ? Math.min(280, vw - 32) : 330;
  const blockHeight = isMobile ? 140 : 150;

  if (!targetRect) {
    return {
      blockStyle: {
        left: Math.round((vw - blockWidth) / 2),
        top: Math.round((vh - blockHeight) / 2),
        width: blockWidth,
      },
      arrow: null,
    };
  }

  const targetCenterX = targetRect.left + targetRect.width / 2;
  const targetCenterY = targetRect.top + targetRect.height / 2;
  const isBottomTarget = targetCenterY >= vh * 0.55;

  let blockLeft;
  let blockTop;
  let startX;
  let startY;
  let controlX;
  let controlY;
  let endX;
  let endY;

  if (isBottomTarget) {
    // Dock icons (Resume, Finder): place instruction above the Dock
    blockLeft = clamp(
      Math.round(targetCenterX - blockWidth / 2),
      16,
      vw - blockWidth - 16
    );
    blockTop = clamp(
      Math.round(targetRect.top - blockHeight - (isMobile ? 54 : 68)),
      52,
      Math.max(52, vh - blockHeight - 130)
    );

    endX = clamp(Math.round(targetCenterX), 20, vw - 20);
    endY = Math.round(targetRect.top - 12);

    startX = clamp(
      Math.round(blockLeft + blockWidth * 0.45),
      24,
      vw - 24
    );
    startY = Math.round(blockTop + blockHeight - 6);

    const midX = (startX + endX) / 2;
    const curveOffset = startX <= endX ? -34 : 34;
    controlX = Math.round(midX + curveOffset);
    controlY = Math.round((startY + endY) / 2);
  } else {
    // Desktop shortcuts (My Journey, Projects): place instruction to the right
    const rightSpace = vw - targetRect.right;
    if (rightSpace >= blockWidth + 56) {
      blockLeft = Math.round(targetRect.right + (isMobile ? 48 : 84));
      blockTop = clamp(
        Math.round(targetCenterY - blockHeight * 0.35),
        52,
        vh - blockHeight - 110
      );

      endX = Math.round(targetRect.right + 12);
      endY = Math.round(targetCenterY);

      startX = Math.round(blockLeft - 10);
      startY = Math.round(blockTop + 34);

      controlX = Math.round((startX + endX) / 2);
      controlY = Math.round(Math.min(startY, endY) - 24);
    } else {
      // Narrow mobile fallback: place instruction below/right inside viewport
      blockLeft = clamp(Math.round(targetRect.right + 28), 16, vw - blockWidth - 16);
      blockTop = clamp(
        Math.round(targetRect.bottom + 24),
        52,
        vh - blockHeight - 110
      );

      endX = Math.round(targetCenterX);
      endY = Math.round(targetRect.bottom + 12);

      startX = Math.round(blockLeft + 24);
      startY = Math.round(blockTop - 6);

      controlX = Math.round(endX - 18);
      controlY = Math.round((startY + endY) / 2 + 12);
    }
  }

  // Compute arrowhead wings aligned with the quadratic Bezier end tangent (control -> end)
  const angle = Math.atan2(endY - controlY, endX - controlX);
  const headLen = 11;
  const wingAngle = Math.PI / 6;
  const wing1X = Math.round(endX - headLen * Math.cos(angle - wingAngle));
  const wing1Y = Math.round(endY - headLen * Math.sin(angle - wingAngle));
  const wing2X = Math.round(endX - headLen * Math.cos(angle + wingAngle));
  const wing2Y = Math.round(endY - headLen * Math.sin(angle + wingAngle));

  return {
    blockStyle: {
      left: blockLeft,
      top: blockTop,
      width: blockWidth,
    },
    arrow: {
      curvePath: `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`,
      headPath: `M ${wing1X} ${wing1Y} L ${endX} ${endY} L ${wing2X} ${wing2Y}`,
    },
  };
}
