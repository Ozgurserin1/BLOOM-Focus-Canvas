
import React, { useEffect, useRef, useState } from 'react';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  ClipPath,
  G,
  Path,
  Rect,
  Ellipse,
  Circle,
  Line,
} from 'react-native-svg';

// BLOOM - Animated Neon Hourglass
// Functional component and React Hooks only.
// The focus timer controls sand levels.
// A separate animation controls the speed of falling grains.

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

const PARTICLES = Array.from({ length: 100 }, (_, i) => ({
  x: 82 + ((i * 73 + 17) % 136),
  y: 65 + ((i * 41 + 13) % 190),
  radius: 0.4 + (i % 4) * 0.22,
  opacity: 0.25 + (i % 5) * 0.12,
}));

const DROPS = Array.from({ length: 28 }, (_, i) => i);

export default function HourglassArt({
  progress = 0,
  palette = 'rainbow',
  isRunning = false,
}) {
  const p = clamp(progress, 0, 1);

  // This value is independent of the 15/25/45-minute timer.
  // It makes the sand visibly fall at a natural speed.
  const [flowSeconds, setFlowSeconds] = useState(0);
  const previousFrameRef = useRef(null);

  useEffect(() => {
    if (!isRunning) {
      previousFrameRef.current = null;
      return;
    }

    let frameId;
    let lastRender = 0;

    const animate = (timestamp) => {
      if (previousFrameRef.current === null) {
        previousFrameRef.current = timestamp;
      }

      const delta = Math.min(
        0.1,
        Math.max(0, (timestamp - previousFrameRef.current) / 1000)
      );

      previousFrameRef.current = timestamp;

      if (timestamp - lastRender >= 33) {
        setFlowSeconds((previous) => previous + delta);
        lastRender = timestamp;
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      previousFrameRef.current = null;
    };
  }, [isRunning]);

  const paletteAccents = {
    rainbow: ['#FF35E5', '#833FFF', '#1DD9FF'],
    blue: ['#497FFF', '#624CFF', '#32E9FF'],
    pink: ['#FF63D6', '#C040FF', '#FF9BEB'],
    teal: ['#34F0D8', '#6E62FF', '#28E8FF'],
    gold: ['#FFB35A', '#E15EFF', '#6BE4FF'],
  };

  const [pink, purple, blue] =
    paletteAccents[palette] || paletteAccents.rainbow;

  // Upper sand decreases gradually.
  const upperLevel = 62 + p * 88;

  // Lower sand increases gradually.
  const lowerLevel = 257 - p * 93;

  const showUpperSand = p < 1;
  const showLowerSand = p > 0;
  const showStream = (isRunning || p > 0) && p < 1;

  // The falling distance shortens as lower sand accumulates.
  const streamStart = 157;
  const streamEnd = Math.max(163, lowerLevel - 3);
  const streamLength = streamEnd - streamStart;

  return (
    <Svg width={300} height={300} viewBox="0 0 300 300">
      <Defs>
        <LinearGradient id="glassNeon" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={pink} />
          <Stop offset="0.3" stopColor="#D037FF" />
          <Stop offset="0.55" stopColor={purple} />
          <Stop offset="0.8" stopColor={blue} />
          <Stop offset="1" stopColor={pink} />
        </LinearGradient>

        <LinearGradient id="topSandFill" x1="0" y1="0" x2="0.6" y2="1">
          <Stop offset="0" stopColor="#FFB1F6" />
          <Stop offset="0.3" stopColor="#EB66F8" />
          <Stop offset="0.7" stopColor="#A13AE7" />
          <Stop offset="1" stopColor="#5035BE" />
        </LinearGradient>

        <LinearGradient id="bottomSandFill" x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#FFD1FB" />
          <Stop offset="0.35" stopColor="#D768F9" />
          <Stop offset="0.7" stopColor="#8D40E8" />
          <Stop offset="1" stopColor="#224DDE" />
        </LinearGradient>

        <LinearGradient id="glassInterior" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#4F126C" stopOpacity="0.4" />
          <Stop offset="0.3" stopColor="#101032" stopOpacity="0.2" />
          <Stop offset="0.65" stopColor="#030611" stopOpacity="0.1" />
          <Stop offset="1" stopColor="#254BA2" stopOpacity="0.35" />
        </LinearGradient>

        <RadialGradient id="centreLight" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFB3FB" stopOpacity="0.8" />
          <Stop offset="0.45" stopColor="#A36CFF" stopOpacity="0.35" />
          <Stop offset="1" stopColor="#100827" stopOpacity="0" />
        </RadialGradient>

        <ClipPath id="upperClip">
          <Path
            d="
              M 76 46
              C 76 91 100 119 146 151
              Q 150 154 154 151
              C 200 119 224 91 224 46
              Z
            "
          />
        </ClipPath>

        <ClipPath id="lowerClip">
          <Path
            d="
              M 147 156
              Q 150 153 153 156
              C 205 194 224 224 224 256
              Q 150 277 76 256
              C 76 224 95 194 147 156
              Z
            "
          />
        </ClipPath>
      </Defs>

      {/* Background reflection */}
      <Ellipse
        cx="150"
        cy="274"
        rx="95"
        ry="15"
        fill="#6427B0"
        opacity="0.11"
      />

      {/* Glass bodies */}
      <Path
        d="
          M 76 46
          C 76 91 100 119 146 151
          Q 150 154 154 151
          C 200 119 224 91 224 46
          Z
        "
        fill="url(#glassInterior)"
      />

      <Path
        d="
          M 147 156
          Q 150 153 153 156
          C 205 194 224 224 224 256
          Q 150 277 76 256
          C 76 224 95 194 147 156
          Z
        "
        fill="url(#glassInterior)"
      />

      {/* Upper chamber */}
      <G clipPath="url(#upperClip)">
        {showUpperSand && (
          <>
            <Rect
              x="70"
              y={upperLevel}
              width="160"
              height={Math.max(0, 155 - upperLevel)}
              fill="url(#topSandFill)"
            />

            <Path
              d={`
                M 72 ${upperLevel + 2}
                Q 110 ${upperLevel - 5} 150 ${upperLevel}
                Q 190 ${upperLevel + 4} 228 ${upperLevel - 3}
              `}
              fill="none"
              stroke="#FFC7F8"
              strokeWidth="1.7"
              opacity="0.9"
            />

            {PARTICLES.map((dot, index) =>
              dot.y >= upperLevel && dot.y <= 153 ? (
                <Circle
                  key={`upper-${index}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.radius}
                  fill={index % 2 ? '#FFC9FC' : '#F68FFF'}
                  opacity={dot.opacity}
                />
              ) : null
            )}
          </>
        )}
      </G>

      {/* Lower chamber */}
      <G clipPath="url(#lowerClip)">
        {showLowerSand && (
          <>
            <Rect
              x="70"
              y={lowerLevel}
              width="160"
              height={270 - lowerLevel}
              fill="url(#bottomSandFill)"
            />

            {/* A central pile where the falling sand lands */}
            <Path
              d={`
                M 75 ${lowerLevel + 18}
                Q 113 ${lowerLevel + 5}
                  150 ${lowerLevel - 7}
                Q 187 ${lowerLevel + 5}
                  225 ${lowerLevel + 18}
                L 225 270
                L 75 270
                Z
              `}
              fill="url(#bottomSandFill)"
            />

            {PARTICLES.map((dot, index) =>
              dot.y >= lowerLevel - 7 ? (
                <Circle
                  key={`lower-${index}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.radius}
                  fill={index % 2 ? '#FFD9FD' : '#CB7CFF'}
                  opacity={dot.opacity}
                />
              ) : null
            )}
          </>
        )}
      </G>

      {/* Bright, moving sand stream */}
      {showStream && (
        <G>
          {/* Outer glow */}
          <Line
            x1="150"
            y1={streamStart}
            x2="150"
            y2={streamEnd}
            stroke="#AD4BFF"
            strokeWidth="6"
            opacity="0.17"
          />

          {/* Main glowing stream */}
          <Line
            x1="150"
            y1={streamStart}
            x2="150"
            y2={streamEnd}
            stroke="#FF90F1"
            strokeWidth="2"
            opacity="0.55"
          />

          {/* Fine illuminated centre */}
          <Line
            x1="150"
            y1={streamStart}
            x2="150"
            y2={streamEnd}
            stroke="#FFE5FE"
            strokeWidth="0.8"
            opacity="0.9"
          />

          {/* Animated sand grains */}
          {DROPS.map((index) => {
            const distance =
              (flowSeconds * 100 + index * 11.7) %
              Math.max(streamLength, 1);

            const cy = streamStart + distance;

            const cx =
              150 +
              Math.sin(flowSeconds * 7 + index * 2.1) *
                (index % 3 === 0 ? 2.2 : 0.9);

            return (
              <G key={`falling-${index}`}>
                <Line
                  x1={cx}
                  y1={cy - 3.5}
                  x2={cx}
                  y2={cy + 1.5}
                  stroke={
                    index % 3 === 0 ? '#FF9CED' : '#E5AFFF'
                  }
                  strokeWidth={index % 4 === 0 ? 1.5 : 0.8}
                  opacity={0.35 + (index % 4) * 0.13}
                />

                <Circle
                  cx={cx}
                  cy={cy}
                  r={0.8 + (index % 3) * 0.35}
                  fill={
                    index % 3 === 0 ? '#FFFFFF' : '#FFC0FF'
                  }
                  opacity="0.95"
                />
              </G>
            );
          })}

          {/* Sparkle at the landing point */}
          <Circle
            cx="150"
            cy={streamEnd}
            r={2.5 + Math.sin(flowSeconds * 12) * 0.6}
            fill="#FFD5FC"
            opacity="0.8"
          />
        </G>
      )}

      {/* Light around the narrow glass neck */}
      <Ellipse
        cx="150"
        cy="154"
        rx="23"
        ry="25"
        fill="url(#centreLight)"
        opacity="0.35"
      />

      {/* Broad outer neon glow */}
      <Path
        d="
          M 73 45
          C 73 90 97 122 146 152
          Q 150 155 154 152
          C 203 122 227 90 227 45

          M 146 155
          C 96 190 73 224 73 258

          M 154 155
          C 204 190 227 224 227 258
        "
        fill="none"
        stroke="url(#glassNeon)"
        strokeWidth="8"
        opacity="0.15"
      />

      {/* Crisp neon glass edges */}
      <Path
        d="
          M 73 45
          C 73 90 97 122 146 152
          Q 150 155 154 152
          C 203 122 227 90 227 45

          M 146 155
          C 96 190 73 224 73 258

          M 154 155
          C 204 190 227 224 227 258
        "
        fill="none"
        stroke="url(#glassNeon)"
        strokeWidth="2.3"
      />

      {/* Glass reflections */}
      <Path
        d="
          M 80 49
          C 81 96 108 126 148 151

          M 220 49
          C 219 96 192 126 152 151

          M 148 160
          C 106 192 81 224 80 252

          M 152 160
          C 194 192 219 224 220 252
        "
        fill="none"
        stroke="#D8D6FF"
        strokeWidth="0.9"
        opacity="0.55"
      />

      {/* Bright centre joint */}
      <Path
        d="
          M 132 141 Q 150 169 168 141
          M 132 167 Q 150 139 168 167
        "
        fill="none"
        stroke="url(#glassNeon)"
        strokeWidth="2"
      />

      <Circle
        cx="150"
        cy="154"
        r="3"
        fill="#E6C8FF"
      />

      {/* Top rim */}
      <Ellipse
        cx="150"
        cy="35"
        rx="83"
        ry="13"
        fill="#0A0820"
        stroke={purple}
        strokeWidth="5"
        opacity="0.8"
      />

      <Ellipse
        cx="150"
        cy="34"
        rx="83"
        ry="12"
        fill="none"
        stroke={pink}
        strokeWidth="1.7"
      />

      <Ellipse
        cx="150"
        cy="30"
        rx="80"
        ry="9"
        fill="none"
        stroke={blue}
        strokeWidth="1.3"
      />

      <Path
        d="
          M 67 35
          L 67 45
          Q 150 63 233 45
          L 233 35
        "
        fill="none"
        stroke="url(#glassNeon)"
        strokeWidth="3"
      />

      {/* Bottom rim */}
      <Ellipse
        cx="150"
        cy="263"
        rx="83"
        ry="12"
        fill="#090724"
        stroke={purple}
        strokeWidth="4"
      />

      <Path
        d="
          M 67 263
          L 67 275
          Q 150 293 233 275
          L 233 263
        "
        fill="#090822"
        stroke="url(#glassNeon)"
        strokeWidth="3"
      />

      <Ellipse
        cx="150"
        cy="274"
        rx="83"
        ry="12"
        fill="none"
        stroke={pink}
        strokeWidth="1.7"
      />

      <Ellipse
        cx="150"
        cy="279"
        rx="80"
        ry="9"
        fill="none"
        stroke={blue}
        strokeWidth="1.4"
      />

      <Path
        d="M 80 280 Q 150 296 220 280"
        fill="none"
        stroke="#25D9FF"
        strokeWidth="2.5"
        opacity="0.55"
      />
    </Svg>
  );
}
