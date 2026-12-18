// Animated 2D Stickify-Style Stick-Figure Teacher + Whiteboard Explainer
// Inspired by Stickify stick-figure animation + Dopamine Loading psychology.
// Each day of the week automatically opens a distinct daily board & prop theme.

const DAILY_CLASSROOMS = [
  {
    id: 'sun_sketchbook',
    name: 'Stickify Classic Sketchbook',
    tag: 'Sun Stickify',
    wallTop: '#f5efe6',
    wallBottom: '#e9dfd1',
    boardBg: '#ffffff',
    boardEdge: '#f8fafc',
    frameOuter: '#1e293b',
    frameInner: '#cbd5e1',
    boardText: '#0f172a',
    boardMuted: '#475569',
    inkColor: '#0f172a',
    accentA: '#2563eb',
    accentB: '#f59e0b',
    accentOk: '#059669',
    accentBreak: '#e11d48',
    isLight: true,
    prop: 'coffee',
  },
  {
    id: 'mon_neon',
    name: 'Stickify Neon Studio Board',
    tag: 'Mon Stickify',
    wallTop: '#0b1020',
    wallBottom: '#060811',
    boardBg: '#0f172a',
    boardEdge: '#090e1c',
    frameOuter: '#1e293b',
    frameInner: '#38bdf8',
    boardText: '#f8fafc',
    boardMuted: '#94a3b8',
    inkColor: '#f8fafc',
    accentA: '#38bdf8',
    accentB: '#fbbf24',
    accentOk: '#34d399',
    accentBreak: '#fb7185',
    isLight: false,
    prop: 'glasses',
  },
  {
    id: 'tue_emerald',
    name: 'Stickify Emerald Chalkboard',
    tag: 'Tue Stickify',
    wallTop: '#0e1714',
    wallBottom: '#070b0a',
    boardBg: '#123828',
    boardEdge: '#0b241a',
    frameOuter: '#7c4a26',
    frameInner: '#a1663a',
    boardText: '#f8fafc',
    boardMuted: '#b7e4c7',
    inkColor: '#f8fafc',
    accentA: '#fde047',
    accentB: '#7dd3fc',
    accentOk: '#6ee7b7',
    accentBreak: '#fda4af',
    isLight: false,
    prop: 'tie',
  },
  {
    id: 'wed_blueprint',
    name: 'Stickify Blueprint Comic Board',
    tag: 'Wed Stickify',
    wallTop: '#07162b',
    wallBottom: '#040c18',
    boardBg: '#0b2545',
    boardEdge: '#081b33',
    frameOuter: '#475569',
    frameInner: '#60a5fa',
    boardText: '#eff6ff',
    boardMuted: '#93c5fd',
    inkColor: '#eff6ff',
    accentA: '#38bdf8',
    accentB: '#fde047',
    accentOk: '#4ade80',
    accentBreak: '#fda4af',
    isLight: false,
    prop: 'glasses',
  },
  {
    id: 'thu_obsidian',
    name: 'Stickify Midnight Chalk Desk',
    tag: 'Thu Stickify',
    wallTop: '#141219',
    wallBottom: '#09080c',
    boardBg: '#161822',
    boardEdge: '#0d0f17',
    frameOuter: '#5b3b24',
    frameInner: '#d97706',
    boardText: '#fefce8',
    boardMuted: '#cbd5e1',
    inkColor: '#fefce8',
    accentA: '#fbbf24',
    accentB: '#a78bfa',
    accentOk: '#2dd4bf',
    accentBreak: '#fb7185',
    isLight: false,
    prop: 'coffee',
  },
  {
    id: 'fri_notebook',
    name: 'Stickify Friday Paper & Ink',
    tag: 'Fri Stickify',
    wallTop: '#111622',
    wallBottom: '#090c14',
    boardBg: '#fcfaf3',
    boardEdge: '#f1ece0',
    frameOuter: '#334155',
    frameInner: '#f59e0b',
    boardText: '#0f172a',
    boardMuted: '#475569',
    inkColor: '#f8fafc',
    accentA: '#d97706',
    accentB: '#0284c7',
    accentOk: '#047857',
    accentBreak: '#e11d48',
    isLight: false,
    prop: 'headband',
  },
  {
    id: 'sat_coaching',
    name: 'Stickify Weekend Coaching Boss',
    tag: 'Sat Stickify',
    wallTop: '#131024',
    wallBottom: '#080712',
    boardBg: '#1b1736',
    boardEdge: '#110e24',
    frameOuter: '#312e81',
    frameInner: '#818cf8',
    boardText: '#f8fafc',
    boardMuted: '#c7d2fe',
    inkColor: '#f8fafc',
    accentA: '#f59e0b',
    accentB: '#a78bfa',
    accentOk: '#34d399',
    accentBreak: '#fb7185',
    isLight: false,
    prop: 'gradcap',
  },
];

let canvasEl = null;
let ctx = null;
let rafId = null;
let isOpen = false;
let currentThemeIdx = new Date().getDay() % DAILY_CLASSROOMS.length;
let openedAt = 0;
let smoothPointerY = null;
let speechState = { active: false, text: '' };
let lastDataGetter = () => ({ overview: null, stats: { solvedToday: 0, solvedWeek: 0 } });
let onSceneMetaChange = () => {};

function getDailyThemeIndex() {
  return new Date().getDay() % DAILY_CLASSROOMS.length;
}

function activeTheme() {
  return DAILY_CLASSROOMS[currentThemeIdx] || DAILY_CLASSROOMS[0];
}

function buildBoardRows(overview) {
  const cards = overview?.cards || [];
  const bw = overview?.breakWindow;
  const rows = [];
  let breakAdded = false;
  let lunchAdded = false;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  cards.forEach((c) => {
    const startMin = Number.isFinite(c.startMin) ? c.startMin : null;
    if (!lunchAdded && cards.some((x) => Number.isFinite(x.startMin) && x.startMin < 14 * 60) && startMin !== null && startMin >= 15 * 60) {
      rows.push({
        id: 'lunch_nsdr',
        isBreak: true,
        subjectTag: 'Break',
        doodle: 'nap',
        title: 'Lunch & Afternoon NSDR Rest',
        desc: '90m phone-free nap / recharge',
        timeRange: '2:00 PM – 3:30 PM',
        isNow: nowMin >= 14 * 60 && nowMin < 15 * 60 + 30,
        done: false,
      });
      lunchAdded = true;
    }
    if (bw?.enabled && !breakAdded && startMin !== null && startMin >= bw.endMin) {
      rows.push({
        id: 'dinner_break',
        isBreak: true,
        subjectTag: 'Break',
        doodle: 'food',
        title: 'Dinner & Rest Break',
        desc: 'Protected food time (no notes while chewing)',
        timeRange: bw.range,
        isNow: Boolean(bw.isNow),
        done: false,
      });
      breakAdded = true;
    }
    const low = String(c.subjectTag || '').toLowerCase();
    rows.push({
      id: c.id,
      isBreak: false,
      subjectTag: c.subjectTag,
      doodle: low.includes('phy') ? 'bolt' : low.includes('chem') ? 'flask' : low.includes('math') ? 'sigma' : 'moon',
      title: `${c.subjectTag}: ${c.title}`,
      desc: c.desc,
      timeRange: c.timeRange || `${c.minutes}m`,
      minutes: c.minutes,
      isNow: Boolean(c.isNow),
      done: Boolean(c.done),
    });
  });

  if (bw?.enabled && !breakAdded) {
    rows.push({
      id: 'dinner_break',
      isBreak: true,
      subjectTag: 'Break',
      doodle: 'food',
      title: 'Dinner & Rest Break',
      desc: 'Protected food time (no notes while chewing)',
      timeRange: bw.range,
      isNow: Boolean(bw.isNow),
      done: false,
    });
  }
  return rows;
}

function detectComicCue(text = '') {
  const s = String(text || '').toLowerCase();
  if (/reel|netflix|scroll|phone|distract|bed-rot|excuse/.test(s)) return 'nophone';
  if (/water|hydrate|sip|300/.test(s)) return 'water';
  if (/dopamine|xp|bonus|micro-win|tiny|spark/.test(s)) return 'dopamine';
  if (/sleep|night|dream|nap|recharge/.test(s)) return 'sleep';
  if (/physics|boss|vector|calculus/.test(s)) return 'bolt';
  if (/chemistry|atom|mole/.test(s)) return 'flask';
  if (/maths|formula|narnia|blank-sheet/.test(s)) return 'sigma';
  return 'idea';
}

function choosePointedRowIndex(rows, t) {
  if (!rows.length) return -1;
  const spoken = String(speechState.text || '').toLowerCase();
  if (speechState.active && spoken) {
    if (/physics|vector|calculus|unit|dimension|boss/.test(spoken)) {
      const idx = rows.findIndex((r) => /phy/i.test(r.subjectTag));
      if (idx >= 0) return idx;
    }
    if (/chemistry|mole|atom|cardio/.test(spoken)) {
      const idx = rows.findIndex((r) => /chem/i.test(r.subjectTag));
      if (idx >= 0) return idx;
    }
    if (/maths|narnia|sets|log|modulus|straight/.test(spoken)) {
      const idx = rows.findIndex((r) => /math/i.test(r.subjectTag));
      if (idx >= 0) return idx;
    }
    if (/lunch|nsdr|nap/.test(spoken)) {
      const idx = rows.findIndex((r) => r.id === 'lunch_nsdr');
      if (idx >= 0) return idx;
    }
    if (/dinner|chewing|break until/.test(spoken)) {
      const idx = rows.findIndex((r) => r.id === 'dinner_break');
      if (idx >= 0) return idx;
    }
    if (/coaching|sleep|bed|overnight|prereq/.test(spoken)) {
      const idx = rows.findIndex((r) => /coach|rev/i.test(r.subjectTag));
      if (idx >= 0) return idx;
    }
  }
  const nowIdx = rows.findIndex((r) => r.isNow);
  if (nowIdx >= 0 && !speechState.active) return nowIdx;

  const sweepPool = rows.map((r, i) => ({ r, i })).filter(({ r }) => !r.done);
  const targetPool = sweepPool.length ? sweepPool : rows.map((r, i) => ({ r, i }));
  return targetPool[Math.floor(t / 3.0) % targetPool.length].i;
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBackdrop(w, h, theme) {
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, theme.wallTop);
  wall.addColorStop(1, theme.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  // Comic faint notebook dot pattern on wall
  ctx.fillStyle = theme.isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(248, 250, 252, 0.06)';
  for (let x = 18; x < w; x += 26) {
    for (let y = 18; y < h; y += 26) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Ground line for stick figure feet
  ctx.strokeStyle = theme.isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(248, 250, 252, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, h - 22);
  ctx.lineTo(w - 14, h - 22);
  ctx.stroke();
}

function drawComicBubble(cx, cy, cue, theme, t) {
  const bob = Math.sin(t * 3.4) * 3;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // Comic thought bubble outline
  ctx.fillStyle = theme.isLight ? '#ffffff' : '#1e293b';
  ctx.strokeStyle = theme.inkColor;
  ctx.lineWidth = 2.4;
  drawRoundedRect(-30, -24, 60, 42, 16);
  ctx.fill();
  ctx.stroke();

  // Two small comic thought dots
  ctx.beginPath();
  ctx.arc(-8, 24, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 34, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
  if (cue === 'nophone') {
    ctx.fillText('📱', 0, -3);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, -15);
    ctx.lineTo(13, 9);
    ctx.stroke();
  } else if (cue === 'water') {
    ctx.fillText('💧', 0, -2);
  } else if (cue === 'dopamine') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('⚡XP', 0, -2);
  } else if (cue === 'sleep') {
    ctx.fillStyle = '#a78bfa';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText('Zzz', 0, -2);
  } else if (cue === 'flask') {
    ctx.fillText('🧪', 0, -2);
  } else if (cue === 'sigma') {
    ctx.fillStyle = theme.accentB;
    ctx.fillText('∑ π', 0, -2);
  } else {
    ctx.fillText('💡', 0, -2);
  }
  ctx.restore();
}

function drawStickifyTeacher(tx, footY, scale, theme, t, pointedTarget) {
  const speaking = Boolean(speechState.active);
  const ink = theme.inkColor;
  const bounce = speaking ? Math.abs(Math.sin(t * 5.4)) * 3.5 * scale : Math.sin(t * 2.1) * 1.4 * scale;
  const bodyLean = speaking ? Math.sin(t * 2.7) * 2.5 * scale : 0;

  ctx.save();
  ctx.translate(tx, footY);

  // Subtle floor oval shadow
  ctx.fillStyle = theme.isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const hipX = bodyLean * 0.4;
  const hipY = -58 * scale - bounce;
  const shoulderX = bodyLean;
  const shoulderY = -114 * scale - bounce;
  const headX = bodyLean * 1.2;
  const headY = -146 * scale - bounce;

  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Animated Stick Legs (left foot planted, right foot tapping casually!)
  const footTap = speaking ? Math.max(0, Math.sin(t * 6.2)) * 5 * scale : 0;
  ctx.lineWidth = 4.4 * scale;
  ctx.beginPath();
  // Left leg
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(-12 * scale, -28 * scale, -18 * scale, -2 * scale);
  ctx.lineTo(-27 * scale, -2 * scale); // shoe
  // Right leg
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(14 * scale, -28 * scale, 18 * scale, -2 * scale - footTap);
  ctx.lineTo(29 * scale, -2 * scale - footTap); // shoe
  ctx.stroke();

  // Stick Spine
  ctx.lineWidth = 4.8 * scale;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  // Optional Stickify Tie prop
  if (theme.prop === 'tie') {
    ctx.fillStyle = theme.accentB;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 3 * scale, shoulderY + 4 * scale);
    ctx.lineTo(shoulderX + 3 * scale, shoulderY + 4 * scale);
    ctx.lineTo(shoulderX + 5 * scale, shoulderY + 26 * scale);
    ctx.lineTo(shoulderX, shoulderY + 32 * scale);
    ctx.lineTo(shoulderX - 5 * scale, shoulderY + 26 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Left Arm (holding coffee cup or gesturing expressively!)
  const leftGesture = speaking ? Math.sin(t * 4.4) * 7 * scale : Math.sin(t * 1.6) * 2 * scale;
  const lhX = shoulderX - 34 * scale;
  const lhY = shoulderY + 26 * scale - leftGesture;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.2 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 4 * scale);
  ctx.quadraticCurveTo(shoulderX - 24 * scale, shoulderY + 18 * scale, lhX, lhY);
  ctx.stroke();

  if (theme.prop === 'coffee') {
    ctx.save();
    ctx.translate(lhX, lhY - 4 * scale);
    ctx.fillStyle = theme.accentB;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    drawRoundedRect(-7 * scale, -8 * scale, 14 * scale, 14 * scale, 2 * scale);
    ctx.fill();
    ctx.stroke();
    // tiny steam curl
    ctx.strokeStyle = theme.boardMuted;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2 * scale, -11 * scale);
    ctx.quadraticCurveTo(Math.sin(t * 4) * 3 * scale, -16 * scale, 1 * scale, -21 * scale);
    ctx.stroke();
    ctx.restore();
  }

  // Right Arm + Pointer Stick tracking active row on board!
  const targetLocalX = Math.max(48 * scale, pointedTarget.x - tx);
  const targetLocalY = pointedTarget.y - footY;
  if (smoothPointerY === null) smoothPointerY = targetLocalY;
  smoothPointerY += (targetLocalY - smoothPointerY) * 0.16;

  const rhX = shoulderX + 36 * scale;
  const rhY = shoulderY + 14 * scale + (smoothPointerY - shoulderY) * 0.18 + (speaking ? Math.sin(t * 5.2) * 3 * scale : 0);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.2 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 4 * scale);
  ctx.quadraticCurveTo(shoulderX + 20 * scale, shoulderY + 18 * scale, rhX, rhY);
  ctx.stroke();

  // Stick-figure round hand
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(rhX, rhY, 4 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Pointer Stick extending to Board Task
  const tipX = Math.min(targetLocalX, rhX + 105 * scale);
  const tipY = smoothPointerY;
  ctx.strokeStyle = theme.accentA;
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(rhX, rhY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  ctx.fillStyle = theme.accentB;
  ctx.shadowColor = theme.accentB;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 4 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Classic Stickify Head (big crisp white cartoon circle + bold outline!)
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(speaking ? Math.sin(t * 3.1) * 0.06 : 0);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = theme.isLight ? ink : '#0f172a';
  ctx.lineWidth = 4.2 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, 27 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive Stickify Cartoon Hair Tuft or Prop Hat
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.2 * scale;
  ctx.beginPath();
  ctx.moveTo(-6 * scale, -26 * scale);
  ctx.quadraticCurveTo(-2 * scale, -37 * scale, 4 * scale, -27 * scale);
  ctx.moveTo(1 * scale, -26 * scale);
  ctx.quadraticCurveTo(8 * scale, -35 * scale, 11 * scale, -24 * scale);
  ctx.stroke();

  if (theme.prop === 'headband') {
    ctx.fillStyle = theme.accentA;
    drawRoundedRect(-26 * scale, -18 * scale, 52 * scale, 6 * scale, 3 * scale);
    ctx.fill();
  } else if (theme.prop === 'gradcap') {
    ctx.fillStyle = theme.accentA;
    ctx.beginPath();
    ctx.moveTo(-28 * scale, -24 * scale);
    ctx.lineTo(0, -34 * scale);
    ctx.lineTo(28 * scale, -24 * scale);
    ctx.lineTo(0, -16 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Animated Stickify Cartoon Eyes + Brows + Wink/Blink
  const blink = (t % 3.5) > 3.36;
  const lookX = 2.2 * Math.sin(t * 1.1) * scale;
  const browRaise = speaking ? -2.5 * scale : 0;

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(-14 * scale, -11 * scale + browRaise);
  ctx.quadraticCurveTo(-8 * scale, -15 * scale + browRaise, -3 * scale, -10 * scale + browRaise);
  ctx.moveTo(5 * scale, -10 * scale + browRaise);
  ctx.quadraticCurveTo(10 * scale, -15 * scale + browRaise, 16 * scale, -11 * scale + browRaise);
  ctx.stroke();

  [-8 * scale, 10 * scale].forEach((ex) => {
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - 4 * scale, -3 * scale);
      ctx.lineTo(ex + 4 * scale, -3 * scale);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + lookX, -3 * scale, 3.8 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + lookX + 1.1 * scale, -4.4 * scale, 1.3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  if (theme.prop === 'glasses') {
    ctx.strokeStyle = theme.accentA;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(-8 * scale, -3 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10 * scale, -3 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -3 * scale);
    ctx.lineTo(2 * scale, -3 * scale);
    ctx.stroke();
  }

  // Animated Funny Talking Mouth
  const mouthY = 12 * scale;
  if (speaking) {
    const open = 2 + Math.abs(Math.sin(t * 14.5) * Math.cos(t * 5.8)) * 7;
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.ellipse(2 * scale, mouthY, 7.5 * scale, open * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (open > 4.2) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3 * scale, mouthY - open * 0.65 * scale, 9 * scale, 2.6 * scale);
    }
  } else {
    // Cheeky Stickify grin
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.arc(1 * scale, mouthY - 3 * scale, 8.5 * scale, 0.1 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore(); // end stick head

  // Dynamic Comic Thought Prop next to Stickify Head
  const cue = detectComicCue(speechState.text);
  drawComicBubble(headX - 48 * scale, headY - 32 * scale, cue, theme, t);

  ctx.restore();

  // Top-Left Stickify Voice Badge
  ctx.save();
  const badgeBg = speaking
    ? 'rgba(16, 185, 129, 0.18)'
    : theme.isLight
      ? 'rgba(15, 23, 42, 0.08)'
      : 'rgba(148, 163, 184, 0.14)';
  ctx.fillStyle = badgeBg;
  ctx.strokeStyle = speaking ? '#10b981' : theme.isLight ? 'rgba(15, 23, 42, 0.25)' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.2;
  drawRoundedRect(14, 14, speaking ? 162 : 144, 26, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = speaking ? '#10b981' : theme.boardMuted;
  ctx.beginPath();
  ctx.arc(27, 27, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.isLight ? '#0f172a' : '#f8fafc';
  ctx.textAlign = 'left';
  ctx.font = '700 10px "JetBrains Mono", monospace';
  ctx.fillText(speaking ? 'STICKIFY VOICE LIVE' : 'STICKIFY MENTOR', 37, 30.5);
  ctx.restore();
}

function drawRowDoodleIcon(cx, cy, kind, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  if (kind === 'bolt') ctx.fillText('⚡', cx, cy + 0.5);
  else if (kind === 'flask') ctx.fillText('🧪', cx, cy + 0.5);
  else if (kind === 'sigma') {
    ctx.fillStyle = color;
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.fillText('∑', cx, cy + 0.5);
  } else if (kind === 'nap') ctx.fillText('😴', cx, cy + 0.5);
  else if (kind === 'food') ctx.fillText('🍽️', cx, cy + 0.5);
  else ctx.fillText('🌙', cx, cy + 0.5);
  ctx.restore();
}

function drawClassroomBoard(bx, by, bw, bh, theme, t, overview, stats, rows, pointedIdx) {
  // Board frame shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = theme.frameOuter;
  drawRoundedRect(bx - 7, by - 7, bw + 14, bh + 14, 14);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = theme.frameInner;
  ctx.lineWidth = 2;
  drawRoundedRect(bx - 3, by - 3, bw + 6, bh + 6, 11);
  ctx.stroke();

  const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  bg.addColorStop(0, theme.boardBg);
  bg.addColorStop(1, theme.boardEdge);
  ctx.fillStyle = bg;
  drawRoundedRect(bx, by, bw, bh, 9);
  ctx.fill();

  // Header + Dopamine Meter in top-right of board
  const padX = 18;
  const heading = (overview?.dayLabel || "Today's Study Plan").replace(/\s*\([^)]*\)/, '');
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.accentA;
  ctx.font = '700 16px "Caveat", "Plus Jakarta Sans", cursive';
  ctx.fillText(heading, bx + padX, by + 26);

  const underProgress = Math.min(1, (t - openedAt) * 1.5);
  ctx.strokeStyle = theme.accentA;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx + padX, by + 33);
  ctx.lineTo(bx + padX + Math.min(bw * 0.46, 250) * underProgress, by + 33);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Dopamine XP Progress Bar on board header right
  const doneCount = rows.filter((r) => !r.isBreak && r.done).length;
  const taskTotal = rows.filter((r) => !r.isBreak).length || 4;
  const xpPct = Math.min(1, (doneCount + (stats?.solvedToday || 0) * 0.08) / Math.max(1, taskTotal));

  const barW = 148;
  const barX = bx + bw - barW - 18;
  const barY = by + 16;
  ctx.fillStyle = theme.boardBg === '#ffffff' || theme.boardBg === '#fcfaf3' ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
  drawRoundedRect(barX, barY, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = theme.accentOk;
  drawRoundedRect(barX, barY, Math.max(14, barW * (0.14 + 0.86 * xpPct)), 14, 7);
  ctx.fill();

  ctx.textAlign = 'right';
  ctx.fillStyle = theme.boardMuted;
  ctx.font = '700 10px "JetBrains Mono", monospace';
  const xpText = `⚡ XP • ${doneCount}/${taskTotal} • Qs ${stats?.solvedToday || 0}`;
  ctx.fillText(xpText, bx + bw - 18, by + 46);

  ctx.textAlign = 'left';
  const stepHint = bw < 420
    ? '1. Reset 2m  ->  2. 1st step'
    : '1. Reset phone 2m  ->  2. Tiny 1st step  ->  3. XP';
  const xpWidth = ctx.measureText(xpText).width;
  if (bx + padX + ctx.measureText(stepHint).width < bx + bw - 28 - xpWidth) {
    ctx.fillText(stepHint, bx + padX, by + 46);
  } else {
    ctx.fillText('1. Reset 2m  ->  2. 1st step', bx + padX, by + 46);
  }

  // Task rows
  const listTop = by + 58;
  const listBottom = by + bh - 18;
  const rowCount = Math.max(1, rows.length);
  const gap = Math.min(8, Math.max(4, Math.floor((listBottom - listTop) * 0.025)));
  const rowH = Math.max(32, Math.min(48, (listBottom - listTop - gap * (rowCount - 1)) / rowCount));

  let pointedTarget = { x: bx + 10, y: listTop + rowH / 2 };

  rows.forEach((row, idx) => {
    const ry = listTop + idx * (rowH + gap);
    const rx = bx + 14;
    const rw = bw - 28;
    const isPointed = idx === pointedIdx;
    const lightBoard = theme.boardBg === '#ffffff' || theme.boardBg === '#fcfaf3';

    if (isPointed) {
      pointedTarget = { x: rx + 4, y: ry + rowH * 0.5 };
      ctx.save();
      ctx.fillStyle = row.isBreak
        ? 'rgba(225, 29, 72, 0.11)'
        : lightBoard
          ? 'rgba(217, 119, 6, 0.11)'
          : 'rgba(250, 204, 21, 0.14)';
      ctx.strokeStyle = row.isBreak ? theme.accentBreak : theme.accentA;
      ctx.lineWidth = 1.8;
      drawRoundedRect(rx, ry, rw, rowH, 9);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = lightBoard ? 'rgba(15, 23, 42, 0.04)' : 'rgba(255, 255, 255, 0.045)';
      drawRoundedRect(rx, ry, rw, rowH, 9);
      ctx.fill();
    }

    // Mini Stickify icon + Checkbox
    const cx = rx + 16;
    const cy = ry + rowH * 0.5;
    if (row.isBreak) {
      drawRowDoodleIcon(cx, cy, row.doodle, theme.accentBreak);
    } else {
      ctx.strokeStyle = row.done ? theme.accentOk : isPointed ? theme.accentA : theme.boardMuted;
      ctx.lineWidth = 1.8;
      drawRoundedRect(cx - 7, cy - 7, 14, 14, 4);
      ctx.stroke();
      if (row.done) {
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy);
        ctx.lineTo(cx - 1, cy + 3.5);
        ctx.lineTo(cx + 4.5, cy - 3.5);
        ctx.strokeStyle = theme.accentOk;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else {
        drawRowDoodleIcon(rx + 36, cy, row.doodle, theme.accentB);
      }
    }

    ctx.textAlign = 'left';
    const textX = row.isBreak ? rx + 34 : rx + 50;
    const maxTitleW = rw - 175;
    let label = row.title;
    ctx.font = '700 12.2px "Plus Jakarta Sans", sans-serif';
    while (ctx.measureText(label).width > maxTitleW && label.length > 10) {
      label = `${label.slice(0, -4)}...`;
    }
    ctx.fillStyle = row.done ? theme.accentOk : row.isBreak ? theme.accentBreak : theme.boardText;
    ctx.fillText(label, textX, ry + rowH * 0.42);

    let sub = row.desc || '';
    ctx.font = '500 10.2px "Plus Jakarta Sans", sans-serif';
    const maxSubW = rw - 72;
    while (ctx.measureText(sub).width > maxSubW && sub.length > 12) {
      sub = `${sub.slice(0, -4)}...`;
    }
    ctx.fillStyle = theme.boardMuted;
    ctx.fillText(sub, textX, ry + rowH * 0.77);

    ctx.textAlign = 'right';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = row.isNow ? theme.accentA : theme.boardMuted;
    ctx.fillText(row.timeRange, rx + rw - 12, ry + rowH * 0.42);
  });

  // Tray at bottom
  const trayY = by + bh + 1;
  ctx.fillStyle = theme.frameInner;
  drawRoundedRect(bx + 26, trayY, bw - 52, 6, 3);
  ctx.fill();

  return pointedTarget;
}

function renderFrame() {
  if (!isOpen || !canvasEl || !ctx) return;
  const rect = canvasEl.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(460, Math.round(rect.width));
  const h = Math.max(280, Math.round(rect.height));
  if (canvasEl.width !== Math.floor(w * dpr) || canvasEl.height !== Math.floor(h * dpr)) {
    canvasEl.width = Math.floor(w * dpr);
    canvasEl.height = Math.floor(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const t = performance.now() / 1000;
  const theme = activeTheme();
  const { overview, stats } = lastDataGetter();
  const rows = buildBoardRows(overview);
  const pointedIdx = choosePointedRowIndex(rows, t);

  drawBackdrop(w, h, theme);

  const teacherW = Math.max(180, Math.min(235, w * 0.27));
  const bx = teacherW + 10;
  const by = 18;
  const bw = Math.max(260, w - bx - 18);
  const bh = Math.max(220, h - 44);

  const pointedTarget = drawClassroomBoard(bx, by, bw, bh, theme, t, overview, stats, rows, pointedIdx);
  const scale = Math.max(0.75, Math.min(1.08, h / 370));
  drawStickifyTeacher(teacherW * 0.49, h - 22, scale, theme, t, pointedTarget);

  rafId = requestAnimationFrame(renderFrame);
}

export function initScheduleVisualizer({ canvas, getData, onSceneChange }) {
  canvasEl = canvas;
  ctx = canvas?.getContext('2d') || null;
  if (getData) lastDataGetter = getData;
  if (onSceneChange) onSceneMetaChange = onSceneChange;
}

export function setVisualSpeechState({ active = false, text = '' } = {}) {
  speechState.active = Boolean(active);
  if (typeof text === 'string') speechState.text = text;
}

export function openFreshVisualScene() {
  currentThemeIdx = getDailyThemeIndex();
  smoothPointerY = null;
  openedAt = performance.now() / 1000;
  isOpen = true;
  const meta = activeTheme();
  onSceneMetaChange(meta);
  if (!rafId && canvasEl) {
    rafId = requestAnimationFrame(renderFrame);
  }
  return meta;
}

export function openNextVisualScene() {
  currentThemeIdx = (currentThemeIdx + 1) % DAILY_CLASSROOMS.length;
  smoothPointerY = null;
  openedAt = performance.now() / 1000;
  isOpen = true;
  const meta = activeTheme();
  onSceneMetaChange(meta);
  if (!rafId && canvasEl) {
    rafId = requestAnimationFrame(renderFrame);
  }
  return meta;
}

export function closeVisualScene() {
  isOpen = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export function isVisualSceneOpen() {
  return isOpen;
}
