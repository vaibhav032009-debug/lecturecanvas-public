const VOICE_ALERTS_KEY = 'lecturecanvas_public:v1:voiceAlerts';
const VOICE_CHOICE_KEY = 'lecturecanvas_public:v1:voiceChoiceV2';
const VOICE_NAME_KEY = 'lecturecanvas_public:v1:voiceNameV2';
const TAB_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const UNIVERSAL_PREP_TIPS = [
  'Follow the one-day, seven-day, and fifteen-day recall rhythm. Twenty quiet minutes of spaced review saves four panicked hours later.',
  'Keep logging silly slips in your Mistake Log — catching a pattern today hands you free bonus marks in real exams.',
  'Clean core textbook examples before diving into boss-level problems. Skipping basics just to look fast only backfires later.',
  'Keep 300 milliliters of water on your desk, take a real ten-minute phone-free walk between blocks, and test yourself on a blank sheet before closing any chapter.',
  'Put a full night of sleep between tough study and heavy revision. Keep late-night review light and recall for fifteen minutes in the morning.',
  'Dopamine Loading trick: sit with zero phone or Reels for two quiet minutes before starting, then solve just one tiny problem to spark effortless momentum.',
  'Stay aligned with your current classes alongside clearing backlog so you never fall behind while catching up.',
];

const OFF_TRACK_WARNINGS = [
  'Hey, sneaky tab switch spotted — close distractions and come back to your desk.',
  'Uh-oh, drifting off track already? Whatever you opened can wait until the break.',
  'Nice try, but break time has not started yet — finish this block first, then chill.',
  'Put the distraction down and get back to the board before inertia steals the whole hour.',
];

const MALE_VOICE_HINTS = [
  'guy',
  'ryan',
  'prabhat',
  'christopher',
  'eric',
  'steffan',
  'andrew',
  'brian',
  'david',
  'mark',
  'george',
  'daniel',
  'liam',
  'william',
  'mitchell',
  'connor',
  'thomas',
  'roger',
  'sam',
  'male',
];

const FEMALE_VOICE_HINTS = [
  'zira',
  'jenny',
  'aria',
  'hazel',
  'libby',
  'sonia',
  'neerja',
  'ava',
  'emma',
  'michelle',
  'clara',
  'natasha',
  'female',
];

const voiceState = {
  paused: false, // Always active on site open until user pauses it
  rate: 1.0,
  voiceURI: '',
  voiceName: '',
  speaking: false,
  isWarning: false,
  lastCaption: '',
  lastAwayAlertAt: 0,
  awaySince: 0,
  lastActivityAt: Date.now(),
  idleWarned: false,
  offTrackCount: 0,
  tipIdx: 0,
  warnIdx: 0,
  pendingBootSpeech: false,
};

let firedAlerts = {};
let hooks = {
  getOverview: () => null,
  getPracticeStats: () => ({ solvedToday: 0, solvedWeek: 0, weeklyGoal: 75 }),
  getTrackTips: () => [],
  getStudentName: () => '',
  isTimerRunning: () => false,
  isLectureOngoing: () => false,
  showToast: () => {},
  onStateChange: () => {},
  onCaptionChange: () => {},
  onVoicesReady: () => {},
  onVisualTrigger: () => {},
};
let monitorInterval = null;
let focusPollInterval = null;
let captionHideTimer = null;
let speakDelayTimer = null;
let guidedBreakTimer = null;
let speakSeq = 0;
let audioCtx = null;
let bootTimestamp = Date.now();
let awayRepeatCount = 0;
let voiceChannel = null;
let lectureActiveSince = 0;
let lectureHydrationPrompted = false;

function todayStamp() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadVoicePrefs() {
  try {
    const savedUri = localStorage.getItem(VOICE_CHOICE_KEY);
    if (savedUri) voiceState.voiceURI = savedUri;
    const savedName = localStorage.getItem(VOICE_NAME_KEY);
    if (savedName) voiceState.voiceName = savedName;
    const rawAlerts = localStorage.getItem(VOICE_ALERTS_KEY);
    if (rawAlerts) {
      const parsed = JSON.parse(rawAlerts);
      if (parsed && parsed.date === todayStamp()) {
        firedAlerts = parsed.keys || {};
      }
    }
  } catch {
    // ignore
  }
}

function markAlertFired(key) {
  firedAlerts[key] = true;
  try {
    localStorage.setItem(
      VOICE_ALERTS_KEY,
      JSON.stringify({ date: todayStamp(), keys: firedAlerts }),
    );
  } catch {
    // ignore
  }
}

function hasSpeech() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

export function listEnglishVoices() {
  if (!hasSpeech()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  const en = all.filter((v) => String(v.lang || '').toLowerCase().startsWith('en'));
  const score = (v) => {
    const name = `${v.name} ${v.voiceURI}`.toLowerCase();
    let s = 0;
    if (name.includes('brian') && name.includes('multilingual')) s += 300;
    else if (name.includes('brian')) s += 180;
    if (name.includes('natural')) s += 40;
    if (name.includes('online')) s += 20;
    if (MALE_VOICE_HINTS.some((h) => name.includes(h))) s += 30;
    if (FEMALE_VOICE_HINTS.some((h) => name.includes(h))) s -= 25;
    if (String(v.lang).toLowerCase() === 'en-in') s += 10;
    if (String(v.lang).toLowerCase() === 'en-gb') s += 6;
    if (String(v.lang).toLowerCase() === 'en-us') s += 5;
    return s;
  };
  return [...en].sort((a, b) => score(b) - score(a));
}

function pickSelectedVoice() {
  const voices = listEnglishVoices();
  if (!voices.length) return null;
  if (voiceState.voiceURI) {
    const match = voices.find((v) => v.voiceURI === voiceState.voiceURI);
    if (match) return match;
  }
  if (voiceState.voiceName) {
    const byName = voices.find((v) => v.name === voiceState.voiceName);
    if (byName) return byName;
  }
  return voices[0];
}

export function getActiveVoiceName() {
  const v = pickSelectedVoice();
  if (!v) return 'Default Voice';
  return v.name
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s+Online.*$/i, '')
    .replace(/\s*-\s*English.*$/i, '')
    .trim();
}

export function setVoiceByURI(uri, { announce = true } = {}) {
  const voices = listEnglishVoices();
  const chosen = voices.find((v) => v.voiceURI === uri) || null;
  voiceState.voiceURI = uri || '';
  voiceState.voiceName = chosen?.name || '';
  try {
    if (voiceState.voiceURI) localStorage.setItem(VOICE_CHOICE_KEY, voiceState.voiceURI);
    else localStorage.removeItem(VOICE_CHOICE_KEY);
    if (voiceState.voiceName) localStorage.setItem(VOICE_NAME_KEY, voiceState.voiceName);
    else localStorage.removeItem(VOICE_NAME_KEY);
  } catch {
    // ignore
  }
  try {
    voiceChannel?.postMessage({
      type: 'voice-choice',
      sender: TAB_ID,
      voiceURI: voiceState.voiceURI,
      voiceName: voiceState.voiceName,
    });
  } catch {
    // ignore
  }
  hooks.onStateChange?.(getVoiceCoachState());
  if (announce) {
    if (voiceState.paused) voiceState.paused = false;
    speakText(`Switched to ${getActiveVoiceName()}. Whenever you're ready, let's get back to work.`, {
      force: true,
      interrupt: true,
    });
  }
}

export function cycleVoice() {
  const voices = listEnglishVoices();
  if (!voices.length) {
    hooks.showToast('Only default system voice is available in this browser');
    return;
  }
  const cur = pickSelectedVoice();
  const idx = cur ? voices.findIndex((v) => v.voiceURI === cur.voiceURI) : -1;
  const next = voices[(idx + 1) % voices.length];
  setVoiceByURI(next.voiceURI, { announce: true });
}

function playWarningChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    [660, 520].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.13);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.14);
    });
  } catch {
    // ignore audio block
  }
}

function notifyDesktop(title, body) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    new window.Notification(title, { body, silent: false });
  } catch {
    // ignore
  }
}

function latexToSpokenEnglish(text) {
  return String(text || '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1')
    .replace(/\\vec\{([^}]+)\}/g, 'vector $1')
    .replace(/\\hat\{([^}]+)\}/g, 'unit vector $1')
    .replace(/\\cdot/g, ' dot ')
    .replace(/\\times/g, ' cross ')
    .replace(/\\theta/g, ' theta ')
    .replace(/\\alpha/g, ' alpha ')
    .replace(/\\pi/g, ' pi ')
    .replace(/\\propto/g, ' proportional to ')
    .replace(/\\approx/g, ' approximately ')
    .replace(/\\neq/g, ' not equal to ')
    .replace(/\\le/g, ' less than or equal to ')
    .replace(/\\ge/g, ' greater than or equal to ')
    .replace(/\\rightarrow|\\Rightarrow/g, ' gives ')
    .replace(/\$\$?/g, ' ')
    .replace(/\\[()[\]{}]/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/[*_`#>|•☕🎯🟢⏭📌🔖▶💡🗣️🔊🔇⚠️]/g, ' ')
    .replace(/\[(\d{1,2}:\d{2}(?::\d{2})?)\]/g, 'at $1')
    .replace(/\s+/g, ' ')
    .trim();
}

function setCaption(text, active, isWarning = false, spokenChunk = '') {
  clearTimeout(captionHideTimer);
  voiceState.speaking = active;
  voiceState.isWarning = Boolean(isWarning);
  voiceState.lastCaption = text;
  hooks.onCaptionChange?.({ text, active, isWarning, spokenChunk: spokenChunk || text });
  hooks.onStateChange?.(getVoiceCoachState());
  if (!active && text) {
    captionHideTimer = setTimeout(() => {
      if (!voiceState.speaking) {
        voiceState.isWarning = false;
        hooks.onCaptionChange?.({ text: '', active: false, isWarning: false, spokenChunk: '' });
      }
    }, isWarning ? 5200 : 3600);
  }
}

let chunkWatchdogTimer = null;

function clearSpeakDelay() {
  if (speakDelayTimer) {
    clearTimeout(speakDelayTimer);
    speakDelayTimer = null;
  }
  if (chunkWatchdogTimer) {
    clearTimeout(chunkWatchdogTimer);
    chunkWatchdogTimer = null;
  }
}

function splitIntoSpeechChunks(fullText, maxLen = 175) {
  const clean = String(fullText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?])\s+(?=[A-Za-z0-9"'])/);
  const chunks = [];
  let buf = '';

  const pushWrapped = (piece) => {
    if (piece.length <= maxLen) {
      chunks.push(piece);
      return;
    }
    const subParts = piece.split(/(?<=[,;—])\s+/);
    let subBuf = '';
    for (const sp of subParts) {
      if (!subBuf) {
        subBuf = sp;
      } else if (subBuf.length + 1 + sp.length <= maxLen) {
        subBuf += ` ${sp}`;
      } else {
        chunks.push(subBuf);
        subBuf = sp;
      }
    }
    if (subBuf) {
      while (subBuf.length > maxLen) {
        const cut = subBuf.lastIndexOf(' ', maxLen);
        const idx = cut > 40 ? cut : maxLen;
        chunks.push(subBuf.slice(0, idx).trim());
        subBuf = subBuf.slice(idx).trim();
      }
      if (subBuf) chunks.push(subBuf);
    }
  };

  for (const s of sentences) {
    if (!s) continue;
    if (!buf) {
      if (s.length <= maxLen) buf = s;
      else pushWrapped(s);
    } else if (buf.length + 1 + s.length <= maxLen) {
      buf += ` ${s}`;
    } else {
      chunks.push(buf);
      if (s.length <= maxLen) buf = s;
      else {
        pushWrapped(s);
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.filter(Boolean);
}

function stopLocalSpeechSynthesis() {
  if (!hasSpeech()) return;
  window.__lcActiveUtterance = null;
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function stopSpeaking() {
  speakSeq += 1;
  voiceState.pendingBootSpeech = false;
  clearSpeakDelay();
  stopLocalSpeechSynthesis();
  setCaption('', false, false, '');
}

export function speakText(rawText, { force = false, interrupt = true, isWarning = false } = {}) {
  const text = latexToSpokenEnglish(rawText);
  if (!text) return false;
  if (voiceState.paused && !force) return false;
  clearSpeakDelay();
  const seq = ++speakSeq;

  // Claim single-speaker ownership across open LectureCanvas tabs so two tabs never talk over each other
  try {
    voiceChannel?.postMessage({ type: 'claim-speech', sender: TAB_ID });
  } catch {
    // ignore
  }

  if (!hasSpeech()) {
    setCaption(text, false, isWarning, text);
    hooks.showToast(text);
    return false;
  }

  const chunks = splitIntoSpeechChunks(text, 175);
  if (!chunks.length) return false;

  try {
    const isBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
    if (interrupt && isBusy) {
      window.speechSynthesis.cancel();
    }

    let chunkIdx = 0;

    const speakNextChunk = () => {
      clearTimeout(chunkWatchdogTimer);
      chunkWatchdogTimer = null;

      if (seq !== speakSeq || (voiceState.paused && !force)) {
        window.__lcActiveUtterance = null;
        return;
      }

      if (chunkIdx >= chunks.length) {
        window.__lcActiveUtterance = null;
        setCaption(text, false, isWarning, '');
        return;
      }

      const chunk = chunks[chunkIdx];
      const utter = new window.SpeechSynthesisUtterance(chunk);
      const voice = pickSelectedVoice();
      if (voice) {
        utter.voice = voice;
        if (!voiceState.voiceURI && voice.voiceURI) {
          voiceState.voiceURI = voice.voiceURI;
          voiceState.voiceName = voice.name;
        }
      }
      utter.lang = voice?.lang || 'en-US';
      utter.rate = voiceState.rate || 1.0;
      utter.pitch = 0.96;

      // Prevent Chromium GC from dropping active SpeechSynthesisUtterance handlers mid-speech
      window.__lcActiveUtterance = utter;

      let settled = false;
      const advance = (hadError = false) => {
        if (settled) return;
        settled = true;
        clearTimeout(chunkWatchdogTimer);
        chunkWatchdogTimer = null;
        if (window.__lcActiveUtterance === utter) window.__lcActiveUtterance = null;
        if (seq !== speakSeq || (voiceState.paused && !force)) return;
        chunkIdx += 1;
        if (hadError && chunkIdx >= chunks.length) {
          setCaption(text, false, isWarning, '');
          return;
        }
        // Small gap prevents Chromium neural TTS buffer saturation across consecutive chunks
        speakDelayTimer = setTimeout(() => {
          speakDelayTimer = null;
          speakNextChunk();
        }, 35);
      };

      utter.onstart = () => {
        if (seq !== speakSeq) return;
        voiceState.pendingBootSpeech = false;
        setCaption(text, true, isWarning, chunk);
      };
      utter.onend = () => advance(false);
      utter.onerror = (ev) => {
        const errCode = ev?.error || '';
        if (errCode === 'not-allowed') {
          settled = true;
          clearTimeout(chunkWatchdogTimer);
          window.__lcActiveUtterance = null;
          voiceState.pendingBootSpeech = true;
          if (seq === speakSeq) setCaption(text, false, isWarning, '');
          return;
        }
        if (errCode === 'canceled' || errCode === 'interrupted') {
          if (seq !== speakSeq) return;
        }
        // Recover cleanly by stepping to next chunk instead of crashing the whole monologue
        advance(true);
      };

      // Watchdog prevents silent Edge Online TTS hangs from locking the speech state forever
      chunkWatchdogTimer = setTimeout(() => advance(true), 16000);

      setCaption(text, true, isWarning, chunk);
      window.speechSynthesis.speak(utter);
    };

    // When interrupting active speech in a visible tab, give Chromium ~45ms after cancel() so utter.voice sticks
    if (interrupt && isBusy && document.visibilityState === 'visible') {
      speakDelayTimer = setTimeout(() => {
        speakDelayTimer = null;
        speakNextChunk();
      }, 45);
    } else {
      speakNextChunk();
    }
    return true;
  } catch {
    setCaption(text, false, isWarning, '');
    return false;
  }
}

const FUNNY_SCHOOL_OFF_OPENERS = [
  "School's off today, which kills your favorite excuse! Quick dopamine reset first: two phone-free minutes so books beat six-second Reels.",
  "No school today! Don't start with a scary three-hour fantasy — just do the very first problem cleanly to spark that Stickify dopamine momentum.",
  "Day off alert! Think of today as free bonus XP — zero morning uniform, and a tiny first step beats hours of fake planning.",
];

const FUNNY_REGULAR_OPENERS = [
  "Alright legend, huddle up! Put the phone away for two quiet minutes so studying actually feels weirdly addictive.",
  "Okay, Stickify briefing time! Start absurdly small on step one, collect the first checkmark XP, and let momentum carry the rest.",
  "Grab some water and your dignity — here's how we're farming easy dopamine XP across today's board without burning out.",
];

function funnySubjectPitch(card, idx) {
  const tag = String(card.subjectTag || '').toLowerCase();
  const timing = card.startClock
    ? `${speakClockForSpeech(card.startClock)} to ${speakClockForSpeech(card.endClock)}`
    : `${card.minutes} minutes`;
  const title = card.title || card.subtitle || card.subjectTag;

  if (tag.includes('phy')) {
    return `Block ${idx + 1}: Physics from ${timing}, on ${title}. Fighting the toughest boss first while your brain battery is still green.`;
  }
  if (tag.includes('chem')) {
    return `Block ${idx + 1}: Chemistry from ${timing}, covering ${title}. Yes, counting invisible atoms is officially today's cardio.`;
  }
  if (tag.includes('math')) {
    return `Block ${idx + 1}: Maths from ${timing}, drilling ${title}. Finish with fifteen minutes of blank-sheet recall so formulas don't vanish into Narnia.`;
  }
  return `Block ${idx + 1}: ${card.subjectTag} from ${timing}, doing ${title}. Keep it light before sleep so overnight memory magic kicks in.`;
}

function clearGuidedBreakTimer() {
  if (guidedBreakTimer) {
    clearTimeout(guidedBreakTimer);
    guidedBreakTimer = null;
  }
}

function speakClockForSpeech(clockStr = '') {
  return String(clockStr).replace(':00 ', ' ').trim();
}

export function buildDailyBriefingText({ includeAllRemaining = true } = {}) {
  const overview = hooks.getOverview?.();
  const stats = hooks.getPracticeStats?.() || { solvedToday: 0, solvedWeek: 0, weeklyGoal: 75 };
  const pool = activePrepTips();
  const prepTip = pool[voiceState.tipIdx % pool.length];
  const studentName = String(hooks.getStudentName?.() || '').trim();
  const greetName = studentName ? ` ${studentName}` : '';
  if (!overview) {
    return `Alright${greetName}, your study canvas is open. Pour some water, ditch distractions, and ${prepTip}`;
  }

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const bw = overview.breakWindow;
  const pending = overview.cards.filter((c) => !c.done);
  const doneCount = overview.cards.length - pending.length;
  const liveCard = overview.cards.find((c) => !c.done && c.isNow);

  const isSchoolOff = /day off|school off|full day/i.test(overview.dayLabel || '') || /day off|school off/i.test(overview.badge || '');
  const openerPool = isSchoolOff ? FUNNY_SCHOOL_OFF_OPENERS : FUNNY_REGULAR_OPENERS;
  const opener = openerPool[(voiceState.tipIdx + now.getDate()) % openerPool.length];
  const parts = [studentName ? `Hey ${studentName} — ${opener.charAt(0).toLowerCase()}${opener.slice(1)}` : opener];

  if (bw?.isNow) {
    const nextAfterBreak = pending.find((c) => Number.isFinite(c.startMin) && c.startMin >= bw.endMin) || pending[0];
    parts.push(
      `Good news — right now is your dinner break until ${speakClockForSpeech(bw.endStr)}. Drop the pen and eat like a normal human, no notes while chewing.`,
    );
    if (nextAfterBreak) {
      parts.push(
        `Right after dinner at ${speakClockForSpeech(nextAfterBreak.startClock)}, we jump into ${nextAfterBreak.subjectTag}: ${nextAfterBreak.title} for ${nextAfterBreak.minutes} minutes.`,
      );
    }
  } else if (liveCard) {
    parts.push(
      `Right this minute we are live in ${liveCard.subjectTag} until ${speakClockForSpeech(liveCard.endClock)} on ${liveCard.title}. Do fifteen minutes of blank-sheet recall at the end so it actually sticks.`,
    );
  } else if (pending.length) {
    const nextUp = pending.find((c) => Number.isFinite(c.startMin) && c.startMin > nowMin) || pending[0];
    if (Number.isFinite(nextUp.startMin) && nowMin < nextUp.startMin) {
      parts.push(
        `Next up is ${nextUp.subjectTag} at ${speakClockForSpeech(nextUp.startClock)}, just ${nextUp.startMin - nowMin} minutes away — go grab a glass of water first.`,
      );
    } else {
      parts.push(
        `You have ${pending.length} slot${pending.length > 1 ? 's' : ''} left on the board, starting with ${nextUp.subjectTag}: ${nextUp.title}.`,
      );
    }
  } else {
    parts.push(`Wait — every single block on the board is already checked off! Shut the laptop soon and claim your full sleep victory.`);
  }

  if (includeAllRemaining && pending.length) {
    parts.push(`Progress so far: ${doneCount} of ${overview.cards.length} blocks done.`);
    pending.forEach((c, idx) => {
      parts.push(funnySubjectPitch(c, idx));
    });
    if (isSchoolOff) {
      parts.push(`Also guard that two to three-thirty lunch rest — naps are officially scientific anti-burnout gear today.`);
    }
  }

  const weeklyGoal = stats.weeklyGoal || 75;
  parts.push(
    `Scoreboard check: ${stats.solvedToday} problems solved today, and ${stats.solvedWeek} out of ${weeklyGoal} this week. Remember, scrolling Reels does not count as revision! ${prepTip}`,
  );
  return parts.join(' ');
}

function activePrepTips() {
  const custom = hooks.getTrackTips?.();
  return Array.isArray(custom) && custom.length ? [...custom, ...UNIVERSAL_PREP_TIPS] : UNIVERSAL_PREP_TIPS;
}

export function speakTodayBriefing() {
  if (voiceState.paused) {
    voiceState.paused = false;
    hooks.onStateChange?.(getVoiceCoachState());
  }
  hooks.onVisualTrigger?.("Today's Schedule Visual");
  return speakText(buildDailyBriefingText({ includeAllRemaining: true }), { force: true, interrupt: true });
}

export function speakPrepTip() {
  if (voiceState.paused) {
    voiceState.paused = false;
    hooks.onStateChange?.(getVoiceCoachState());
  }
  hooks.onVisualTrigger?.('Smart Study Tip Visual');
  const pool = activePrepTips();
  const tip = pool[voiceState.tipIdx % pool.length];
  voiceState.tipIdx += 1;
  return speakText(tip, { force: true, interrupt: true });
}

export function speakAiAnswer(replyText) {
  if (voiceState.paused) return false;
  let cleaned = latexToSpokenEnglish(replyText);
  if (!cleaned) return false;
  if (cleaned.length > 780) {
    cleaned = `${cleaned.slice(0, 760)}. Check the AI chat panel for the rest of the written steps.`;
  }
  return speakText(cleaned, { interrupt: true });
}

export function toggleVoicePause() {
  voiceState.paused = !voiceState.paused;
  if (voiceState.paused) {
    clearGuidedBreakTimer();
    stopSpeaking();
    hooks.showToast('Voice Coach paused');
  } else {
    hooks.onStateChange?.(getVoiceCoachState());
    speakText("Voice Coach is back on. Let's stay locked in.", { force: true });
  }
  hooks.onStateChange?.(getVoiceCoachState());
  return voiceState.paused;
}

export function getVoiceCoachState() {
  return { ...voiceState };
}

function triggerOffTrackLeaveWarning(reason = 'tab') {
  if (voiceState.paused) return;
  if (Date.now() - bootTimestamp < 2000) return;
  const now = Date.now();
  if (!voiceState.awaySince) {
    voiceState.awaySince = now;
    awayRepeatCount = 0;
  }
  if (now - voiceState.lastAwayAlertAt < 12000) return;
  voiceState.lastAwayAlertAt = now;
  voiceState.offTrackCount += 1;

  const line = OFF_TRACK_WARNINGS[voiceState.warnIdx % OFF_TRACK_WARNINGS.length];
  voiceState.warnIdx += 1;
  playWarningChime();
  speakText(line, { interrupt: true, isWarning: true });
  notifyDesktop('⚠️ Stay on Track', line);
}

function triggerReturnWarning() {
  if (!voiceState.awaySince) return;
  const awaySec = Math.max(1, Math.round((Date.now() - voiceState.awaySince) / 1000));
  voiceState.awaySince = 0;
  awayRepeatCount = 0;
  if (voiceState.paused) return;
  if (awaySec >= 3) {
    const overview = hooks.getOverview?.();
    const liveCard = overview?.cards?.find((c) => !c.done && c.isNow);
    const target = liveCard ? `${liveCard.subjectTag}: ${liveCard.title}` : 'your study canvas';
    const msg = `Welcome back — you drifted away for ${awaySec} seconds. Let's get right back into ${target}.`;
    playWarningChime();
    speakText(msg, { interrupt: true, isWarning: true });
    hooks.showToast(`⚠️ Back after ${awaySec}s away — keep focus locked on ${target}`);
  }
}

function checkScheduleTimeliness() {
  if (voiceState.paused) return;
  const overview = hooks.getOverview?.();
  if (!overview) return;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const bw = overview.breakWindow;
  const timerActive = Boolean(hooks.isTimerRunning?.());
  const lectureLive = Boolean(hooks.isLectureOngoing?.());

  // Track continuous passive video watching when no block timer is running
  if (lectureLive && !timerActive) {
    if (!lectureActiveSince) {
      lectureActiveSince = Date.now();
      lectureHydrationPrompted = false;
    } else if (!lectureHydrationPrompted && Date.now() - lectureActiveSince >= 2400000) {
      lectureHydrationPrompted = true;
      speakText(
        "You've been watching for forty minutes straight. Pause for a quick sip of water, then try writing the last concept from memory on your canvas.",
      );
      return;
    }
  } else {
    lectureActiveSince = 0;
    lectureHydrationPrompted = false;
  }

  // Idle check: > 4 min completely inactive during active block/timer
  if ((timerActive || lectureLive) && !voiceState.idleWarned && Date.now() - voiceState.lastActivityAt > 240000) {
    voiceState.idleWarned = true;
    playWarningChime();
    speakText(
      "Hey, you haven't touched your canvas in four minutes. Don't zone out — try the next question right now.",
      { interrupt: true, isWarning: true },
    );
    return;
  }

  if (bw?.enabled) {
    if (nowMin >= bw.startMin && nowMin <= bw.startMin + 2 && !firedAlerts[`break_start_${bw.startMin}`]) {
      markAlertFired(`break_start_${bw.startMin}`);
      speakText(
        `It's ${speakClockForSpeech(bw.startStr)} — dinner and rest break until ${speakClockForSpeech(bw.endStr)}. Step away from the screen and actually relax.`,
      );
      return;
    }
    if (nowMin >= bw.endMin && nowMin <= bw.endMin + 2 && !firedAlerts[`break_end_${bw.endMin}`]) {
      markAlertFired(`break_end_${bw.endMin}`);
      speakText(
        `It's ${speakClockForSpeech(bw.endStr)}, break is over. Grab some water at your desk and let's start the next block.`,
      );
      return;
    }
  }

  for (const card of overview.cards) {
    if (card.done || !Number.isFinite(card.startMin)) continue;
    const diff = nowMin - card.startMin;

    const startKey = `slot_start_${card.id}_${card.startMin}`;
    if (diff >= 0 && diff <= 2 && !firedAlerts[startKey]) {
      markAlertFired(startKey);
      speakText(
        `It's ${speakClockForSpeech(card.startClock)} — time for ${card.subjectTag}: ${card.title}. Start with five calm minutes and keep water on your desk.`,
      );
      return;
    }

    const late10Key = `slot_late10_${card.id}_${card.startMin}`;
    if (diff >= 10 && diff <= 14 && !timerActive && !lectureLive && !firedAlerts[late10Key]) {
      markAlertFired(late10Key);
      playWarningChime();
      speakText(
        `Heads up — you're ten minutes past your ${speakClockForSpeech(card.startClock)} ${card.subjectTag} start time. Open ${card.title} and start with five easy minutes.`,
        { isWarning: true },
      );
      return;
    }

    const late25Key = `slot_late25_${card.id}_${card.startMin}`;
    if (diff >= 25 && diff <= 30 && !timerActive && !lectureLive && !firedAlerts[late25Key]) {
      markAlertFired(late25Key);
      playWarningChime();
      speakText(
        `Don't drop your ${card.subjectTag} block today — even thirty focused minutes right now keeps your streak alive.`,
        { isWarning: true },
      );
      return;
    }
  }
}

function handleVisibilityChange() {
  if (document.visibilityState === 'hidden') {
    triggerOffTrackLeaveWarning('tab');
  } else if (document.visibilityState === 'visible' && document.hasFocus()) {
    triggerReturnWarning();
  }
}

function handleWindowBlur() {
  // Check actual OS focus after 180ms so clicking YouTube iframe stays true while opening Chrome turns false
  setTimeout(() => {
    if (!document.hasFocus()) {
      triggerOffTrackLeaveWarning('app');
    }
  }, 180);
}

function handleWindowFocus() {
  if (document.hasFocus()) {
    triggerReturnWarning();
  }
}

function pollExternalAppFocus() {
  if (voiceState.paused) return;
  if (Date.now() - bootTimestamp < 2000) return;

  const isAway = !document.hasFocus() || document.visibilityState === 'hidden';
  if (isAway) {
    if (!voiceState.awaySince) {
      triggerOffTrackLeaveWarning('app');
      return;
    }
    const awayMs = Date.now() - voiceState.awaySince;
    if (awayMs >= 30000 && awayRepeatCount < 2 && Date.now() - voiceState.lastAwayAlertAt >= 28000) {
      awayRepeatCount += 1;
      voiceState.lastAwayAlertAt = Date.now();
      const msg = `You've been away in another app for ${Math.round(awayMs / 1000)} seconds. Close distractions and come back to your desk.`;
      playWarningChime();
      speakText(msg, { interrupt: true, isWarning: true });
    }
  } else if (voiceState.awaySince) {
    triggerReturnWarning();
  }
}

function shortSubjectName(title = '') {
  const s = String(title).toLowerCase();
  if (/phy|physics|vector|calculus|kinematic|gravitation|unit/.test(s)) return 'Physics';
  if (/chem|mole|bond|redox|atom/.test(s)) return 'Chemistry';
  if (/math|straight|line|log|mod|set|p&c/.test(s)) return 'Maths';
  if (/rev|revision|coaching/.test(s)) return 'Revision';
  return String(title).split('—')[0].trim() || 'your study block';
}

export function notifyCoachStudyEvent(event = {}) {
  if (voiceState.paused || !event?.type) return;
  const blockName = shortSubjectName(event.block?.title || '');
  const nextName = event.nextBlock ? shortSubjectName(event.nextBlock.title) : '';
  const hour = new Date().getHours();
  const min = new Date().getMinutes();
  const lateNight = hour > 22 || (hour === 22 && min >= 45);

  if (event.type === 'blockStart') {
    clearGuidedBreakTimer();
    if (lateNight || blockName === 'Revision') {
      speakText(
        `Starting ${blockName}. Since it's getting late, keep things light — focus on formulas and mistakes so tonight's sleep locks them in for morning recall.`,
      );
    } else if (hour >= 5 && hour < 10) {
      speakText(
        `${blockName} is starting. Spend the first fifteen minutes recalling what you learned before sleep, keep water by your desk, and ease into the hard problems.`,
      );
    } else {
      speakText(
        `${blockName} timer is running. Grab a glass of water at your desk, give yourself five minutes to settle in, and tackle the toughest part first.`,
      );
    }
    return;
  }

  if (event.type === 'hydration') {
    speakText(
      `Quick halfway check on ${blockName} — take a sip of water, drop your shoulders, and keep your focus steady.`,
    );
    return;
  }

  if (event.type === 'blankSheet') {
    const minsLeft = Math.max(5, Math.round((event.remainingSec || 900) / 60));
    playWarningChime();
    speakText(
      `${minsLeft} minutes left on ${blockName}. Pause any video, open a clean canvas page, and write down everything you covered from memory before checking notes.`,
    );
    return;
  }

  if (event.type === 'blockComplete') {
    clearGuidedBreakTimer();
    playWarningChime();
    const rotateCue = nextName
      ? `When you get back, we'll rotate into ${nextName} so your brain stays fresh.`
      : `You're done for today's scheduled blocks — let tonight's sleep lock in what you studied.`;
    speakText(
      `Nice work finishing ${blockName}. Step away from the screen for a real ten-minute break — drink water, walk around, and leave your phone alone. ${rotateCue}`,
    );

    if (nextName) {
      guidedBreakTimer = setTimeout(() => {
        guidedBreakTimer = null;
        if (voiceState.paused || hooks.isTimerRunning?.()) return;
        playWarningChime();
        speakText(`Ten-minute break is up. Grab your seat and let's start ${nextName} while your mind feels fresh.`);
      }, 10 * 60 * 1000);
    }
  }
}

export function notifyCoachMilestone(kind, detail = '') {
  if (voiceState.paused) return;
  if (kind === 'timerComplete') {
    speakText(`Nice job wrapping up ${detail}. Step away for ten minutes off-screen before the next subject.`);
  } else if (kind === 'qMilestone') {
    speakText(`Solid pace — ${detail} questions done today. Flag any wrong ones in your Mistake Log before switching topics.`);
  }
}

export function initVoiceCoach(customHooks) {
  hooks = { ...hooks, ...customHooks };
  loadVoicePrefs();
  bootTimestamp = Date.now();
  voiceState.paused = false;
  voiceState.pendingBootSpeech = true;
  voiceState.lastActivityAt = Date.now();
  voiceState.awaySince = 0;
  awayRepeatCount = 0;

  if (typeof BroadcastChannel === 'function' && !voiceChannel) {
    voiceChannel = new BroadcastChannel('lecturecanvas_public_voice');
    voiceChannel.addEventListener('message', (ev) => {
      const msg = ev.data || {};
      if (msg.sender === TAB_ID) return;
      if (msg.type === 'claim-speech') {
        speakSeq += 1;
        clearSpeakDelay();
        stopLocalSpeechSynthesis();
      } else if (msg.type === 'voice-choice') {
        voiceState.voiceURI = msg.voiceURI || '';
        voiceState.voiceName = msg.voiceName || '';
        hooks.onStateChange?.(getVoiceCoachState());
      }
    });
  }

  window.addEventListener('storage', (ev) => {
    if (ev.key === VOICE_CHOICE_KEY || ev.key === VOICE_NAME_KEY) {
      loadVoicePrefs();
      hooks.onStateChange?.(getVoiceCoachState());
    }
  });

  const isTargetVoiceReady = () => {
    const voices = listEnglishVoices();
    if (!voices.length) return false;
    if (voiceState.voiceURI) return voices.some((v) => v.voiceURI === voiceState.voiceURI);
    return voices.some((v) => /brian|online|natural/i.test(`${v.name} ${v.voiceURI}`));
  };

  const triggerBootBriefing = () => {
    if (voiceState.paused || !voiceState.pendingBootSpeech) return;
    voiceState.pendingBootSpeech = false;
    hooks.onVisualTrigger?.("Today's Schedule Visual");
    speakText(buildDailyBriefingText({ includeAllRemaining: true }), { interrupt: true });
  };

  if (hasSpeech()) {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        const readyVoices = listEnglishVoices();
        hooks.onVoicesReady?.(readyVoices);
        if (voiceState.pendingBootSpeech && !voiceState.paused && isTargetVoiceReady()) {
          triggerBootBriefing();
        }
      });
    }
  }

  const recordActivity = () => {
    voiceState.lastActivityAt = Date.now();
    voiceState.idleWarned = false;
  };
  window.addEventListener('pointerdown', recordActivity, { passive: true });
  window.addEventListener('keydown', recordActivity, { passive: true });

  setTimeout(() => {
    if (voiceState.pendingBootSpeech && !voiceState.paused) {
      triggerBootBriefing();
    }
  }, isTargetVoiceReady() ? 550 : 1400);

  const unlockHandler = (e) => {
    if (e?.target?.closest?.('#voiceCoachBtn, #voiceCaptionStopBtn, #voiceCaptionSelect')) return;
    if (voiceState.pendingBootSpeech && !voiceState.paused) {
      triggerBootBriefing();
    }
  };
  window.addEventListener('pointerdown', unlockHandler, { once: true, capture: true });
  window.addEventListener('keydown', unlockHandler, { once: true, capture: true });

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('focus', handleWindowFocus);
  clearInterval(monitorInterval);
  monitorInterval = setInterval(checkScheduleTimeliness, 30000);
  clearInterval(focusPollInterval);
  focusPollInterval = setInterval(pollExternalAppFocus, 1500);
  hooks.onVoicesReady?.(listEnglishVoices());
  hooks.onStateChange?.(getVoiceCoachState());
}
