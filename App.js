
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';

import BloomArt from './BloomArt';
import PortraitArt from './PortraitArt';
import HourglassArt from './HourglassArt';
import NeonPhotoArt from './NeonPhotoArt';
import { tracePhotoOffline } from './OfflinePhotoTracer';

// BLOOM - Focus Becomes Art
// STEP 3.16.191: Animated Party Celebration


const DURATIONS = [1, 15, 25, 45];
const FRAME_INTERVAL = 33;
const TWO_PI = Math.PI * 2;
const AUTOMATIC_PALETTE = 'rainbow';

const PATTERNS = [
  { id: 'spiral', label: 'Spiral' },
  { id: 'flower', label: 'Flower' },
  { id: 'star', label: 'Star' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'hourglass', label: 'Hourglass' },
  { id: 'myphoto', label: 'My Photo' },
];

const SOUND_TRACKS = [
  {
    id: 'piano',
    label: 'Calm Piano',
    symbol: '♫',
    source: require('./assets/sounds/calm-piano.mp3'),
  },
  {
    id: 'nature',
    label: 'Nature',
    symbol: '✿',
    source: require('./assets/sounds/nature-ambient.mp3'),
  },
  {
    id: 'lofi',
    label: 'Soft Lo-Fi',
    symbol: '♪',
    source: require('./assets/sounds/soft-lofi.mp3'),
  },
  {
    id: 'meditation',
    label: 'Meditation',
    symbol: '✧',
    source: require('./assets/sounds/meditation.mp3'),
  },
];

const GUIDE_SECTIONS = [
  {
    number: '01',
    title: 'Choose Your Artwork',
    body:
      'Select Spiral, Flower, Star, Orbit, Portrait, ' +
      'Hourglass or My Photo. Each pattern creates a ' +
      'different visual focus experience.',
  },
  {
    number: '02',
    title: 'Set Your Focus Time',
    body:
      'Choose a 1, 15, 25 or 45-minute session. ' +
      'You can change the duration before your session begins.',
  },
  {
    number: '03',
    title: 'Start Focusing',
    body:
      'Tap Start Focus to begin. Your artwork gradually develops ' +
      'as the countdown runs. Stay focused and watch it grow.',
  },
  {
    number: '04',
    title: 'Pause, Resume or Reset',
    body:
      'Pause stops the countdown and the artwork. ' +
      'Resume continues where you stopped. ' +
      'Reset returns the session to the beginning.',
  },
  {
    number: '05',
    title: 'Relaxing Sounds',
    body:
      'Choose Calm Piano, Nature, Soft Lo-Fi or Meditation. ' +
      'The selected sound plays during your focus session. ' +
      'Adjust the volume or mute it.',
  },
  {
    number: '06',
    title: 'Create Art from Your Photo',
    body:
      'Select My Photo, then take a picture or choose one from ' +
      'your gallery. Tap Create Neon Art to convert it into a ' +
      'drawing that develops while you focus. Photo processing ' +
      'takes place on your device without a server.',
  },
  {
    number: '07',
    title: 'Explore Full Screen',
    body:
      'Tap the artwork to expand it. Use Back to return ' +
      'to your focus controls. When the timer finishes, ' +
      'you can view your completed masterpiece.',
  },
];

// Deterministic particle positions and colours.
const CONFETTI_COLOURS = [
  '#70F5DE',
  '#FF73C5',
  '#B58CFF',
  '#FFE273',
  '#70BCFF',
  '#FF9970',
];

const CONFETTI = Array.from({ length: 42 }, (_, index) => ({
  id: index,
  left: 3 + ((index * 37 + 11) % 94),
  delay: (index * 173) % 2800,
  duration: 3000 + ((index * 233) % 2100),
  size: 5 + (index % 4) * 2,
  colour: CONFETTI_COLOURS[index % CONFETTI_COLOURS.length],
  drift: ((index * 19) % 75) - 37,
  angle: (index * 41) % 180,
  round: index % 5 === 0,
}));

function createPreviewPath(pattern, phase = 0) {
  const commands = [];
  const steps = 96;

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TWO_PI;
    let x = 0;
    let y = 0;

    if (pattern === 'spiral') {
      const radius = 3 + 19 * (i / steps);
      const angle = t * 3 + phase;
      x = radius * Math.cos(angle);
      y = radius * Math.sin(angle);
    } else if (pattern === 'flower') {
      const radius = 15 + 7 * Math.cos(7 * t + phase);
      x = radius * Math.cos(t);
      y = radius * Math.sin(t);
    } else if (pattern === 'star') {
      const radius = 15 + 7 * Math.cos(5 * t + phase);
      x = radius * Math.cos(t);
      y = radius * Math.sin(t);
    } else {
      x = 20 * Math.sin(3 * t + phase);
      y = 20 * Math.sin(4 * t);
    }

    commands.push(
      `${i === 0 ? 'M' : 'L'} ` +
      `${(26 + x).toFixed(2)} ` +
      `${(26 + y).toFixed(2)}`
    );
  }

  return commands.join(' ');
}

const PREVIEWS = {};

PATTERNS
  .filter((item) =>
    ['spiral', 'flower', 'star', 'orbit'].includes(item.id)
  )
  .forEach((item) => {
    PREVIEWS[item.id] = [
      createPreviewPath(item.id, 0),
      createPreviewPath(item.id, 0.45),
      createPreviewPath(item.id, 0.9),
    ];
  });

function PortraitPreview() {
  return (
    <Svg width={42} height={42} viewBox="0 0 52 52">
      <Path
        d="
          M 13 18 Q 12 5 26 6 Q 40 5 39 18
          L 39 31 Q 37 43 26 46
          Q 15 43 13 31 Z
        "
        fill="none"
        stroke="#67E5DB"
        strokeWidth="1"
      />
      <Path
        d="M 13 18 Q 15 8 23 11 Q 33 5 39 18"
        fill="none"
        stroke="#779EFF"
        strokeWidth="1.2"
      />
      <Path
        d="
          M 13 23 Q 19 20 24 23 L 24 29
          Q 19 32 14 28 Z
          M 28 23 Q 34 20 39 23
          L 38 28 Q 33 32 28 29 Z
          M 24 24 L 28 24
        "
        fill="none"
        stroke="#C38AFF"
        strokeWidth="1.2"
      />
      <Path
        d="
          M 25 27 L 24 34 L 28 35
          M 19 38 Q 26 34 33 38
          M 19 38 Q 26 42 33 38
        "
        fill="none"
        stroke="#FFABCB"
        strokeWidth="1"
      />
    </Svg>
  );
}

function HourglassPreview() {
  return (
    <Svg width={42} height={42} viewBox="0 0 52 52">
      <Path
        d="
          M 12 5 L 40 5
          M 13 8 C 13 20 20 22 26 26
          C 20 30 13 33 13 44
          M 39 8 C 39 20 32 22 26 26
          C 32 30 39 33 39 44
          M 12 47 L 40 47
        "
        fill="none"
        stroke="#DE65F8"
        strokeWidth="1.8"
      />
      <Path
        d="M 12 7 L 40 7 M 12 45 L 40 45"
        fill="none"
        stroke="#42DEFF"
        strokeWidth="1.4"
      />
      <Path
        d="
          M 17 16 Q 26 14 35 16 L 26 25 Z
          M 17 41 Q 26 30 35 41 Z
        "
        fill="#A24BEE"
        opacity={0.85}
      />
      <Path
        d="M 26 26 L 26 36"
        stroke="#FFD1F5"
        strokeWidth="0.9"
      />
    </Svg>
  );
}

function MyPhotoPreview() {
  return (
    <Svg width={42} height={42} viewBox="0 0 52 52">
      <Rect
        x="7"
        y="10"
        width="38"
        height="31"
        rx="5"
        fill="none"
        stroke="#72E9E0"
        strokeWidth="1.6"
      />
      <Circle
        cx="34"
        cy="19"
        r="4"
        fill="none"
        stroke="#FF8BC8"
        strokeWidth="1.5"
      />
      <Path
        d="
          M 11 35 L 20 25 L 27 32
          L 32 27 L 41 36
        "
        fill="none"
        stroke="#AF8CFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PatternPreview({ pattern, selected }) {
  if (pattern === 'portrait') {
    return <PortraitPreview />;
  }

  if (pattern === 'hourglass') {
    return <HourglassPreview />;
  }

  if (pattern === 'myphoto') {
    return <MyPhotoPreview />;
  }

  const colours = selected
    ? ['#52F1DB', '#9C86FF', '#FF80BD']
    : ['#5B9BBA', '#816FA8', '#B17CA5'];

  return (
    <Svg width={42} height={42} viewBox="0 0 52 52">
      {PREVIEWS[pattern].map((path, index) => (
        <Path
          key={index}
          d={path}
          fill="none"
          stroke={colours[index]}
          strokeWidth="0.7"
        />
      ))}
    </Svg>
  );
}

function Artwork({
  size,
  progress,
  pattern,
  isRunning,
  photoArtwork,
  fullscreen = false,
}) {
  const scale = (size / 300) * (fullscreen ? 1.08 : 1);

  let content = null;

  if (pattern === 'myphoto') {
    content = (
      <NeonPhotoArt
        artwork={photoArtwork}
        progress={progress}
      />
    );
  } else if (pattern === 'portrait') {
    content = <PortraitArt progress={progress} />;
  } else if (pattern === 'hourglass') {
    content = (
      <HourglassArt
        progress={progress}
        palette={AUTOMATIC_PALETTE}
        isRunning={isRunning}
      />
    );
  } else {
    content = (
      <BloomArt
        progress={progress}
        pattern={pattern}
        palette={AUTOMATIC_PALETTE}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 300,
          height: 300,
          transform: [{ scale }],
        }}
      >
        {content}
      </View>
    </View>
  );
}


async function sendPhotoForTracing(uri) {
  return await tracePhotoOffline(uri);
}


function InformationModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.infoOverlay}>
        <View style={styles.infoCard}>
          <View style={styles.infoTop}>
            <View style={styles.infoHeadingGroup}>
              <Text style={styles.infoEyebrow}>
                BLOOM USER GUIDE
              </Text>
              <Text style={styles.infoTitle}>
                How BLOOM Works
              </Text>
              <Text style={styles.infoIntro}>
                Turn your focus time into evolving neon artwork.
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close information"
              onPress={onClose}
              hitSlop={8}
              style={styles.infoCloseIcon}
            >
              <Text style={styles.infoCloseIconText}>×</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.infoScroll}
            showsVerticalScrollIndicator
            contentContainerStyle={styles.infoScrollContent}
          >
            {GUIDE_SECTIONS.map((section) => (
              <View
                key={section.number}
                style={styles.infoSection}
              >
                <View style={styles.infoNumberBadge}>
                  <Text style={styles.infoNumberText}>
                    {section.number}
                  </Text>
                </View>

                <View style={styles.infoSectionContent}>
                  <Text style={styles.infoSectionTitle}>
                    {section.title}
                  </Text>
                  <Text style={styles.infoSectionBody}>
                    {section.body}
                  </Text>
                </View>
              </View>
            ))}

            <View style={styles.infoTipBox}>
              <Text style={styles.infoTipTitle}>
                ✦ Focus becomes art
              </Text>
              <Text style={styles.infoTipText}>
                Your artwork grows as your focus session
                progresses. Complete the session to reveal
                the full drawing.
              </Text>
            </View>
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close guide"
            onPress={onClose}
            style={styles.infoCloseButton}
          >
            <Text style={styles.infoCloseButtonText}>
              Close Guide
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// Animated party confetti.
// All confetti uses native-driven transform animations.
function ConfettiRain({ active, screenHeight }) {
  const valuesRef = useRef(
    CONFETTI.map(() => new Animated.Value(0))
  );

  useEffect(() => {
    const values = valuesRef.current;
    const animations = [];

    if (!active) {
      values.forEach((value) => {
        value.stopAnimation();
        value.setValue(0);
      });
      return;
    }

    CONFETTI.forEach((piece, index) => {
      const value = values[index];
      value.setValue(0);

      const animation = Animated.loop(
        Animated.sequence([
          Animated.delay(piece.delay),
          Animated.timing(value, {
            toValue: 1,
            duration: piece.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );

      animations.push(animation);
      animation.start();
    });

    return () => {
      animations.forEach((animation) => animation.stop());
      values.forEach((value) => value.stopAnimation());
    };
  }, [active]);

  if (!active) return null;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFillObject}
    >
      {CONFETTI.map((piece, index) => {
        const value = valuesRef.current[index];

        const translateY = value.interpolate({
          inputRange: [0, 1],
          outputRange: [-45, screenHeight + 60],
        });

        const translateX = value.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, piece.drift, piece.drift * 1.8],
        });

        const rotate = value.interpolate({
          inputRange: [0, 1],
          outputRange: [
            `${piece.angle}deg`,
            `${piece.angle + 720}deg`,
          ],
        });

        const opacity = value.interpolate({
          inputRange: [0, 0.06, 0.85, 1],
          outputRange: [0, 1, 1, 0],
        });

        return (
          <Animated.View
            key={piece.id}
            style={{
              position: 'absolute',
              top: 0,
              left: `${piece.left}%`,
              width: piece.size,
              height: piece.round ? piece.size : piece.size * 1.7,
              borderRadius: piece.round ? piece.size / 2 : 1.5,
              backgroundColor: piece.colour,
              opacity,
              transform: [
                { translateY },
                { translateX },
                { rotate },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

// Animated completion celebration.
function CompletionCelebration({
  visible,
  duration,
  patternLabel,
  onViewArtwork,
  onNewSession,
}) {
  const { height } = useWindowDimensions();

  const entrance = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      entrance.stopAnimation();
      pulse.stopAnimation();
      twinkle.stopAnimation();
      entrance.setValue(0);
      pulse.setValue(0);
      twinkle.setValue(0);
      return;
    }

    entrance.setValue(0);
    pulse.setValue(0);
    twinkle.setValue(0);

    const introAnimation = Animated.spring(entrance, {
      toValue: 1,
      friction: 5,
      tension: 55,
      useNativeDriver: true,
    });

    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const starAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkle, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(twinkle, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    introAnimation.start();
    glowAnimation.start();
    starAnimation.start();

    return () => {
      introAnimation.stop();
      glowAnimation.stop();
      starAnimation.stop();
    };
  }, [visible, entrance, pulse, twinkle]);

  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.12],
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 1],
  });

  const starRotate = twinkle.interpolate({
    inputRange: [0, 1],
    outputRange: ['-12deg', '12deg'],
  });

  const cardScale = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1],
  });

  const cardTranslateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [65, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onNewSession}
    >
      <View style={styles.celebrationOverlay}>
        {/* Falling confetti behind the card */}
        <ConfettiRain
          active={visible}
          screenHeight={height}
        />

        {/* Background party sparkles */}
        <Animated.Text
          pointerEvents="none"
          style={[
            styles.partyStarLeft,
            {
              opacity: glowOpacity,
              transform: [
                { rotate: starRotate },
                { scale: glowScale },
              ],
            },
          ]}
        >
          ✦
        </Animated.Text>

        <Animated.Text
          pointerEvents="none"
          style={[
            styles.partyStarRight,
            {
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        >
          ✧
        </Animated.Text>

        <Animated.View
          style={[
            styles.celebrationCard,
            {
              opacity: entrance,
              transform: [
                { translateY: cardTranslateY },
                { scale: cardScale },
              ],
            },
          ]}
        >
          <Text style={styles.partyTopStars}>
            ✦  ✧  ✦
          </Text>

          <Animated.View
            style={[
              styles.celebrationGlow,
              {
                opacity: glowOpacity,
                transform: [{ scale: glowScale }],
              },
            ]}
          >
            <View style={styles.celebrationRingOuter}>
              <View style={styles.celebrationRingInner}>
                <Animated.Text
                  style={[
                    styles.celebrationSparkle,
                    { transform: [{ rotate: starRotate }] },
                  ]}
                >
                  ✦
                </Animated.Text>
              </View>
            </View>
          </Animated.View>

          <Text style={styles.celebrationEyebrow}>
            ✨ SESSION COMPLETED ✨
          </Text>

          <Text style={styles.celebrationTitle}>
            FOCUS COMPLETE!
          </Text>

          <Text style={styles.celebrationMessage}>
            You turned your focus into art.
          </Text>

          <Text style={styles.celebrationSubmessage}>
            Your masterpiece is ready!
          </Text>

          <View style={styles.celebrationStats}>
            <View style={styles.celebrationStat}>
              <Text style={styles.celebrationStatValue}>
                {duration}
              </Text>
              <Text style={styles.celebrationStatLabel}>
                MINUTES
              </Text>
            </View>

            <View style={styles.celebrationStatDivider} />

            <View style={styles.celebrationStat}>
              <Text style={styles.celebrationStatValue}>
                {patternLabel}
              </Text>
              <Text style={styles.celebrationStatLabel}>
                ARTWORK
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View completed artwork"
            onPress={onViewArtwork}
            style={({ pressed }) => [
              styles.celebrationPrimaryButton,
              pressed && styles.celebrationButtonPressed,
            ]}
          >
            <Text style={styles.celebrationPrimaryText}>
              ✦  View Artwork
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Begin a new focus session"
            onPress={onNewSession}
            style={styles.celebrationSecondaryButton}
          >
            <Text style={styles.celebrationSecondaryText}>
              New Session
            </Text>
          </Pressable>

          <Text style={styles.celebrationFooter}>
            BLOOM · FOCUS BECOMES ART
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();

  const [duration, setDuration] = useState(25);
  const [remainingMs, setRemainingMs] = useState(
    25 * 60 * 1000
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const [pattern, setPattern] = useState('spiral');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [infoVisible, setInfoVisible] = useState(false);
  const [celebrationVisible, setCelebrationVisible] =
    useState(false);

  const [photoModalVisible, setPhotoModalVisible] =
    useState(false);
  const [photoPreviewVisible, setPhotoPreviewVisible] =
    useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoArtwork, setPhotoArtwork] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  const [selectedSound, setSelectedSound] =
    useState('piano');
  const [soundVolume, setSoundVolume] = useState(0.5);
  const [soundMuted, setSoundMuted] = useState(false);

  const pianoPlayer = useAudioPlayer(SOUND_TRACKS[0].source);
  const naturePlayer = useAudioPlayer(SOUND_TRACKS[1].source);
  const lofiPlayer = useAudioPlayer(SOUND_TRACKS[2].source);
  const meditationPlayer = useAudioPlayer(
    SOUND_TRACKS[3].source
  );

  const endTimeRef = useRef(null);
  const remainingRef = useRef(25 * 60 * 1000);
  const photoBusyRef = useRef(false);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    }).catch((error) => {
      console.warn('BLOOM audio setup:', error);
    });
  }, []);

  useEffect(() => {
    pianoPlayer.loop = true;
    naturePlayer.loop = true;
    lofiPlayer.loop = true;
    meditationPlayer.loop = true;
  }, [
    pianoPlayer,
    naturePlayer,
    lofiPlayer,
    meditationPlayer,
  ]);

  useEffect(() => {
    const volume = soundMuted ? 0 : soundVolume;

    pianoPlayer.volume = volume;
    naturePlayer.volume = volume;
    lofiPlayer.volume = volume;
    meditationPlayer.volume = volume;
  }, [
    soundMuted,
    soundVolume,
    pianoPlayer,
    naturePlayer,
    lofiPlayer,
    meditationPlayer,
  ]);

  useEffect(() => {
    const players = {
      piano: pianoPlayer,
      nature: naturePlayer,
      lofi: lofiPlayer,
      meditation: meditationPlayer,
    };

    Object.values(players).forEach((player) => {
      player.pause();
    });

    if (!isRunning) return;

    const activePlayer = players[selectedSound];

    if (activePlayer) {
      try {
        activePlayer.play();
      } catch (error) {
        console.warn('BLOOM audio playback:', error);
      }
    }

    return () => {
      if (activePlayer) {
        activePlayer.pause();
      }
    };
  }, [
    isRunning,
    selectedSound,
    pianoPlayer,
    naturePlayer,
    lofiPlayer,
    meditationPlayer,
  ]);

  // Countdown and automatic party trigger.
  useEffect(() => {
    if (!isRunning) return;

    let frame;
    let lastRender = 0;

    const animate = (timestamp) => {
      if (
        lastRender === 0 ||
        timestamp - lastRender >= FRAME_INTERVAL
      ) {
        const remaining = Math.max(
          0,
          endTimeRef.current - Date.now()
        );

        remainingRef.current = remaining;
        setRemainingMs(remaining);
        lastRender = timestamp;

        if (remaining === 0) {
          endTimeRef.current = null;
          setIsRunning(false);
          setIsComplete(true);
          setCelebrationVisible(true);
          return;
        }
      }

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [isRunning]);

  const canCustomise =
    !isRunning &&
    !isComplete &&
    remainingMs === duration * 60 * 1000;

  const progress = Math.max(
    0,
    Math.min(
      1,
      (duration * 60 * 1000 - remainingMs) /
        (duration * 60 * 1000)
    )
  );

  const resetFocus = () => {
    const milliseconds = duration * 60 * 1000;

    endTimeRef.current = null;
    remainingRef.current = milliseconds;

    setIsRunning(false);
    setIsComplete(false);
    setRemainingMs(milliseconds);
    setCelebrationVisible(false);
  };

  const selectDuration = (minutes) => {
    if (!canCustomise) return;

    const milliseconds = minutes * 60 * 1000;

    setDuration(minutes);
    setRemainingMs(milliseconds);

    remainingRef.current = milliseconds;
    endTimeRef.current = null;
  };

  const startFocus = () => {
    if (isRunning) {
      const remaining = Math.max(
        0,
        endTimeRef.current - Date.now()
      );

      remainingRef.current = remaining;
      setRemainingMs(remaining);
      endTimeRef.current = null;
      setIsRunning(false);

      if (remaining === 0) {
        setIsComplete(true);
        setCelebrationVisible(true);
      }

      return;
    }

    if (isComplete || remainingRef.current <= 0) {
      return;
    }

    if (pattern === 'myphoto' && !photoArtwork) {
      Alert.alert(
        'Choose a photo',
        'Create your neon artwork before starting your focus session.'
      );
      return;
    }

    endTimeRef.current = Date.now() + remainingRef.current;
    setIsRunning(true);
  };

  const selectPattern = (item) => {
    if (!canCustomise) return;

    if (item.id === 'myphoto') {
      setPhotoModalVisible(true);
      return;
    }

    setPattern(item.id);
  };

  const changeVolume = (value) => {
    setSoundVolume(value);

    if (value > 0 && soundMuted) {
      setSoundMuted(false);
    }
  };

  const toggleMute = () => {
    setSoundMuted((current) => !current);
  };

  const viewCompletedArtwork = () => {
    setCelebrationVisible(false);

    // Do not overlap two native modals on iOS.
    setTimeout(() => {
      setIsFullscreen(true);
    }, 350);
  };

  const beginNewSession = () => {
    setCelebrationVisible(false);
    resetFocus();
  };

  const openPhotoPicker = async (source) => {
    if (photoBusyRef.current) return;

    photoBusyRef.current = true;
    setPhotoBusy(true);
    setPhotoModalVisible(false);

    await new Promise((resolve) => setTimeout(resolve, 450));

    try {
      let result;

      if (source === 'camera') {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          Alert.alert(
            'Camera permission required',
            'Please enable camera access in iPhone Settings.'
          );
          return;
        }

        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.9,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.9,
        });
      }

      if (
        !result.canceled &&
        result.assets &&
        result.assets.length > 0
      ) {
        const asset = result.assets[0];

        if (asset.uri) {
          const prepared =
            await ImageManipulator.manipulateAsync(
              asset.uri,
              [{ resize: { width: 768 } }],
              {
                compress: 0.85,
                format: ImageManipulator.SaveFormat.JPEG,
              }
            );

          setSelectedPhoto(prepared.uri);
          setPhotoPreviewVisible(true);
        }
      }
    } catch (error) {
      Alert.alert(
        'Photo unavailable',
        'BLOOM could not open or prepare the photo.'
      );
    } finally {
      photoBusyRef.current = false;
      setPhotoBusy(false);
    }
  };

  const createNeonArt = async () => {
    if (!selectedPhoto || photoBusyRef.current) return;

    photoBusyRef.current = true;
    setPhotoBusy(true);

    try {
      const result =
        await sendPhotoForTracing(selectedPhoto);

      setPhotoArtwork(result);
      resetFocus();
      setPattern('myphoto');
      setPhotoPreviewVisible(false);

      Alert.alert(
        'Neon Art Ready',
        `${result.paths.length} drawing paths created. ` +
        'Press Start Focus to watch your artwork appear.'
      );
    } catch (error) {
      Alert.alert(
        'Could not create artwork',
        error.message || 'Please try another photo.'
      );
    } finally {
      photoBusyRef.current = false;
      setPhotoBusy(false);
    }
  };

  const changePhoto = () => {
    if (photoBusy) return;

    setPhotoPreviewVisible(false);

    setTimeout(() => {
      setPhotoModalVisible(true);
    }, 400);
  };

  const formatTime = (milliseconds) => {
    const total = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;

    return (
      String(minutes).padStart(2, '0') +
      ':' +
      String(seconds).padStart(2, '0')
    );
  };

  const getMessage = () => {
    if (isComplete) {
      return 'Your masterpiece is complete.';
    }

    if (pattern === 'myphoto') {
      if (isRunning) {
        return 'Your photo is becoming neon art.';
      }

      if (progress > 0) {
        return 'Your neon drawing is paused.';
      }

      return 'Your photo is ready. Start drawing.';
    }

    if (!isRunning && progress > 0) {
      return 'Your artwork is paused.';
    }

    if (isRunning) {
      if (pattern === 'portrait') {
        return 'Your portrait is taking shape.';
      }

      if (pattern === 'hourglass') {
        return 'Let the sand guide your focus.';
      }

      return 'Every second creates something beautiful.';
    }

    return 'Choose your art. Find your focus.';
  };

  const getMainButtonText = () => {
    if (isComplete) return 'Completed';
    if (isRunning) return 'Pause';
    if (progress > 0) return 'Resume';
    return 'Start Focus';
  };

  const artSize = Math.max(
    200,
    Math.min(width - 12, 350)
  );

  const fullscreenArtSize = Math.max(
    100,
    Math.min(width - 20, height - 140)
  );

  const artworkProps = {
    progress,
    pattern,
    isRunning,
    photoArtwork,
  };

  const patternLabel =
    PATTERNS.find((item) => item.id === pattern)?.label ||
    'Artwork';

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar
        style="light"
        hidden={isFullscreen}
      />

      <View style={styles.header}>
        <Text style={styles.logo}>BLOOM</Text>
        <Text style={styles.subtitle}>
          FOCUS BECOMES ART
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          Platform.OS === 'web' && {
            // Fill the portrait desktop window without leaving an empty strip
            // below the Duration controls. Keep mobile layout unchanged.
            minHeight: Math.max(0, height - 78),
          },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View artwork full screen"
          onPress={() => setIsFullscreen(true)}
          style={styles.artTouchArea}
        >
          <Artwork
            size={artSize}
            {...artworkProps}
          />

          <Text style={styles.expandHint}>
            ⛶  TAP ARTWORK TO EXPAND
          </Text>
        </Pressable>

        <Text style={styles.timer}>
          {formatTime(remainingMs)}
        </Text>

        <Text style={styles.message}>
          {getMessage()}
        </Text>

        {/* Start / Reset / Info */}
        <View style={styles.controlRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={getMainButtonText()}
            disabled={isComplete}
            onPress={startFocus}
            style={[
              styles.startButton,
              isComplete && styles.disabledButton,
            ]}
          >
            <Text style={styles.startText}>
              {getMainButtonText()}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset focus session"
            onPress={resetFocus}
            style={styles.resetButton}
          >
            <Text style={styles.resetText}>
              Reset
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Information about BLOOM"
            accessibilityHint="Opens the How BLOOM Works guide"
            onPress={() => setInfoVisible(true)}
            hitSlop={5}
            style={({ pressed }) => [
              styles.infoButton,
              pressed && styles.infoButtonPressed,
            ]}
          >
            <Text style={styles.infoButtonSymbol}>
              ⓘ
            </Text>
            <Text style={styles.infoButtonText}>
              Info
            </Text>
          </Pressable>
        </View>

        {/* Customisation panel */}
        <View style={styles.panel}>
          <View style={styles.patternHeader}>
            <Text style={styles.sectionTitle}>
              Pattern
            </Text>

            <Text style={styles.swipeHint}>
              ← SWIPE →
            </Text>
          </View>

          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              styles.patternScrollContent
            }
            style={styles.patternScroll}
          >
            {PATTERNS.map((item) => {
              const selected = pattern === item.id;

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.label} pattern`}
                  accessibilityState={{
                    selected,
                    disabled: !canCustomise,
                  }}
                  disabled={!canCustomise}
                  onPress={() => selectPattern(item)}
                  style={[
                    styles.patternButton,
                    selected && styles.selectedPattern,
                    !canCustomise && styles.lockedOption,
                  ]}
                >
                  <PatternPreview
                    pattern={item.id}
                    selected={selected}
                  />

                  <Text
                    style={[
                      styles.patternLabel,
                      selected &&
                        styles.selectedPatternLabel,
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.sectionTitle}>
            Relaxing Sounds
          </Text>

          <View style={styles.soundRow}>
            {SOUND_TRACKS.map((item) => {
              const selected = selectedSound === item.id;

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.label} sound`}
                  accessibilityState={{ selected }}
                  onPress={() => setSelectedSound(item.id)}
                  style={[
                    styles.soundButton,
                    selected && styles.selectedSound,
                  ]}
                >
                  <View style={styles.soundIconContainer}>
                    <Text
                      style={[
                        styles.soundSymbol,
                        selected && styles.selectedSoundText,
                      ]}
                    >
                      {item.symbol}
                    </Text>
                  </View>

                  <View style={styles.soundLabelContainer}>
                    <Text
                      style={[
                        styles.soundLabel,
                        selected && styles.selectedSoundText,
                      ]}
                      numberOfLines={2}
                    >
                      {item.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.volumeRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                soundMuted ? 'Unmute music' : 'Mute music'
              }
              onPress={toggleMute}
              style={styles.muteButton}
            >
              <Text style={styles.muteSymbol}>
                {soundMuted ? '×' : '♫'}
              </Text>
            </Pressable>

            <Text style={styles.volumeLabel}>
              {soundMuted ? 'Muted' : 'Volume'}
            </Text>

            <View style={styles.volumeSegments}>
              {[0.2, 0.4, 0.6, 0.8, 1].map((level) => {
                const active =
                  !soundMuted && soundVolume >= level;

                return (
                  <Pressable
                    key={level}
                    accessibilityRole="button"
                    accessibilityLabel={`Volume ${Math.round(
                      level * 100
                    )} percent`}
                    onPress={() => changeVolume(level)}
                    style={[
                      styles.volumeSegment,
                      active && styles.volumeSegmentActive,
                    ]}
                  />
                );
              })}
            </View>

            <Text style={styles.volumeValue}>
              {soundMuted
                ? '0%'
                : `${Math.round(soundVolume * 100)}%`}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            Duration
          </Text>

          <View style={styles.durationRow}>
            {DURATIONS.map((minutes) => {
              const selected = duration === minutes;

              return (
                <Pressable
                  key={minutes}
                  accessibilityRole="button"
                  accessibilityLabel={`${minutes} minutes`}
                  accessibilityState={{
                    selected,
                    disabled: !canCustomise,
                  }}
                  disabled={!canCustomise}
                  onPress={() => selectDuration(minutes)}
                  style={[
                    styles.durationButton,
                    selected && styles.selectedDuration,
                    !canCustomise && styles.lockedOption,
                  ]}
                >
                  <Text
                    style={[
                      styles.durationText,
                      selected && styles.selectedDurationText,
                    ]}
                  >
                    {minutes} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <InformationModal
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
      />

      <CompletionCelebration
        visible={celebrationVisible}
        duration={duration}
        patternLabel={patternLabel}
        onViewArtwork={viewCompletedArtwork}
        onNewSession={beginNewSession}
      />

      <Modal
        visible={isFullscreen}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => setIsFullscreen(false)}
      >
        <View style={styles.fullscreen}>
          <SafeAreaView style={styles.modalSafeArea}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Bloom"
              onPress={() => setIsFullscreen(false)}
              style={styles.backButton}
            >
              <Text style={styles.backText}>
                ← Back
              </Text>
            </Pressable>

            <View style={styles.fullscreenArtwork}>
              <Artwork
                size={fullscreenArtSize}
                {...artworkProps}
                fullscreen
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      {/* My Photo actions */}
      <Modal
        visible={photoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoModalVisible(false)}
      >
        <View style={styles.popupOverlay}>
          <View style={styles.popupCard}>
            <Text style={styles.popupTitle}>
              My Photo
            </Text>

            <Text style={styles.popupDescription}>
              Take a new photo or choose one from
              your gallery to create neon artwork.
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take Photo"
              disabled={photoBusy}
              onPress={() => openPhotoPicker('camera')}
              style={styles.photoActionButton}
            >
              <Text style={styles.photoActionText}>
                📷  Take Photo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose Photo"
              disabled={photoBusy}
              onPress={() => openPhotoPicker('library')}
              style={styles.photoActionButton}
            >
              <Text style={styles.photoActionText}>
                ▧  Choose Photo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setPhotoModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Photo preview */}
      <Modal
        visible={photoPreviewVisible}
        animationType="fade"
        onRequestClose={() => {
          if (!photoBusy) {
            setPhotoPreviewVisible(false);
          }
        }}
      >
        <SafeAreaView style={styles.previewScreen}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>
              Create Neon Art
            </Text>
          </View>

          <View style={styles.previewBody}>
            {selectedPhoto && (
              <Image
                source={{ uri: selectedPhoto }}
                style={styles.selectedPhoto}
                resizeMode="contain"
              />
            )}

            {photoBusy ? (
              <View style={styles.processingRow}>
                <ActivityIndicator
                  size="small"
                  color="#B6F5E6"
                />

                <Text style={styles.processingText}>
                  Creating neon drawing paths...
                </Text>
              </View>
            ) : (
              <Text style={styles.previewDescription}>
                Your photo will be converted into
                neon lines. The drawing will appear
                gradually during your focus session.
              </Text>
            )}
          </View>

          <View style={styles.previewButtons}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change Photo"
              disabled={photoBusy}
              onPress={changePhoto}
              style={[
                styles.secondaryPreviewButton,
                photoBusy && styles.disabledButton,
              ]}
            >
              <Text style={styles.secondaryPreviewText}>
                Change Photo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create Neon Art"
              disabled={photoBusy || !selectedPhoto}
              onPress={createNeonArt}
              style={[
                styles.primaryPreviewButton,
                photoBusy && styles.disabledButton,
              ]}
            >
              <Text style={styles.primaryPreviewText}>
                {photoBusy ? 'Processing...' : 'Create Neon Art'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            disabled={photoBusy}
            onPress={() => setPhotoPreviewVisible(false)}
            style={styles.previewCancelButton}
          >
            <Text style={styles.cancelText}>
              Cancel
            </Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#06090F',
  },

  header: {
    alignItems: 'center',
    backgroundColor: '#06090F',
    paddingTop: Platform.OS === 'ios' ? 6 : 12,
    paddingBottom: 10,
  },

  logo: {
    color: '#F0F5FF',
    fontSize: 29,
    fontWeight: 'bold',
    letterSpacing: 6,
  },

  subtitle: {
    color: '#8B9BB2',
    fontSize: 9,
    letterSpacing: 3,
    marginTop: 4,
  },

  scroll: {
    flex: 1,
  },

  content: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingTop: 4,
    paddingBottom: 24,
  },

  artTouchArea: {
    alignItems: 'center',
    justifyContent: 'center',
    // The artwork occupies spare vertical room in the desktop window.
    // This anchors the controls towards the bottom without changing their size.
    flexGrow: Platform.OS === 'web' ? 1 : 0,
  },

  expandHint: {
    color: '#71829E',
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 1,
    marginBottom: 2,
  },

  timer: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '300',
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
    marginTop: 0,
  },

  message: {
    color: '#9EADC5',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
    minHeight: 17,
  },

  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    marginBottom: 12,
    paddingHorizontal: 6,
    alignSelf: 'stretch',
  },

  startButton: {
    flexGrow: 1,
    backgroundColor: '#B6F5E6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    minHeight: 44,
  },

  startText: {
    color: '#071218',
    fontSize: 14,
    fontWeight: 'bold',
  },

  resetButton: {
    backgroundColor: '#1D2738',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  resetText: {
    color: '#E7ECFA',
    fontSize: 14,
    fontWeight: '600',
  },

  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#1B2D34',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#66EAD9',
  },

  infoButtonPressed: {
    backgroundColor: '#304E53',
  },

  infoButtonSymbol: {
    color: '#B6F5E6',
    fontSize: 17,
    fontWeight: 'bold',
  },

  infoButtonText: {
    color: '#B6F5E6',
    fontSize: 13,
    fontWeight: '600',
  },

  disabledButton: {
    opacity: 0.5,
  },

  panel: {
    alignSelf: 'stretch',
    backgroundColor: '#101622',
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingTop: 9,
    paddingBottom: 10,
    borderWidth: 1,
    borderColor: '#20283A',
    overflow: 'hidden',
  },

  sectionTitle: {
    color: '#E8EAF8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },

  patternHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  swipeHint: {
    color: '#8B9EB9',
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 6,
  },

  patternScroll: {
    marginHorizontal: -11,
    marginBottom: 10,
  },

  patternScrollContent: {
    paddingHorizontal: 11,
    gap: 7,
  },

  patternButton: {
    width: 76,
    minHeight: 76,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#191F2E',
    borderRadius: 9,
    paddingHorizontal: 3,
    paddingTop: 4,
    paddingBottom: 3,
    borderWidth: 1,
    borderColor: '#273043',
  },

  selectedPattern: {
    backgroundColor: '#202B40',
    borderColor: '#66EAD9',
  },

  patternLabel: {
    color: '#93A0B7',
    fontSize: 10,
    marginTop: 1,
  },

  selectedPatternLabel: {
    color: '#B6F5E6',
    fontWeight: 'bold',
  },

  soundRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
    marginBottom: 10,
  },

  soundButton: {
    flex: 1,
    minWidth: 0,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#20283A',
    borderRadius: 10,
    paddingHorizontal: 3,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#303B50',
  },

  selectedSound: {
    backgroundColor: '#243A42',
    borderColor: '#66EAD9',
  },

  soundIconContainer: {
    height: 30,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  soundSymbol: {
    color: '#96A8C7',
    fontSize: 23,
    textAlign: 'center',
    includeFontPadding: false,
  },

  soundLabelContainer: {
    height: 29,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  soundLabel: {
    color: '#ADBBD1',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 13,
    includeFontPadding: false,
  },

  selectedSoundText: {
    color: '#B6F5E6',
  },

  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 12,
  },

  muteButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#263044',
    borderWidth: 1,
    borderColor: '#40516A',
  },

  muteSymbol: {
    color: '#B6F5E6',
    fontSize: 20,
    fontWeight: 'bold',
  },

  volumeLabel: {
    color: '#AAB9D0',
    fontSize: 11,
    minWidth: 42,
  },

  volumeSegments: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  volumeSegment: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#303B50',
  },

  volumeSegmentActive: {
    backgroundColor: '#B6F5E6',
  },

  volumeValue: {
    color: '#B6F5E6',
    fontSize: 11,
    minWidth: 34,
    textAlign: 'right',
  },

  durationRow: {
    flexDirection: 'row',
    gap: 7,
  },

  durationButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#20283A',
    borderRadius: 9,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#303B50',
  },

  selectedDuration: {
    backgroundColor: '#B6F5E6',
    borderColor: '#B6F5E6',
  },

  durationText: {
    color: '#C5CDE0',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedDurationText: {
    color: '#102126',
  },

  lockedOption: {
    opacity: 0.65,
  },

  // Information Modal styles
  infoOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 5, 12, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 35,
  },

  infoCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    backgroundColor: '#111927',
    borderWidth: 1,
    borderColor: '#425B6A',
    borderRadius: 22,
    overflow: 'hidden',
  },

  infoTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 21,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#293747',
  },

  infoHeadingGroup: {
    flex: 1,
    paddingRight: 8,
  },

  infoEyebrow: {
    color: '#70E0D5',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 8,
  },

  infoTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  infoIntro: {
    color: '#A9B9D0',
    fontSize: 12,
    lineHeight: 18,
  },

  infoCloseIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#253347',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoCloseIconText: {
    color: '#FFFFFF',
    fontSize: 25,
    lineHeight: 29,
  },

  infoScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },

  infoScrollContent: {
    paddingHorizontal: 19,
    paddingTop: 16,
    paddingBottom: 16,
  },

  infoSection: {
    flexDirection: 'row',
    gap: 11,
    marginBottom: 20,
  },

  infoNumberBadge: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: '#203940',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#40746E',
  },

  infoNumberText: {
    color: '#9BF0DE',
    fontSize: 11,
    fontWeight: 'bold',
  },

  infoSectionContent: {
    flex: 1,
  },

  infoSectionTitle: {
    color: '#ECF6FF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  infoSectionBody: {
    color: '#ADBAD0',
    fontSize: 12,
    lineHeight: 19,
  },

  infoTipBox: {
    backgroundColor: '#1B3038',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#36635E',
  },

  infoTipTitle: {
    color: '#A9F4E5',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  infoTipText: {
    color: '#C1D2DF',
    fontSize: 12,
    lineHeight: 18,
  },

  infoCloseButton: {
    backgroundColor: '#B6F5E6',
    marginHorizontal: 19,
    marginTop: 10,
    marginBottom: 19,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoCloseButtonText: {
    color: '#092027',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Animated Party Celebration
  celebrationOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 4, 12, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    overflow: 'hidden',
  },

  celebrationCard: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    backgroundColor: '#101B2B',
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: '#62CFC7',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 20,
    shadowColor: '#57DCD0',
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
    elevation: 14,
  },

  partyTopStars: {
    color: '#E3B7FF',
    fontSize: 19,
    letterSpacing: 10,
    marginBottom: 4,
  },

  partyStarLeft: {
    position: 'absolute',
    top: '15%',
    left: '7%',
    color: '#FF8CCF',
    fontSize: 45,
    textShadowColor: '#FF8CCF',
    textShadowRadius: 15,
  },

  partyStarRight: {
    position: 'absolute',
    bottom: '16%',
    right: '6%',
    color: '#B29AFF',
    fontSize: 44,
    textShadowColor: '#B29AFF',
    textShadowRadius: 15,
  },

  celebrationGlow: {
    width: 124,
    height: 124,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 62,
    backgroundColor: '#193347',
    marginBottom: 14,
    shadowColor: '#66F5E2',
    shadowOpacity: 0.8,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },

  celebrationRingOuter: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 55,
    borderWidth: 2,
    borderColor: '#83FFEB',
    backgroundColor: '#152D40',
  },

  celebrationRingInner: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: '#C8A0FF',
    backgroundColor: '#252349',
  },

  celebrationSparkle: {
    color: '#C4FFEE',
    fontSize: 51,
    textShadowColor: '#6DFBE5',
    textShadowRadius: 21,
  },

  celebrationEyebrow: {
    color: '#9FF6E8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.3,
    marginBottom: 9,
  },

  celebrationTitle: {
    color: '#C1FFEE',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 12,
    textShadowColor: '#47CABB',
    textShadowRadius: 18,
  },

  celebrationMessage: {
    color: '#F0F4FF',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
  },

  celebrationSubmessage: {
    color: '#B0BDE0',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },

  celebrationStats: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#1C2B3E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#435871',
    marginTop: 20,
    marginBottom: 20,
    paddingVertical: 14,
  },

  celebrationStat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  celebrationStatValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  celebrationStatLabel: {
    color: '#A4B4D2',
    fontSize: 9,
    letterSpacing: 1.2,
    marginTop: 5,
  },

  celebrationStatDivider: {
    height: 35,
    width: 1,
    backgroundColor: '#4B6081',
  },

  celebrationPrimaryButton: {
    backgroundColor: '#B6F5E6',
    width: '100%',
    minHeight: 49,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    marginBottom: 10,
  },

  celebrationButtonPressed: {
    backgroundColor: '#8DDECD',
  },

  celebrationPrimaryText: {
    color: '#0A1F27',
    fontSize: 15,
    fontWeight: 'bold',
  },

  celebrationSecondaryButton: {
    backgroundColor: '#27334B',
    width: '100%',
    minHeight: 47,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#526382',
  },

  celebrationSecondaryText: {
    color: '#E6EEFF',
    fontSize: 14,
    fontWeight: '600',
  },

  celebrationFooter: {
    color: '#8195AF',
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 18,
  },

  // Full-screen artwork
  fullscreen: {
    flex: 1,
    backgroundColor: '#03050B',
  },

  modalSafeArea: {
    flex: 1,
  },

  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#192233',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 22,
    marginTop: 12,
    marginLeft: 16,
  },

  backText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  fullscreenArtwork: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  // My Photo
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },

  popupCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#151D2C',
    borderColor: '#3B4A64',
    borderWidth: 1,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
  },

  popupTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  popupDescription: {
    color: '#B9C5DB',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },

  photoActionButton: {
    width: '100%',
    backgroundColor: '#263A51',
    borderRadius: 12,
    paddingVertical: 15,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#36566D',
  },

  photoActionText: {
    color: '#E9F8FF',
    fontSize: 16,
    fontWeight: '600',
  },

  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 5,
  },

  cancelText: {
    color: '#A8B6CF',
    fontSize: 14,
  },

  // Photo preview
  previewScreen: {
    flex: 1,
    backgroundColor: '#06090F',
  },

  previewHeader: {
    paddingTop: 16,
    paddingBottom: 10,
    alignItems: 'center',
  },

  previewTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  previewBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  selectedPhoto: {
    width: '100%',
    height: '70%',
    borderRadius: 14,
    backgroundColor: '#151B29',
  },

  previewDescription: {
    color: '#AAB9D0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 18,
  },

  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },

  processingText: {
    color: '#B6F5E6',
    fontSize: 13,
  },

  previewButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },

  secondaryPreviewButton: {
    flex: 1,
    backgroundColor: '#263044',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryPreviewText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  primaryPreviewButton: {
    flex: 1,
    backgroundColor: '#B6F5E6',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryPreviewText: {
    color: '#091920',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },

  previewCancelButton: {
    alignSelf: 'center',
    paddingVertical: 16,
    marginBottom: 8,
  },
});
