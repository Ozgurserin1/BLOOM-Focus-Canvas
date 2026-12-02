
import * as ImageManipulator from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import jpeg from 'jpeg-js';

// BLOOM - Offline Photo Tracer V3
// Detailed neon line-art from local photos.
// React Native / Expo compatible.
// No Python server or remote processing.

const IMAGE_SIZE = 320;
const CANVAS_SIZE = 300;
const PADDING = 12;

const MAX_PATHS = 650;
const MAX_POINTS = 42000;
const MAX_POINTS_PER_PATH = 950;
const MIN_PATH_LENGTH = 3.5;

const PALETTE = [
  '#71F5E6',
  '#76C8FF',
  '#B49AFF',
  '#FF89CD',
  '#FFE39A',
];

const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
];

const OPPOSITE = [1, 0, 3, 2, 5, 4, 7, 6];

const clamp = (value, minimum, maximum) =>
  Math.max(minimum, Math.min(maximum, value));

function grayscale(image) {
  const { width, height, data } = image;
  const pixels = new Float32Array(width * height);

  for (let i = 0; i < pixels.length; i++) {
    const k = i * 4;

    pixels[i] =
      data[k] * 0.299 +
      data[k + 1] * 0.587 +
      data[k + 2] * 0.114;
  }

  return pixels;
}

function improveContrast(pixels) {
  const histogram = new Uint32Array(256);

  for (let i = 0; i < pixels.length; i++) {
    histogram[clamp(Math.round(pixels[i]), 0, 255)]++;
  }

  const lowTarget = pixels.length * 0.015;
  const highTarget = pixels.length * 0.985;

  let cumulative = 0;
  let low = 0;
  let high = 255;

  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i];

    if (cumulative >= lowTarget) {
      low = i;
      break;
    }
  }

  cumulative = 0;

  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i];

    if (cumulative >= highTarget) {
      high = i;
      break;
    }
  }

  const range = Math.max(35, high - low);
  const output = new Float32Array(pixels.length);

  for (let i = 0; i < pixels.length; i++) {
    output[i] = clamp(
      ((pixels[i] - low) * 255) / range,
      0,
      255
    );
  }

  return output;
}

function blur(pixels, width, height) {
  const output = new Float32Array(pixels.length);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;

      output[i] =
        (
          pixels[i - width - 1] +
          2 * pixels[i - width] +
          pixels[i - width + 1] +
          2 * pixels[i - 1] +
          4 * pixels[i] +
          2 * pixels[i + 1] +
          pixels[i + width - 1] +
          2 * pixels[i + width] +
          pixels[i + width + 1]
        ) / 16;
    }
  }

  return output;
}

function sobel(pixels, width, height) {
  const magnitude = new Float32Array(pixels.length);
  const direction = new Uint8Array(pixels.length);

  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const i = y * width + x;

      const gx =
        -pixels[i - width - 1] +
        pixels[i - width + 1] -
        2 * pixels[i - 1] +
        2 * pixels[i + 1] -
        pixels[i + width - 1] +
        pixels[i + width + 1];

      const gy =
        -pixels[i - width - 1] -
        2 * pixels[i - width] -
        pixels[i - width + 1] +
        pixels[i + width - 1] +
        2 * pixels[i + width] +
        pixels[i + width + 1];

      magnitude[i] = Math.hypot(gx, gy);

      let angle =
        (Math.atan2(gy, gx) * 180) / Math.PI;

      if (angle < 0) angle += 180;

      if (angle < 22.5 || angle >= 157.5) {
        direction[i] = 0;
      } else if (angle < 67.5) {
        direction[i] = 1;
      } else if (angle < 112.5) {
        direction[i] = 2;
      } else {
        direction[i] = 3;
      }
    }
  }

  return { magnitude, direction };
}

function suppressNonMaximum(gradient, width, height) {
  const { magnitude, direction } = gradient;

  const output = new Float32Array(magnitude.length);

  const offsets = [
    [1, -1],
    [width + 1, -width - 1],
    [width, -width],
    [width - 1, -width + 1],
  ];

  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const i = y * width + x;
      const value = magnitude[i];

      if (value < 10) continue;

      const [a, b] = offsets[direction[i]];

      if (
        value >= magnitude[i + a] &&
        value >= magnitude[i + b]
      ) {
        output[i] = value;
      }
    }
  }

  return output;
}

function calculateThresholds(strength) {
  const histogram = new Uint32Array(512);
  let count = 0;

  for (let i = 0; i < strength.length; i++) {
    const value = strength[i];

    if (value > 12) {
      histogram[Math.min(511, Math.floor(value))]++;
      count++;
    }
  }

  if (!count) {
    return { high: 90, low: 28 };
  }

  const target = count * 0.58;
  let cumulative = 0;
  let high = 90;

  for (let i = 0; i < histogram.length; i++) {
    cumulative += histogram[i];

    if (cumulative >= target) {
      high = i;
      break;
    }
  }

  high = clamp(high, 38, 150);

  return {
    high,
    low: Math.max(13, high * 0.31),
  };
}

function hysteresis(strength, width, height) {
  const { high, low } = calculateThresholds(strength);
  const mask = new Uint8Array(strength.length);
  const queue = new Int32Array(strength.length);

  let start = 0;
  let end = 0;

  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const i = y * width + x;

      if (strength[i] >= high) {
        mask[i] = 1;
        queue[end++] = i;
      }
    }
  }

  while (start < end) {
    const point = queue[start++];
    const x = point % width;
    const y = Math.floor(point / width);

    for (const [dx, dy] of DIRECTIONS) {
      const nx = x + dx;
      const ny = y + dy;

      if (
        nx < 2 ||
        ny < 2 ||
        nx >= width - 2 ||
        ny >= height - 2
      ) {
        continue;
      }

      const next = ny * width + nx;

      if (!mask[next] && strength[next] >= low) {
        mask[next] = 1;
        queue[end++] = next;
      }
    }
  }

  return mask;
}

function joinSmallGaps(mask, strength, width, height) {
  const result = new Uint8Array(mask);

  for (let y = 3; y < height - 3; y++) {
    for (let x = 3; x < width - 3; x++) {
      const i = y * width + x;

      if (mask[i] || strength[i] < 8) continue;

      const horizontal =
        mask[i - 1] && mask[i + 1];

      const vertical =
        mask[i - width] && mask[i + width];

      const diagonalA =
        mask[i - width - 1] &&
        mask[i + width + 1];

      const diagonalB =
        mask[i - width + 1] &&
        mask[i + width - 1];

      if (
        horizontal ||
        vertical ||
        diagonalA ||
        diagonalB
      ) {
        result[i] = 1;
      }
    }
  }

  return result;
}

function getNeighbours(index, mask, width, height) {
  const x = index % width;
  const y = Math.floor(index / width);
  const neighbours = [];

  for (let d = 0; d < DIRECTIONS.length; d++) {
    const [dx, dy] = DIRECTIONS[d];

    const nx = x + dx;
    const ny = y + dy;

    if (
      nx < 2 ||
      ny < 2 ||
      nx >= width - 2 ||
      ny >= height - 2
    ) {
      continue;
    }

    const next = ny * width + nx;

    if (!mask[next]) continue;

    if (dx !== 0 && dy !== 0) {
      if (
        mask[y * width + nx] &&
        mask[ny * width + x]
      ) {
        continue;
      }
    }

    neighbours.push({
      index: next,
      direction: d,
    });
  }

  return neighbours;
}

function cleanTinyRegions(mask, width, height) {
  const visited = new Uint8Array(mask.length);
  const queue = new Int32Array(mask.length);

  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || visited[i]) continue;

    let head = 0;
    let tail = 1;

    queue[0] = i;
    visited[i] = 1;

    while (head < tail) {
      const current = queue[head++];

      for (const neighbour of getNeighbours(
        current,
        mask,
        width,
        height
      )) {
        const next = neighbour.index;

        if (!visited[next]) {
          visited[next] = 1;
          queue[tail++] = next;
        }
      }
    }

    if (tail < 5) {
      for (let j = 0; j < tail; j++) {
        mask[queue[j]] = 0;
      }
    }
  }

  return mask;
}

function tracePaths(mask, strength, width, height) {
  const used = new Uint8Array(mask.length);
  const degree = new Uint8Array(mask.length);
  const paths = [];

  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) {
      degree[i] = getNeighbours(
        i,
        mask,
        width,
        height
      ).length;
    }
  }

  const isUsed = (index, direction) =>
    (used[index] & (1 << direction)) !== 0;

  function markUsed(a, b, direction) {
    used[a] |= 1 << direction;
    used[b] |= 1 << OPPOSITE[direction];
  }

  function follow(start, initialDirection) {
    const points = [start];

    let current = start;
    let direction = initialDirection;
    let length = 0;

    for (
      let step = 0;
      step < MAX_POINTS_PER_PATH;
      step++
    ) {
      const x = current % width;
      const y = Math.floor(current / width);
      const [dx, dy] = DIRECTIONS[direction];

      const nx = x + dx;
      const ny = y + dy;

      if (
        nx < 2 ||
        ny < 2 ||
        nx >= width - 2 ||
        ny >= height - 2
      ) {
        break;
      }

      const next = ny * width + nx;

      if (
        !mask[next] ||
        isUsed(current, direction)
      ) {
        break;
      }

      markUsed(current, next, direction);

      points.push(next);
      length += Math.hypot(dx, dy);

      if (next === start) break;

      const options = getNeighbours(
        next,
        mask,
        width,
        height
      ).filter(
        item => !isUsed(next, item.direction)
      );

      if (!options.length) break;

      options.sort((a, b) => {
        const va = DIRECTIONS[a.direction];
        const vb = DIRECTIONS[b.direction];

        const straightA =
          (va[0] * dx + va[1] * dy) /
          Math.hypot(...va);

        const straightB =
          (vb[0] * dx + vb[1] * dy) /
          Math.hypot(...vb);

        const scoreA =
          straightA * 80 +
          Math.min(strength[a.index], 500) * 0.08;

        const scoreB =
          straightB * 80 +
          Math.min(strength[b.index], 500) * 0.08;

        return scoreB - scoreA;
      });

      current = next;
      direction = options[0].direction;
    }

    return { points, length };
  }

  let totalPoints = 0;

  // Start with endpoints before tracing closed shapes.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;

      if (pass === 0 && degree[i] !== 1) {
        continue;
      }

      const neighbours = getNeighbours(
        i,
        mask,
        width,
        height
      );

      for (const neighbour of neighbours) {
        if (isUsed(i, neighbour.direction)) {
          continue;
        }

        const path = follow(
          i,
          neighbour.direction
        );

        totalPoints += path.points.length;

        if (
          path.points.length >= 4 &&
          path.length >= MIN_PATH_LENGTH
        ) {
          paths.push(path);
        }

        if (
          paths.length >= MAX_PATHS * 2 ||
          totalPoints >= MAX_POINTS
        ) {
          return paths;
        }
      }
    }
  }

  return paths;
}

function simplifyPath(points, width) {
  if (points.length <= 3) return points;

  const output = [points[0]];

  for (let i = 1; i < points.length - 1; i++) {
    const previous = output[output.length - 1];
    const current = points[i];
    const next = points[i + 1];

    const ax = (current % width) -
      (previous % width);

    const ay = Math.floor(current / width) -
      Math.floor(previous / width);

    const bx = (next % width) -
      (current % width);

    const by = Math.floor(next / width) -
      Math.floor(current / width);

    const cross = ax * by - ay * bx;

    if (Math.abs(cross) > 0.25 || i % 4 === 0) {
      output.push(current);
    }
  }

  output.push(points[points.length - 1]);

  return output;
}

function createArtwork(paths, width, height) {
  const scaleX =
    (CANVAS_SIZE - PADDING * 2) / width;

  const scaleY =
    (CANVAS_SIZE - PADDING * 2) / height;

  // Prioritise recognisable, longer contours.
  const ordered = [...paths]
    .sort((a, b) => b.length - a.length)
    .slice(0, MAX_PATHS);

  const artworkPaths = ordered.map((path, index) => {
    const points = simplifyPath(
      path.points,
      width
    );

    const commands = points.map((point, i) => {
      const x = point % width;
      const y = Math.floor(point / width);

      const px = PADDING + x * scaleX;
      const py = PADDING + y * scaleY;

      return (
        `${i === 0 ? 'M' : 'L'} ` +
        `${px.toFixed(2)} ${py.toFixed(2)}`
      );
    });

    return {
      d: commands.join(' '),
      color: PALETTE[index % PALETTE.length],
      strokeWidth: path.length > 25 ? 0.85 : 0.65,
    };
  });

  return {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    paths: artworkPaths,
  };
}

export async function tracePhotoOffline(uri) {
  if (!uri) {
    throw new Error('Please select a photo.');
  }

  const prepared =
    await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: IMAGE_SIZE } }],
      {
        compress: 0.94,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

  const file = new File(prepared.uri);

  const bytes = new Uint8Array(
    await file.arrayBuffer()
  );

  const image = jpeg.decode(bytes, {
    useTArray: true,
    formatAsRGBA: true,
    maxMemoryUsageInMB: 128,
  });

  if (
    !image ||
    !image.data ||
    !image.width ||
    !image.height
  ) {
    throw new Error('Could not decode the photo.');
  }

  const { width, height } = image;

  const grey = grayscale(image);
  const enhanced = improveContrast(grey);

  const lightlyBlurred = blur(
    enhanced,
    width,
    height
  );

  const smoother = blur(
    lightlyBlurred,
    width,
    height
  );

  const detailGradient = sobel(
    lightlyBlurred,
    width,
    height
  );

  const contourGradient = sobel(
    smoother,
    width,
    height
  );

  const detailEdges = suppressNonMaximum(
    detailGradient,
    width,
    height
  );

  const contourEdges = suppressNonMaximum(
    contourGradient,
    width,
    height
  );

  const combined = new Float32Array(
    width * height
  );

  for (let i = 0; i < combined.length; i++) {
    combined[i] = Math.max(
      detailEdges[i] * 0.85,
      contourEdges[i]
    );
  }

  const detected = hysteresis(
    combined,
    width,
    height
  );

  const joined = joinSmallGaps(
    detected,
    combined,
    width,
    height
  );

  const cleaned = cleanTinyRegions(
    joined,
    width,
    height
  );

  const lines = tracePaths(
    cleaned,
    combined,
    width,
    height
  );

  const artwork = createArtwork(
    lines,
    width,
    height
  );

  if (!artwork.paths.length) {
    throw new Error(
      'No drawing lines found. Try a clearer photo.'
    );
  }

  return artwork;
}

export default tracePhotoOffline;
