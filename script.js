(() => {
  'use strict';

  // --- Palette & Constants ---
  const PALETTE = {
    black: '#0a0a0a',
    cream: '#f2efe9',
    amber: '#d9822b',
    vermilion: '#d9381e',
    cobalt: '#1e4dd9',
    acidYellow: '#e0d624',
  };

  const PIGMENTS = [
    PALETTE.amber,
    PALETTE.vermilion,
    PALETTE.cobalt,
    PALETTE.acidYellow,
  ];

  const LINE_PALETTES = {
    bw: [
      { name: 'High-Contrast Silver', colors: ['#0a0a0a', '#f2efe9', '#ffffff', '#181818'] },
      { name: 'Chalk & Charcoal', colors: ['#0a0a0a', '#e8e4dc', '#262626', '#d6d2ca'] },
      { name: 'Nitrate Noir', colors: ['#050505', '#f2efe9', '#121212', '#c8c4bc', '#faf8f5'] },
    ],
    'blue-grey': [
      { name: 'Cobalt & Slate', colors: ['#1e4dd9', '#f2efe9', '#0a0a0a', '#4f5866', '#8d99ae'] },
      { name: 'Prussian Fog', colors: ['#162c54', '#3a6ea5', '#f2efe9', '#252930', '#9db4c0', '#0a0a0a'] },
      { name: 'Ice & Graphite', colors: ['#0a0a0a', '#2b3a55', '#7b9acc', '#d4d8df', '#f2efe9', '#4a4e57'] },
      { name: 'Midnight Signal', colors: ['#0d1b2a', '#1b263b', '#415a77', '#778da9', '#e0e1dd', '#0a0a0a'] },
    ],
    colorful: [
      { name: 'Archival 16mm', colors: ['#d9822b', '#d9381e', '#1e4dd9', '#e0d624', '#f2efe9'] },
      { name: 'Constructivist', colors: ['#d9381e', '#0a0a0a', '#f2efe9', '#c9972b', '#242424'] },
      { name: 'Bauhaus Primary', colors: ['#1e4dd9', '#c8232c', '#e6b800', '#f2efe9', '#0a0a0a'] },
      { name: 'Ochre & Rust', colors: ['#a44a3f', '#d4a373', '#2f3e46', '#f2efe9', '#cb997e'] },
      { name: 'Phosphor Nocturne', colors: ['#2a9d8f', '#e9c46a', '#264653', '#e76f51', '#f2efe9'] },
      { name: 'Kinetic Pop', colors: ['#ff3b5c', '#00b4d8', '#ffd166', '#0a0a0a', '#f2efe9'] },
    ],
  };

  const FILM_WORDS = [
    'LIGHT',
    'TIME FOR A BREAK',
    'DAYLIGHT SAVINGS ENDED',
    '*SHORTER* DAYS',
    'DARK EARLY',
    'SUNSET @ 16:50',
    'SOLITUDE',
    '[20261206]',
    '>DECEMBER 2026<',
    '[HOWLAND AVE]',
    '<<<TORONTO TRIP DEC 2026>>>',
    'LONDON->TORONTO (VIA RAIL)',
    'EARLY TRAIN @ 07:30AM',
    'UNION STATION',
    'ST. LAWRENCE MARKET LUNCH',
    'HARD TO WALK AROUND A LOT :(',
    'TORONTO vs. LONDON',
    'TORONTO!',
    'WHERE DO YOU WANT TO BE???',
    'CHRISTMAS IN LONDON 2026',
    '*APARTMENT HUNTING*',
    'TOO SMALL APARTMENTS!!!',
    'TOO EXPENSIVE!!!',
    'SUMMERHILL MARKET @ BATHURST',
    'NO CHRISTMAS DECORATIONS = SO SAD!!!!',
    'SUPPLYING',
    'TEACHING',
    'TIRED...',
    'THE ANNEX',
    'STAYING in THE ANNEX in TORONTO',
    'SO CLOSE TO EVERYTHING',
    'NOVEMBER & DECEMBER 2026',
    'LEARNING AI ASSISTED CODING',
    'IMPROVING LAZOR REFLEKTOR!!!',
    'CREATIVE CODING PROJECTS',
    'RIEMANN HYPOTHESIS!!!',
    'AI ASSISTED PROOF',
    'THE RIEMANN HYPOTHESIS IS PROVEN',
    'SUBWAY',
    'I LIKE THE SUBWAY',
    'MIRVISH VILLAGE',
    'VIEWING APARTMENTS',
    'BATHURST & BLOOR',
    'FUTURE BAKERY',
    'BOOK BAR',
    'ST. GEORGE ST',
    'DUNDAS & BLOOR',
    'YONGE & EGLINTON',
    'EATALY',
    'DINNER @ EATALY',
    'SLOW WALKING :(',
    'DAVISVILLE',
    'DUPONT',
    'BATHURST',
    'SPADINA',
    'CASA LOMA',
    'XYZ STORAGE',
    'VALUE VILLAGE',
    'DONATING OLD THINGS',
    'COMMUNAUTO CAR RENTAL',
    'BACK TO LONDON',
    'SO MUCH TO DO HERE',
    'NOT AS MUCH TO DO',
    'RETIRING???',
    '******',
    '######',
    '\\\\//',
    '////////',
    '/\/\/\/\\'
  ];

  const CHARACTERS = '*+@#^&';

  // --- State ---
  const state = {
    evolutionSpeed: 0.7,
    colorIntensity: 1.5,
    lineDensity: 0.25,
    lineWidth: 8.0,
    lineVelocity: 0.1,
    textFrequency: 0.65,
    analogIntensity: 2.0,
    paletteTheme: 'any',
    activePalette: LINE_PALETTES.colorful[0],
    autoMode: true,
    paused: false,
    panelOpen: false,
  };

  // --- DOM References ---
  const canvas = document.getElementById('film-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const panelToggle = document.getElementById('panel-toggle');
  const controlPanel = document.getElementById('control-panel');
  const statusBadge = document.getElementById('status-badge');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const playPauseLabel = document.getElementById('play-pause-label');
  const btnSaveFrame = document.getElementById('btn-save-frame');
  const btnAutoMode = document.getElementById('btn-auto-mode');
  const autoModeLabel = document.getElementById('auto-mode-label');
  const paletteThemeSelect = document.getElementById('ctrl-palette-theme');
  const btnNewPalette = document.getElementById('btn-new-palette');
  const paletteNameEl = document.getElementById('palette-name');
  const paletteSwatchesEl = document.getElementById('palette-swatches');

  // --- Viewport & Offscreen Buffers ---
  let width = 0;
  let height = 0;
  let dpr = 1;

  // Pre-rendered tileable grain pattern canvases
  const GRAIN_SIZE = 256;
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = GRAIN_SIZE;
  grainCanvas.height = GRAIN_SIZE;
  const grainCtx = grainCanvas.getContext('2d');

  // --- Deterministic-friendly helpers ---
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function easeInOutSine(x) {
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function buildGrainTexture() {
    const img = grainCtx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      // Slightly Gaussian-like centered noise via averaging two randoms
      const n = ((Math.random() + Math.random()) * 0.5) * 255;
      data[i] = n;
      data[i + 1] = n * 0.99;
      data[i + 2] = n * 0.96;
      data[i + 3] = 255;
    }
    grainCtx.putImageData(img, 0, 0);
  }

  // --- Generative Entities ---
  const kineticLines = [];

  // 24fps cadence state
  let simTime = 0;
  let lastTimestamp = 0;
  let lastFrameIndex = -1;
  let flickerAlpha = 0;
  let grainOffsetX = 0;
  let grainOffsetY = 0;
  let grainFlipX = 1;
  let grainFlipY = 1;
  let activeScratches = [];
  let activeDust = [];
  let activeFlash = null;
  let activeSplash = null;
  let bgGreyFramesLeft = 0;
  let bgGreyColor = '#4a4946';
  let wordQueue = [];
  let wordRotation = 0;
  let wordSize = 0;
  let wordX = 0.5;
  let wordY = 0.52;
  let wordColor = PALETTE.cream;
  let autoTargetWidth = 8.0;
  let autoTargetDensity = 0.25;
  let autoNextWidthShift = 3.0;
  let autoNextDensityShift = 4.5;
  let autoNextPaletteShift = 8.0;

  function initEntities() {
    kineticLines.length = 0;

    // 32 kinetic vertical lines (density slider controls how many are active)
    const paletteColors = state.activePalette.colors;
    for (let i = 0; i < 32; i++) {
      const isHairline = i % 3 === 0;
      kineticLines.push({
        origin: rand(0.1, 0.9),
        span: rand(0.12, 0.45),
        speed: rand(0.18, 0.95) * (Math.random() < 0.5 ? 1 : -1),
        phase: rand(0, Math.PI * 2),
        width: isHairline ? rand(1.5, 4) : rand(10, 48),
        color: paletteColors[i % paletteColors.length],
        blend: pick(['screen', 'overlay', 'source-over']),
        alpha: isHairline ? rand(0.35, 0.78) : rand(0.14, 0.44),
        easing: i % 2 === 0 ? 'sine' : 'cubic',
      });
    }
  }

  function renderPaletteSwatches() {
    if (!paletteNameEl || !paletteSwatchesEl) return;
    paletteNameEl.textContent = state.activePalette.name;
    paletteSwatchesEl.innerHTML = '';
    for (let i = 0; i < state.activePalette.colors.length; i++) {
      const swatch = document.createElement('span');
      swatch.className = 'palette-swatch';
      swatch.style.backgroundColor = state.activePalette.colors[i];
      paletteSwatchesEl.appendChild(swatch);
    }
  }

  function randomizeLinePalette() {
    const theme = state.paletteTheme;
    const pool =
      theme === 'any'
        ? [
          ...LINE_PALETTES.bw,
          ...LINE_PALETTES['blue-grey'],
          ...LINE_PALETTES.colorful,
        ]
        : LINE_PALETTES[theme] || LINE_PALETTES.colorful;

    let next = pick(pool);
    if (pool.length > 1) {
      while (next.name === state.activePalette.name) {
        next = pick(pool);
      }
    }
    state.activePalette = next;

    const colors = next.colors;
    for (let i = 0; i < kineticLines.length; i++) {
      kineticLines[i].color = colors[Math.floor(Math.random() * colors.length)];
    }
    renderPaletteSwatches();
  }

  // --- Resize Handling ---
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // --- 24fps Cadence Tick (analog artifacts & subliminal flashes) ---
  function update24fpsTick() {
    const analog = state.analogIntensity;

    // Occasional shade-of-grey film background instead of archival black
    if (bgGreyFramesLeft > 0) {
      bgGreyFramesLeft -= 1;
    } else if (Math.random() < 0.016) {
      bgGreyFramesLeft = Math.floor(rand(1, 5));
      const shade = Math.floor(rand(42, 165));
      bgGreyColor = `rgb(${shade}, ${shade}, ${Math.max(0, shade - 3)})`;
    }

    // Gentle 24fps projector shutter flicker
    flickerAlpha = (Math.random() - 0.5) * 0.055 * analog;

    // Shift & flip grain tile
    grainOffsetX = Math.floor(Math.random() * GRAIN_SIZE);
    grainOffsetY = Math.floor(Math.random() * GRAIN_SIZE);
    grainFlipX = Math.random() < 0.5 ? 1 : -1;
    grainFlipY = Math.random() < 0.5 ? 1 : -1;

    // Occasional vertical emulsion scratches
    if (Math.random() < 0.22 * analog) {
      const count = Math.random() < 0.3 ? 2 : 1;
      activeScratches = [];
      for (let i = 0; i < count; i++) {
        activeScratches.push({
          x: rand(0.06, 0.94) * width,
          w: rand(0.5, 1.6),
          light: Math.random() < 0.65,
          alpha: rand(0.08, 0.28) * clamp(analog, 0, 1.5),
          yStart: 0,
          yEnd: height,
        });
      }
    } else if (Math.random() < 0.55) {
      activeScratches = [];
    }

    // Fleeting dust specks & micro-fibers
    activeDust = [];
    const dustCount = Math.floor(rand(0, 5) * analog);
    for (let i = 0; i < dustCount; i++) {
      activeDust.push({
        x: rand(0.04, 0.96) * width,
        y: rand(0.04, 0.96) * height,
        r: rand(0.6, 2.2),
        isHair: Math.random() < 0.32,
        angle: rand(0, Math.PI * 2),
        len: rand(6, 22),
        light: Math.random() < 0.5,
        alpha: rand(0.15, 0.5),
      });
    }

    // Periodic static colour splashes (single-frame blob or multi-frame top-to-bottom wash)
    if (activeSplash) {
      activeSplash.framesLeft -= 1;
      if (activeSplash.framesLeft <= 0) {
        activeSplash = null;
      } else if (activeSplash.kind === 'vertical-band') {
        // Evolve left & right edges wider, narrower, or across the full screen
        for (let i = 0; i < activeSplash.leftPoints.length; i++) {
          const lp = activeSplash.leftPoints[i];
          const rp = activeSplash.rightPoints[i];
          lp.x = clamp(lp.x + activeSplash.leftDrift + lp.vx, -0.12, 0.92);
          rp.x = clamp(rp.x + activeSplash.rightDrift + rp.vx, lp.x + 0.04, 1.12);
        }
      }
    }

    if (!activeSplash && state.colorIntensity > 0.001) {
      const splashChance = 0.025 * clamp(state.colorIntensity, 0.15, 1.5);
      if (Math.random() < splashChance) {
        const isMultiFrame = Math.random() < 0.35;
        const framesLeft = isMultiFrame ? Math.floor(rand(2, 6)) : 1;
        const color = pick(PIGMENTS);
        const alpha = clamp(rand(0.45, 0.85) * state.colorIntensity, 0.12, 0.92);

        if (isMultiFrame) {
          // Top-to-bottom organic colour wash whose edges evolve over its frames
          const steps = 8;
          const leftPoints = [];
          const rightPoints = [];
          const fullWidthStart = Math.random() < 0.25;
          const baseLeft = fullWidthStart ? rand(-0.08, 0.02) : rand(0.05, 0.35);
          const baseRight = fullWidthStart
            ? rand(0.98, 1.08)
            : clamp(baseLeft + rand(0.28, 0.85), baseLeft + 0.2, 1.08);
          for (let i = 0; i <= steps; i++) {
            const ny = i / steps;
            leftPoints.push({
              x: baseLeft + rand(-0.06, 0.06),
              y: ny,
              vx: rand(-0.025, 0.025),
            });
            rightPoints.push({
              x: baseRight + rand(-0.06, 0.06),
              y: ny,
              vx: rand(-0.025, 0.025),
            });
          }
          activeSplash = {
            kind: 'vertical-band',
            framesLeft,
            color,
            alpha,
            leftDrift: rand(-0.09, 0.09),
            rightDrift: rand(-0.09, 0.09),
            leftPoints,
            rightPoints,
          };
        } else {
          // Static irregular blob covering most of the screen
          const pts = 14;
          const radii = [];
          for (let i = 0; i < pts; i++) {
            radii.push(rand(0.78, 1.18));
          }
          activeSplash = {
            kind: 'blob',
            framesLeft,
            singleRenderOnly: true,
            color,
            alpha,
            cx: 0.5 + rand(-0.1, 0.1),
            cy: 0.5 + rand(-0.1, 0.1),
            rx: rand(0.42, 0.58),
            ry: rand(0.42, 0.58),
            radii,
          };
        }
      }
    }

    // Single-frame monumental character flashes (random chars or word spelled 1 char/frame)
    if (activeFlash) {
      activeFlash.framesLeft -= 1;
      if (activeFlash.framesLeft <= 0) {
        activeFlash = null;
      }
    }

    const baseTextColor = Math.sin(simTime * 0.5) < 0 ? PALETTE.black : PALETTE.cream;
    const pickTextColor = () =>
      Math.random() < 0.35 ? pick(state.activePalette.colors) : baseTextColor;

    if (!activeFlash && wordQueue.length > 0) {
      const nextChar = wordQueue.shift();
      activeFlash = {
        text: nextChar,
        framesLeft: 1,
        x: wordX * width,
        y: wordY * height,
        rotation: wordRotation,
        size: wordSize,
        color: wordColor,
        fitToFrame: false,
      };
    } else if (!activeFlash && Math.random() < 0.12 * state.textFrequency) {
      const modeRoll = Math.random();
      if (modeRoll < 0.28) {
        // Queue a whole word to spell out 1 huge character per frame, all consistently oriented & placed
        const word = pick(FILM_WORDS);
        wordQueue = word.split('');
        wordRotation =
          Math.random() < 0.6 ? 0 : Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
        wordSize =
          wordRotation !== 0
            ? Math.min(width, height) * rand(0.8, 0.94)
            : height * rand(0.84, 0.98);
        wordX = rand(0.18, 0.82);
        wordY = wordRotation !== 0 ? rand(0.28, 0.72) : rand(0.42, 0.62);
        wordColor = pickTextColor();
        const firstChar = wordQueue.shift();
        activeFlash = {
          text: firstChar,
          framesLeft: 1,
          x: wordX * width,
          y: wordY * height,
          rotation: wordRotation,
          size: wordSize,
          color: wordColor,
          fitToFrame: false,
        };
      } else if (modeRoll < 0.54) {
        // Whole word in a single frame (horizontally or rotated 90°), sized to fit screen at varied placement
        const word = pick(FILM_WORDS);
        const rotation =
          Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
        activeFlash = {
          text: word,
          framesLeft: Math.random() < 0.75 ? 1 : 2,
          x: width * 0.5,
          y: height * 0.5,
          xNorm: Math.random(),
          yNorm: Math.random(),
          spanScale: rand(0.45, 0.86),
          rotation,
          size: 100,
          color: pickTextColor(),
          fitToFrame: true,
        };
      } else {
        // Single random character with random orientation & varied placement
        const char = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        const rotation =
          Math.random() < 0.65 ? 0 : Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
        activeFlash = {
          text: char,
          framesLeft: Math.random() < 0.8 ? 1 : 2,
          x: rand(0.15, 0.85) * width,
          y: rand(0.32, 0.72) * height,
          rotation,
          size:
            rotation !== 0
              ? Math.min(width, height) * rand(0.8, 0.96)
              : height * rand(0.86, 1.02),
          color: pickTextColor(),
          fitToFrame: false,
        };
      }
    }
  }

  // --- Layer 1: Periodic Static Colour Splash ---
  function renderColorSplash() {
    if (!activeSplash || state.colorIntensity <= 0.001) return;

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = activeSplash.alpha;
    ctx.fillStyle = activeSplash.color;

    if (activeSplash.kind === 'vertical-band') {
      const lp = activeSplash.leftPoints;
      const rp = activeSplash.rightPoints;
      const yTop = -32;
      const ySpan = height + 64;

      ctx.beginPath();
      ctx.moveTo(lp[0].x * width, yTop);
      for (let i = 1; i < lp.length; i++) {
        const prev = lp[i - 1];
        const curr = lp[i];
        const midX = ((prev.x + curr.x) * 0.5) * width;
        const midY = yTop + ((prev.y + curr.y) * 0.5) * ySpan;
        ctx.quadraticCurveTo(prev.x * width, yTop + prev.y * ySpan, midX, midY);
      }
      ctx.lineTo(lp[lp.length - 1].x * width, yTop + ySpan);
      ctx.lineTo(rp[rp.length - 1].x * width, yTop + ySpan);
      for (let i = rp.length - 2; i >= 0; i--) {
        const prev = rp[i + 1];
        const curr = rp[i];
        const midX = ((prev.x + curr.x) * 0.5) * width;
        const midY = yTop + ((prev.y + curr.y) * 0.5) * ySpan;
        ctx.quadraticCurveTo(prev.x * width, yTop + prev.y * ySpan, midX, midY);
      }
      ctx.lineTo(rp[0].x * width, yTop);
      ctx.closePath();
      ctx.fill();
    } else {
      const pts = activeSplash.radii.length;
      const cx = activeSplash.cx * width;
      const cy = activeSplash.cy * height;
      const rx = activeSplash.rx * width;
      const ry = activeSplash.ry * height;

      const coords = [];
      for (let p = 0; p < pts; p++) {
        const angle = (p / pts) * Math.PI * 2;
        const scale = activeSplash.radii[p];
        coords.push({
          x: cx + Math.cos(angle) * rx * scale,
          y: cy + Math.sin(angle) * ry * scale,
        });
      }

      const firstMidX = (coords[pts - 1].x + coords[0].x) * 0.5;
      const firstMidY = (coords[pts - 1].y + coords[0].y) * 0.5;
      ctx.beginPath();
      ctx.moveTo(firstMidX, firstMidY);
      for (let p = 0; p < pts; p++) {
        const curr = coords[p];
        const next = coords[(p + 1) % pts];
        const midX = (curr.x + next.x) * 0.5;
        const midY = (curr.y + next.y) * 0.5;
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    if (activeSplash.singleRenderOnly && !state.paused) {
      activeSplash = null;
    }
  }

  // --- Layer 2: Kinetic Vertical Lines ---
  function renderKineticLines(t) {
    const activeCount = Math.round(
      clamp(state.lineDensity, 0, 1.5) * (kineticLines.length * 0.68)
    );
    if (activeCount <= 0) return;

    const vel = state.lineVelocity;
    const widthScale = state.lineWidth;

    for (let i = 0; i < activeCount; i++) {
      const line = kineticLines[i % kineticLines.length];
      // Normalized ping-pong phase [0, 1]
      const rawPhase = ((t * Math.abs(line.speed) * vel + line.phase) % 2 + 2) % 2;
      const pingPong = rawPhase <= 1 ? rawPhase : 2 - rawPhase;
      const eased =
        line.easing === 'cubic' ? easeInOutCubic(pingPong) : easeInOutSine(pingPong);

      const x = (line.origin + (eased - 0.5) * line.span * 2) * width;
      const w = Math.max(1, line.width * widthScale);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = line.color;
      ctx.fillRect(x - w * 0.5, -16, w, height + 32);
      ctx.restore();
    }
  }

  // --- Layer 3: Monumental Single-Frame Film Typography ---
  function renderSubliminalAndLeader() {
    if (!activeFlash) return;

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = activeFlash.color;
    ctx.globalAlpha = 1.0;

    let drawX = activeFlash.x;
    let drawY = activeFlash.y;
    let fontSize = activeFlash.size;
    if (activeFlash.fitToFrame) {
      ctx.font = '700 100px ui-monospace, Menlo, Helvetica, Arial, sans-serif';
      const measured = ctx.measureText(activeFlash.text).width || 100;
      const isVertical = activeFlash.rotation !== 0;
      const maxSpan = (isVertical ? height : width) * (activeFlash.spanScale || 0.86);
      const maxCross = (isVertical ? width : height) * 0.72;
      fontSize = Math.min(maxCross, (maxSpan / measured) * 100);

      const textW = (measured * fontSize) / 100;
      const boxW = isVertical ? fontSize : textW;
      const boxH = isVertical ? textW : fontSize;
      const marginX = boxW * 0.5 + width * 0.05;
      const marginY = boxH * 0.5 + height * 0.05;
      drawX =
        marginX >= width - marginX
          ? width * 0.5
          : marginX + activeFlash.xNorm * (width - marginX * 2);
      drawY =
        marginY >= height - marginY
          ? height * 0.5
          : marginY + activeFlash.yNorm * (height - marginY * 2);
    }

    ctx.translate(drawX, drawY);
    if (activeFlash.rotation !== 0) {
      ctx.rotate(activeFlash.rotation);
    }

    ctx.font = `700 ${Math.round(fontSize)}px ui-monospace, Menlo, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeFlash.text, 0, 0);
    ctx.restore();
  }

  // --- Layer 4: Analog Texture, Grain, Scratches, Flicker & Film Gate ---
  function renderAnalogOverlay() {
    const analog = state.analogIntensity;

    // 1. Real-time procedural film grain
    if (analog > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = clamp(0.14 * analog, 0, 0.36);
      ctx.scale(grainFlipX, grainFlipY);
      const startX = grainFlipX === 1 ? -grainOffsetX : -width - grainOffsetX;
      const startY = grainFlipY === 1 ? -grainOffsetY : -height - grainOffsetY;
      for (let gx = startX; gx < (grainFlipX === 1 ? width : 0); gx += GRAIN_SIZE) {
        for (let gy = startY; gy < (grainFlipY === 1 ? height : 0); gy += GRAIN_SIZE) {
          ctx.drawImage(grainCanvas, gx, gy);
        }
      }
      ctx.restore();
    }

    // 2. Vertical emulsion scratches
    for (let i = 0; i < activeScratches.length; i++) {
      const s = activeScratches[i];
      ctx.save();
      ctx.strokeStyle = s.light ? PALETTE.cream : PALETTE.black;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(s.x, s.yStart);
      ctx.lineTo(s.x + rand(-0.8, 0.8), s.yEnd);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Dust specks & micro-fibers
    for (let i = 0; i < activeDust.length; i++) {
      const d = activeDust[i];
      ctx.save();
      ctx.globalAlpha = d.alpha * clamp(analog, 0, 1.4);
      ctx.fillStyle = d.light ? PALETTE.cream : PALETTE.black;
      ctx.strokeStyle = d.light ? PALETTE.cream : PALETTE.black;
      if (d.isHair) {
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.quadraticCurveTo(
          d.x + Math.cos(d.angle) * d.len * 0.5,
          d.y + Math.sin(d.angle) * d.len * 0.5 + 4,
          d.x + Math.cos(d.angle) * d.len,
          d.y + Math.sin(d.angle) * d.len
        );
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 24fps brightness flicker
    if (Math.abs(flickerAlpha) > 0.002) {
      ctx.save();
      ctx.fillStyle = flickerAlpha > 0 ? PALETTE.cream : PALETTE.black;
      ctx.globalAlpha = Math.abs(flickerAlpha);
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 5. Soft radial vignette
    const maxR = Math.hypot(width, height) * 0.55;
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      maxR * 0.42,
      width * 0.5,
      height * 0.5,
      maxR
    );
    vig.addColorStop(0, 'rgba(10, 10, 10, 0)');
    vig.addColorStop(0.75, 'rgba(10, 10, 10, 0.28)');
    vig.addColorStop(1, 'rgba(10, 10, 10, 0.86)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  function renderFilmGate() {
    // 6. Subtle rounded 16mm film-gate matte
    const pad = Math.min(width, height) * 0.014;
    const radius = Math.min(width, height) * 0.032;
    ctx.save();
    ctx.fillStyle = PALETTE.black;
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, radius);
    ctx.fill('evenodd');

    // Faint gate edge highlight
    ctx.strokeStyle = 'rgba(242, 239, 233, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, radius);
    ctx.stroke();
    ctx.restore();
  }

  // --- Main Render Loop ---
  function renderFrame(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    if (!state.paused) {
      simTime += dt;
      if (state.autoMode) {
        if (simTime >= autoNextWidthShift) {
          autoTargetWidth = rand(0.4, 8.0);
          autoNextWidthShift = simTime + rand(2.5, 6.5);
        }
        if (simTime >= autoNextDensityShift) {
          autoTargetDensity = rand(0.15, 1.35);
          autoNextDensityShift = simTime + rand(3.5, 8.0);
        }
        if (simTime >= autoNextPaletteShift) {
          randomizeLinePalette();
          autoNextPaletteShift = simTime + rand(7.0, 14.0);
        }
        state.lineWidth += (autoTargetWidth - state.lineWidth) * Math.min(1, dt * 0.85);
        state.lineDensity += (autoTargetDensity - state.lineDensity) * Math.min(1, dt * 0.65);

        const widthInput = document.getElementById('ctrl-line-width');
        const widthOut = document.getElementById('val-line-width');
        const densityInput = document.getElementById('ctrl-density');
        const densityOut = document.getElementById('val-density');
        if (widthInput && widthOut) {
          widthInput.value = state.lineWidth.toFixed(1);
          widthOut.textContent = `${state.lineWidth.toFixed(1)}x`;
        }
        if (densityInput && densityOut) {
          densityInput.value = state.lineDensity.toFixed(2);
          densityOut.textContent = `${Math.round(state.lineDensity * 100)}%`;
        }
      }
      const frameIndex = Math.floor(simTime * 24);
      if (frameIndex !== lastFrameIndex) {
        lastFrameIndex = frameIndex;
        update24fpsTick();
      }
    }

    // Clear main canvas with archival black (or occasional shade of grey)
    ctx.fillStyle = bgGreyFramesLeft > 0 ? bgGreyColor : PALETTE.black;
    ctx.fillRect(0, 0, width, height);

    // Gate weave transform (subtle organic X/Y jitter)
    const analog = state.analogIntensity;
    const weaveX =
      (Math.sin(simTime * 3.7) * 1.6 + Math.sin(simTime * 11.3) * 0.7) * analog;
    const weaveY =
      (Math.cos(simTime * 2.9) * 1.4 + Math.cos(simTime * 9.7) * 0.6) * analog;

    ctx.save();
    ctx.translate(weaveX, weaveY);
    renderColorSplash();
    renderKineticLines(simTime);
    ctx.restore();

    renderAnalogOverlay();

    ctx.save();
    ctx.translate(weaveX, weaveY);
    renderSubliminalAndLeader();
    ctx.restore();

    renderFilmGate();

    requestAnimationFrame(renderFrame);
  }

  // --- UI & Controls Wiring ---
  function togglePanel(force) {
    state.panelOpen = typeof force === 'boolean' ? force : !state.panelOpen;
    controlPanel.classList.toggle('is-hidden', !state.panelOpen);
    panelToggle.setAttribute('aria-expanded', String(state.panelOpen));
  }

  function togglePlayPause() {
    state.paused = !state.paused;
    playPauseLabel.textContent = state.paused ? 'Play' : 'Pause';
    statusBadge.textContent = state.paused ? 'PAUSED' : '24 FPS';
    statusBadge.classList.toggle('is-paused', state.paused);
  }

  function saveFrame() {
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.download = `16mm-frame-${stamp}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function setAutoMode(enabled) {
    state.autoMode = typeof enabled === 'boolean' ? enabled : !state.autoMode;
    if (btnAutoMode && autoModeLabel) {
      btnAutoMode.classList.toggle('is-active', state.autoMode);
      btnAutoMode.setAttribute('aria-pressed', String(state.autoMode));
      autoModeLabel.textContent = state.autoMode ? 'ON' : 'OFF';
    }
    if (state.autoMode) {
      autoTargetWidth = state.lineWidth;
      autoTargetDensity = state.lineDensity;
      autoNextWidthShift = simTime + 1.2;
      autoNextDensityShift = simTime + 2.0;
      autoNextPaletteShift = simTime + 6.0;
    }
  }

  function bindRange(id, outputId, key, formatter, onUserInput) {
    const input = document.getElementById(id);
    const output = document.getElementById(outputId);
    const update = (fromEvent) => {
      const val = parseFloat(input.value);
      state[key] = val;
      output.textContent = formatter(val);
      if (fromEvent && onUserInput) onUserInput();
    };
    input.addEventListener('input', () => update(true));
    update(false);
  }

  function bindControls() {
    bindRange('ctrl-evolution', 'val-evolution', 'evolutionSpeed', (v) => `${v.toFixed(2)}x`);
    bindRange('ctrl-color', 'val-color', 'colorIntensity', (v) => `${Math.round(v * 100)}%`);
    bindRange('ctrl-density', 'val-density', 'lineDensity', (v) => `${Math.round(v * 100)}%`, () => setAutoMode(false));
    bindRange('ctrl-line-width', 'val-line-width', 'lineWidth', (v) => `${v.toFixed(1)}x`, () => setAutoMode(false));
    bindRange('ctrl-velocity', 'val-velocity', 'lineVelocity', (v) => `${v.toFixed(2)}x`);
    bindRange('ctrl-text', 'val-text', 'textFrequency', (v) => `${Math.round(v * 100)}%`);
    bindRange('ctrl-analog', 'val-analog', 'analogIntensity', (v) => `${Math.round(v * 100)}%`);

    panelToggle.addEventListener('click', () => togglePanel());
    btnPlayPause.addEventListener('click', togglePlayPause);
    btnSaveFrame.addEventListener('click', saveFrame);
    btnAutoMode.addEventListener('click', () => setAutoMode());
    btnNewPalette.addEventListener('click', randomizeLinePalette);
    paletteThemeSelect.addEventListener('change', () => {
      state.paletteTheme = paletteThemeSelect.value;
      randomizeLinePalette();
    });
    renderPaletteSwatches();

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
        if (
          e.code !== 'Space' &&
          e.key.toLowerCase() !== 'h' &&
          e.key.toLowerCase() !== 's' &&
          e.key.toLowerCase() !== 'p' &&
          e.key.toLowerCase() !== 'a'
        ) {
          return;
        }
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        togglePanel();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        saveFrame();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        randomizeLinePalette();
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setAutoMode();
      }
    });

    // Auto-hide mouse cursor after 2 seconds of inactivity
    let cursorTimer = null;
    const resetCursorTimer = () => {
      document.body.classList.remove('hide-cursor');
      clearTimeout(cursorTimer);
      cursorTimer = setTimeout(() => {
        document.body.classList.add('hide-cursor');
      }, 2000);
    };
    window.addEventListener('mousemove', resetCursorTimer, { passive: true });
    window.addEventListener('mousedown', resetCursorTimer, { passive: true });
    resetCursorTimer();
  }

  // --- Bootstrap ---
  buildGrainTexture();
  initEntities();
  resize();
  bindControls();
  window.addEventListener('resize', resize);
  requestAnimationFrame(renderFrame);
})();
