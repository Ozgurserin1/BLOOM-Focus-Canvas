
import React, { useMemo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

// BLOOM - Generative Neon Thread Art
// Functional components and React Hooks only.

const SIZE = 300;
const CENTER = SIZE / 2;
const TOTAL_THREADS = 140;
const POINTS_PER_THREAD = 120;
const TWO_PI = Math.PI * 2;

const PALETTES = {
  rainbow: [
    '#36F5E5',
    '#55B7FF',
    '#A47CFF',
    '#E66AFF',
    '#FF80BD',
    '#FFD477',
  ],
  blue: [
    '#45F5FF',
    '#35CCFF',
    '#509BFF',
    '#7C76FF',
  ],
  pink: [
    '#FF78CD',
    '#F568AE',
    '#B975FF',
    '#FFBE88',
  ],
  teal: [
    '#36E8D5',
    '#18B9B8',
    '#64FFCC',
    '#8ADFFF',
  ],
  gold: [
    '#FFE5A0',
    '#FFC86B',
    '#FF9B62',
    '#EFCB83',
  ],
};

const PATTERNS = [
  'spiral',
  'flower',
  'star',
  'orbit',
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPoint(pattern, t, threadIndex) {
  const layer = threadIndex / (TOTAL_THREADS - 1);
  const phase = threadIndex * 0.068;

  let x = 0;
  let y = 0;

  if (pattern === 'spiral') {
    const radius =
      18 +
      103 * (t / TWO_PI) +
      10 * Math.sin(5 * t + phase);

    const angle =
      t * 3.6 +
      phase +
      0.32 * Math.sin(3 * t);

    x = radius * Math.cos(angle);
    y = radius * Math.sin(angle);
  } else if (pattern === 'flower') {
    const radius =
      74 +
      35 * Math.cos(7 * t + phase) +
      9 * Math.cos(13 * t - phase);

    const angle = t + layer * 0.65;

    x = radius * Math.cos(angle);
    y = radius * Math.sin(angle);
  } else if (pattern === 'star') {
    const radius =
      79 +
      35 * Math.cos(5 * t + phase) +
      8 * Math.cos(10 * t);

    const angle = t + layer * 0.55;

    x = radius * Math.cos(angle);
    y = radius * Math.sin(angle);
  } else {
    const angle = phase * 0.8;

    x =
      102 *
      Math.sin(3 * t + angle) *
      (0.8 + 0.2 * Math.cos(t));

    y =
      102 *
      Math.sin(4 * t + phase) *
      (0.8 + 0.2 * Math.sin(t));
  }

  return {
    x: CENTER + x,
    y: CENTER + y,
  };
}

function pointCommand(point, first = false) {
  return (
    `${first ? 'M' : 'L'} ` +
    `${point.x.toFixed(3)} ` +
    `${point.y.toFixed(3)}`
  );
}

function createThread(pattern, threadIndex) {
  const points = [];

  for (let i = 0; i <= POINTS_PER_THREAD; i++) {
    const t = (i / POINTS_PER_THREAD) * TWO_PI;

    points.push(
      getPoint(pattern, t, threadIndex)
    );
  }

  const fullPath = points
    .map((point, index) =>
      pointCommand(point, index === 0)
    )
    .join(' ');

  return {
    points,
    fullPath,
  };
}

const PATTERN_CACHE = {};

function getPatternThreads(pattern) {
  if (!PATTERN_CACHE[pattern]) {
    PATTERN_CACHE[pattern] = Array.from(
      { length: TOTAL_THREADS },
      (_, index) => createThread(pattern, index)
    );
  }

  return PATTERN_CACHE[pattern];
}

// The visible line and its white tip are
// calculated from exactly the same points.
function getPartialThread(thread, fraction) {
  const safeFraction = clamp(fraction, 0, 1);
  const points = thread.points;

  if (safeFraction >= 1) {
    return {
      path: thread.fullPath,
      tip: points[points.length - 1],
    };
  }

  const position =
    safeFraction * (points.length - 1);

  const index = Math.floor(position);
  const nextIndex = Math.min(
    index + 1,
    points.length - 1
  );

  const amount = position - index;

  const start = points[index];
  const end = points[nextIndex];

  const tip = {
    x: start.x + (end.x - start.x) * amount,
    y: start.y + (end.y - start.y) * amount,
  };

  const commands = [];

  for (let i = 0; i <= index; i++) {
    commands.push(
      pointCommand(points[i], i === 0)
    );
  }

  // Add the exact same position used by the dot.
  if (amount > 0) {
    commands.push(pointCommand(tip));
  }

  return {
    path: commands.join(' '),
    tip,
  };
}

export default function BloomArt({
  progress = 0,
  pattern = 'spiral',
  palette = 'rainbow',
}) {
  const selectedPattern = PATTERNS.includes(pattern)
    ? pattern
    : 'spiral';

  const colours =
    PALETTES[palette] || PALETTES.rainbow;

  const threads = useMemo(
    () => getPatternThreads(selectedPattern),
    [selectedPattern]
  );

  const safeProgress = clamp(progress, 0, 1);
  const exactThread = safeProgress * TOTAL_THREADS;

  const completedCount =
    safeProgress >= 1
      ? TOTAL_THREADS
      : Math.floor(exactThread);

  const activeIndex = Math.min(
    completedCount,
    TOTAL_THREADS - 1
  );

  const activeFraction =
    safeProgress >= 1
      ? 1
      : exactThread - completedCount;

  const activeThread = threads[activeIndex];

  const activeDrawing =
    safeProgress > 0 && safeProgress < 1
      ? getPartialThread(
          activeThread,
          activeFraction
        )
      : null;

  return (
    <Svg
      width="300"
      height="300"
      viewBox="0 0 300 300"
    >
      {/* Previously completed threads */}
      {threads
        .slice(0, completedCount)
        .map((thread, index) => (
          <Path
            key={`${selectedPattern}-done-${index}`}
            d={thread.fullPath}
            fill="none"
            stroke={
              colours[index % colours.length]
            }
            strokeWidth="0.65"
            strokeOpacity="0.78"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

      {/* Currently drawing thread */}
      {activeDrawing && (
        <Path
          d={activeDrawing.path}
          fill="none"
          stroke={
            colours[
              activeIndex % colours.length
            ]
          }
          strokeWidth="0.85"
          strokeOpacity="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* White dot at the EXACT line endpoint */}
      {activeDrawing && (
        <>
          <Circle
            cx={activeDrawing.tip.x}
            cy={activeDrawing.tip.y}
            r="5"
            fill="#FFFFFF"
            opacity="0.14"
          />

          <Circle
            cx={activeDrawing.tip.x}
            cy={activeDrawing.tip.y}
            r="1.8"
            fill="#FFFFFF"
          />
        </>
      )}
    </Svg>
  );
}
