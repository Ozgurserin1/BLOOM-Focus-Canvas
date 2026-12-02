
import React, { useMemo } from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

// BLOOM - Neon Photo Drawing
// Functional component and React Hooks only.
//
// Receives vector paths from the Python OpenCV server.
// Progress is controlled by the existing BLOOM timer.
//
// progress = 0: no drawing
// progress = 1: completed artwork

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

const CANVAS_SIZE = 300;

function readPoints(pathData) {
  if (typeof pathData !== 'string') {
    return [];
  }

  // The Python server returns SVG paths containing
  // M and L commands with numeric coordinates.
  const numbers = pathData.match(
    /-?\d+(?:\.\d+)?/g
  );

  if (!numbers || numbers.length < 4) {
    return [];
  }

  const points = [];

  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push({
      x: Number(numbers[i]),
      y: Number(numbers[i + 1]),
    });
  }

  return points;
}

function calculateLength(points) {
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;

    length += Math.sqrt(dx * dx + dy * dy);
  }

  return length;
}

function findPointAlongPath(points, fraction) {
  if (!points.length) {
    return null;
  }

  if (points.length === 1) {
    return points[0];
  }

  const totalLength = calculateLength(points);
  let remainingDistance =
    totalLength * clamp(fraction, 0, 1);

  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1];
    const end = points[i];

    const dx = end.x - start.x;
    const dy = end.y - start.y;

    const segmentLength = Math.sqrt(
      dx * dx + dy * dy
    );

    if (
      remainingDistance <= segmentLength &&
      segmentLength > 0
    ) {
      const t = remainingDistance / segmentLength;

      return {
        x: start.x + dx * t,
        y: start.y + dy * t,
      };
    }

    remainingDistance -= segmentLength;
  }

  return points[points.length - 1];
}

export default function NeonPhotoArt({
  artwork = null,
  progress = 0,
}) {
  const p = clamp(progress, 0, 1);

  // Prepare the paths only when the artwork changes.
  const prepared = useMemo(() => {
    if (
      !artwork ||
      !Array.isArray(artwork.paths)
    ) {
      return {
        paths: [],
        totalLength: 0,
      };
    }

    let cumulativeLength = 0;

    const paths = artwork.paths
      .map((item, index) => {
        if (!item || typeof item.d !== 'string') {
          return null;
        }

        const points = readPoints(item.d);
        const length = calculateLength(points);

        if (!Number.isFinite(length) || length < 1) {
          return null;
        }

        const preparedPath = {
          key: index,
          d: item.d,
          color: item.color || '#77E8FF',
          strokeWidth: item.strokeWidth || 0.75,
          points,
          length,
          start: cumulativeLength,
          end: cumulativeLength + length,
        };

        cumulativeLength += length;

        return preparedPath;
      })
      .filter(Boolean);

    return {
      paths,
      totalLength: cumulativeLength,
    };
  }, [artwork]);

  const totalLength = prepared.totalLength;
  const currentDistance = totalLength * p;

  // Find the active drawing path.
  let activePath = null;
  let activeFraction = 0;

  if (p > 0 && p < 1) {
    for (const item of prepared.paths) {
      if (
        currentDistance >= item.start &&
        currentDistance < item.end
      ) {
        activePath = item;
        activeFraction =
          (currentDistance - item.start) /
          item.length;
        break;
      }
    }
  }

  // Display a small white point at the active pen tip.
  const penPosition = activePath
    ? findPointAlongPath(
        activePath.points,
        activeFraction
      )
    : null;

  const canvasWidth =
    Number(artwork?.width) || CANVAS_SIZE;

  const canvasHeight =
    Number(artwork?.height) || CANVAS_SIZE;

  return (
    <Svg
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
    >
      {prepared.paths.map((item) => {
        // Paths that have not started are hidden.
        if (p <= 0 || currentDistance <= item.start) {
          return null;
        }

        const complete =
          p >= 1 || currentDistance >= item.end;

        const fraction = complete
          ? 1
          : clamp(
              (currentDistance - item.start) /
                item.length,
              0,
              1
            );

        return (
          <Path
            key={item.key}
            d={item.d}
            fill="none"
            stroke={item.color}
            strokeWidth={item.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={
              complete
                ? undefined
                : [item.length, item.length]
            }
            strokeDashoffset={
              complete
                ? 0
                : item.length * (1 - fraction)
            }
          />
        );
      })}

      {penPosition && (
        <>
          <Circle
            cx={penPosition.x}
            cy={penPosition.y}
            r={3.5}
            fill="#FFFFFF"
            opacity={0.12}
          />

          <Circle
            cx={penPosition.x}
            cy={penPosition.y}
            r={1.3}
            fill="#FFFFFF"
            opacity={0.95}
          />
        </>
      )}
    </Svg>
  );
}
