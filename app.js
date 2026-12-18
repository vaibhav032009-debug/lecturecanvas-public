import {
  initStudyPlan,
  renderStudyPlan,
  setStudyPlanTab,
  getStudyPlanContextSummary,
  getTodayScheduleOverview,
  getScheduleDropdownGroups,
  getTimerSnapshot,
  toggleActiveBlockTimer,
  resetActiveBlockTimer,
  recordSolvedQuestion,
  getPracticeStats,
  getFormulaSheets,
  getCommandPaletteData,
  getTrackTips,
  getUserProfile,
  saveUserOnboarding,
  needsOnboarding,
  isProUnlocked,
  activateProLicense,
} from './studyPlan.js?v=pub-1.0.0';
import {
  initVoiceCoach,
  speakTodayBriefing,
  speakPrepTip,
  speakAiAnswer,
  toggleVoicePause,
  getVoiceCoachState,
  notifyCoachMilestone,
  notifyCoachStudyEvent,
  listEnglishVoices,
  setVoiceByURI,
  cycleVoice,
  getActiveVoiceName,
} from './voiceCoach.js?v=pub-1.0.0';
import {
  initScheduleVisualizer,
  openFreshVisualScene,
  openNextVisualScene,
  setVisualSpeechState,
  closeVisualScene,
  isVisualSceneOpen,
} from './scheduleVisualizer.js?v=pub-1.0.0';

const STORAGE_PREFIX = 'lecturecanvas_public:v1:';
const PREFS_KEY = `${STORAGE_PREFIX}prefs`;
const RECENT_KEY = `${STORAGE_PREFIX}recent`;
const CHAT_SETTINGS_KEY = `${STORAGE_PREFIX}chatSettings`;

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];

const state = {
  videoId: null,
  videoTitle: 'Scratchpad',
  layout: 'split', // 'split' | 'floating' | 'theater'
  paper: 'paper-dots theme-dark',
  tool: 'pen', // 'cursor' | 'pen' | 'highlighter' | 'line' | 'rect' | 'text' | 'eraser'
  lastWriteTool: 'pen',
  penStyle: 'smooth', // 'smooth' | 'fountain' | 'ballpoint' | 'dashed'
  noteFont: 'sans', // 'sans' | 'hand' | 'serif' | 'mono'
  color: '#f8fafc',
  size: 4,
  inkHidden: false,
  stylusDirect: false,
  holdSnap: true,
  autoHideBars: true,
  lectureOngoing: false,
  localMaterialUrl: null,
  loop: { a: null, b: null, active: false },
  splitWidthPct: 52,
  floatBox: { x: 480, y: 24, w: 540, h: 380 },

  pages: [{ id: 1, strokes: [], textBoxes: [] }],
  currentPageIdx: 0,
  undoStack: [],
  redoStack: [],

  questions: [], // { id, text, time, resolved, createdAt }
  questionFilter: 'all',

  videoContext: {
    author: '',
    description: '',
    durationSeconds: 0,
    transcript: [],
    loading: false,
  },
  chatMessages: [], // { id, role, content }
  chatLoading: false,
  chatSettings: {
    provider: 'auto',
    apiKey: '',
    model: '',
    baseUrl: '',
  },

  // Runtime
  ytReady: false,
  player: null,
  isSeeking: false,
  speedIdx: 1,
  activeStroke: null,
  erasedDuringDrag: false,
  tempEraser: false,
  hoverPt: null,
  isDrawing: false,
};

// DOM Elements
const els = {
  stage: document.getElementById('stage'),
  emptyPrompt: document.getElementById('emptyPrompt'),
  ytUrlInput: document.getElementById('ytUrlInput'),
  urlForm: document.getElementById('urlForm'),
  videoShell: document.getElementById('videoShell'),
  videoErrorOverlay: document.getElementById('videoErrorOverlay'),
  videoErrorMsg: document.getElementById('videoErrorMsg'),
  openYtExternal: document.getElementById('openYtExternal'),
  videoTitleSmall: document.getElementById('videoTitleSmall'),
  localDocFrame: document.getElementById('localDocFrame'),

  playPauseBtn: document.getElementById('playPauseBtn'),
  rewindBtn: document.getElementById('rewindBtn'),
  forwardBtn: document.getElementById('forwardBtn'),
  seekSlider: document.getElementById('seekSlider'),
  currentTimeLabel: document.getElementById('currentTimeLabel'),
  durationLabel: document.getElementById('durationLabel'),
  speedBtn: document.getElementById('speedBtn'),
  muteBtn: document.getElementById('muteBtn'),
  askAiVideoBtn: document.getElementById('askAiVideoBtn'),
  modePillBtn: document.getElementById('modePillBtn'),

  committedCanvas: document.getElementById('committedCanvas'),
  inkCanvas: document.getElementById('inkCanvas'),
  textLayer: document.getElementById('textLayer'),

  prevPageBtn: document.getElementById('prevPageBtn'),
  nextPageBtn: document.getElementById('nextPageBtn'),
  addPageBtn: document.getElementById('addPageBtn'),
  delPageBtn: document.getElementById('delPageBtn'),
  pageIndicator: document.getElementById('pageIndicator'),

  questionsToggleBtn: document.getElementById('questionsToggleBtn'),
  questionsCountBadge: document.getElementById('questionsCountBadge'),
  questionsDrawer: document.getElementById('questionsDrawer'),
  closeDrawerBtn: document.getElementById('closeDrawerBtn'),
  questionForm: document.getElementById('questionForm'),
  questionInput: document.getElementById('questionInput'),
  questionTimestampPreview: document.getElementById('questionTimestampPreview'),
  pinQuestionCanvasBtn: document.getElementById('pinQuestionCanvasBtn'),
  questionsList: document.getElementById('questionsList'),

  chatToggleBtn: document.getElementById('chatToggleBtn'),
  chatDrawer: document.getElementById('chatDrawer'),
  closeChatBtn: document.getElementById('closeChatBtn'),
  chatSettingsToggleBtn: document.getElementById('chatSettingsToggleBtn'),
  chatSettingsPanel: document.getElementById('chatSettingsPanel'),
  chatClearBtn: document.getElementById('chatClearBtn'),
  chatContextStatus: document.getElementById('chatContextStatus'),
  ctxTranscriptBadge: document.getElementById('ctxTranscriptBadge'),
  ctxQuestionsBadge: document.getElementById('ctxQuestionsBadge'),
  ctxNotesBadge: document.getElementById('ctxNotesBadge'),
  ctxModelBadge: document.getElementById('ctxModelBadge'),
  chatProviderSelect: document.getElementById('chatProviderSelect'),
  chatApiKeyRow: document.getElementById('chatApiKeyRow'),
  chatApiKeyInput: document.getElementById('chatApiKeyInput'),
  chatModelRow: document.getElementById('chatModelRow'),
  chatModelInput: document.getElementById('chatModelInput'),
  chatBaseUrlRow: document.getElementById('chatBaseUrlRow'),
  chatBaseUrlInput: document.getElementById('chatBaseUrlInput'),
  saveChatSettingsBtn: document.getElementById('saveChatSettingsBtn'),
  chatMessages: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  chatSendBtn: document.getElementById('chatSendBtn'),

  workspaceCanvasBtn: document.getElementById('workspaceCanvasBtn'),
  studyPlanToggleBtn: document.getElementById('studyPlanToggleBtn'),
  studyPlanDrawer: document.getElementById('studyPlanDrawer'),
  closeStudyPlanBtn: document.getElementById('closeStudyPlanBtn'),

  topbar: document.querySelector('.topbar'),
  homeScheduleBadge: document.getElementById('homeScheduleBadge'),
  homeScheduleHeading: document.getElementById('homeScheduleHeading'),
  homeScheduleSub: document.getElementById('homeScheduleSub'),
  homeLiveStatus: document.getElementById('homeLiveStatus'),
  homeScheduleGrid: document.getElementById('homeScheduleGrid'),

  samplesBtn: document.getElementById('samplesBtn'),
  samplesMenu: document.getElementById('samplesMenu'),
  recentBtn: document.getElementById('recentBtn'),
  recentMenu: document.getElementById('recentMenu'),
  recentList: document.getElementById('recentList'),
  paperBtn: document.getElementById('paperBtn'),
  paperMenu: document.getElementById('paperMenu'),
  toggleHoldSnapBtn: document.getElementById('toggleHoldSnapBtn'),
  insertAxesBtn: document.getElementById('insertAxesBtn'),
  exportBtn: document.getElementById('exportBtn'),
  exportMenu: document.getElementById('exportMenu'),
  exportPdfBtn: document.getElementById('exportPdfBtn'),
  autoHideToggleBtn: document.getElementById('autoHideToggleBtn'),
  focusRevealBtn: document.getElementById('focusRevealBtn'),
  focusMiniHud: document.getElementById('focusMiniHud'),
  focusHudDot: document.getElementById('focusHudDot'),
  focusHudText: document.getElementById('focusHudText'),

  loopABtn: document.getElementById('loopABtn'),
  loopBBtn: document.getElementById('loopBBtn'),
  loopToggleBtn: document.getElementById('loopToggleBtn'),
  clipBookmarkBtn: document.getElementById('clipBookmarkBtn'),

  nibPreviewDot: document.getElementById('nibPreviewDot'),
  colorOptionBtn: document.getElementById('colorOptionBtn'),
  colorOptionMenu: document.getElementById('colorOptionMenu'),
  activeColorSwatch: document.getElementById('activeColorSwatch'),
  sizeOptionBtn: document.getElementById('sizeOptionBtn'),
  sizeOptionMenu: document.getElementById('sizeOptionMenu'),
  stageTimerWidget: document.getElementById('stageTimerWidget'),
  timerRingFg: document.getElementById('timerRingFg'),
  stageTimerReadout: document.getElementById('stageTimerReadout'),
  stageTimerLabel: document.getElementById('stageTimerLabel'),
  stageTimerToggleBtn: document.getElementById('stageTimerToggleBtn'),
  stageTimerPlusQBtn: document.getElementById('stageTimerPlusQBtn'),
  stageTimerResetBtn: document.getElementById('stageTimerResetBtn'),

  formulasBtn: document.getElementById('formulasBtn'),
  formulasModal: document.getElementById('formulasModal'),
  closeFormulasBtn: document.getElementById('closeFormulasBtn'),
  formulaSubjectTabs: document.getElementById('formulaSubjectTabs'),
  formulaSearchInput: document.getElementById('formulaSearchInput'),
  formulaCardsList: document.getElementById('formulaCardsList'),

  cmdPaletteBtn: document.getElementById('cmdPaletteBtn'),
  cmdPaletteModal: document.getElementById('cmdPaletteModal'),
  cmdSearchInput: document.getElementById('cmdSearchInput'),
  cmdResultsList: document.getElementById('cmdResultsList'),

  voiceCoachBtn: document.getElementById('voiceCoachBtn'),
  voiceCaptionBar: document.getElementById('voiceCaptionBar'),
  voiceCaptionText: document.getElementById('voiceCaptionText'),
  voiceCaptionSelect: document.getElementById('voiceCaptionSelect'),
  voiceCaptionStopBtn: document.getElementById('voiceCaptionStopBtn'),

  scheduleVisualOverlay: document.getElementById('scheduleVisualOverlay'),
  visualSceneBadge: document.getElementById('visualSceneBadge'),
  visualSceneHeading: document.getElementById('visualSceneHeading'),
  visualNextBtn: document.getElementById('visualNextBtn'),
  visualPauseBtn: document.getElementById('visualPauseBtn'),
  visualCloseBtn: document.getElementById('visualCloseBtn'),
  scheduleVisualCanvas: document.getElementById('scheduleVisualCanvas'),
  visualSpeechSubtitle: document.getElementById('visualSpeechSubtitle'),

  onboardingModal: document.getElementById('onboardingModal'),
  closeOnboardingBtn: document.getElementById('closeOnboardingBtn'),
  skipOnboardingBtn: document.getElementById('skipOnboardingBtn'),
  onboardingForm: document.getElementById('onboardingForm'),
  obNameInput: document.getElementById('obNameInput'),
  obTrackSelect: document.getElementById('obTrackSelect'),
  obModeSelect: document.getElementById('obModeSelect'),
  obBreakStart: document.getElementById('obBreakStart'),
  obBreakEnd: document.getElementById('obBreakEnd'),

  proPlanBtn: document.getElementById('proPlanBtn'),
  proModal: document.getElementById('proModal'),
  closeProBtn: document.getElementById('closeProBtn'),
  proStatusBanner: document.getElementById('proStatusBanner'),
  proLicenseForm: document.getElementById('proLicenseForm'),
  proKeyInput: document.getElementById('proKeyInput'),

  helpBtn: document.getElementById('helpBtn'),
  helpModal: document.getElementById('helpModal'),
  closeHelpBtn: document.getElementById('closeHelpBtn'),

  splitResizer: document.getElementById('splitResizer'),
  floatDragBar: document.getElementById('floatDragBar'),
  floatResizeHandle: document.getElementById('floatResizeHandle'),
  dockLeftBtn: document.getElementById('dockLeftBtn'),
  dockRightBtn: document.getElementById('dockRightBtn'),

  toolbar: document.getElementById('toolbar'),
  penStyleBtn: document.getElementById('penStyleBtn'),
  stylusDirectBtn: document.getElementById('stylusDirectBtn'),
  undoBtn: document.getElementById('undoBtn'),
  redoBtn: document.getElementById('redoBtn'),
  toggleInkBtn: document.getElementById('toggleInkBtn'),
  clearPageBtn: document.getElementById('clearPageBtn'),
  collapseToolbarBtn: document.getElementById('collapseToolbarBtn'),
  expandToolbarBtn: document.getElementById('expandToolbarBtn'),

  toastBar: document.getElementById('toastBar'),
  toastMsg: document.getElementById('toastMsg'),
  toastActionBtn: document.getElementById('toastActionBtn'),

  exportPngBtn: document.getElementById('exportPngBtn'),
  exportMdBtn: document.getElementById('exportMdBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  importJsonInput: document.getElementById('importJsonInput'),
};

const committedCtx = els.committedCanvas.getContext('2d');
const ctx = els.inkCanvas.getContext('2d');

// ---------------- Utilities ----------------

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(rem).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function parseTimestamp(str) {
  if (!str) return 0;
  if (/^\d+$/.test(str)) return Number(str);
  const match = str.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/i);
  if (!match) return 0;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function parseYouTubeInput(raw) {
  const input = (raw || '').trim();
  if (!input) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return { videoId: input, startSeconds: 0 };
  }

  let normalized = input;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = null;

    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] || null;
    } else if (host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v');
      } else {
        const parts = url.pathname.split('/').filter(Boolean);
        if (['embed', 'live', 'shorts', 'v'].includes(parts[0]) && parts[1]) {
          videoId = parts[1];
        }
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;
    const t = url.searchParams.get('t') || url.searchParams.get('start');
    return { videoId, startSeconds: parseTimestamp(t) };
  } catch {
    return null;
  }
}

function currentPage() {
  return state.pages[state.currentPageIdx];
}

function clonePageSnapshot(page) {
  return JSON.parse(JSON.stringify({ strokes: page.strokes, textBoxes: page.textBoxes }));
}

function pushUndoSnapshot() {
  state.undoStack.push({
    pageIdx: state.currentPageIdx,
    snapshot: clonePageSnapshot(currentPage()),
  });
  if (state.undoStack.length > 50) state.undoStack.shift();
  state.redoStack = [];
}

function storageKeyForVideo(videoId) {
  return `${STORAGE_PREFIX}lecture:${videoId || 'scratch'}`;
}

function saveLectureData() {
  const key = storageKeyForVideo(state.videoId);
  const payload = {
    videoId: state.videoId,
    videoTitle: state.videoTitle,
    pages: state.pages,
    currentPageIdx: state.currentPageIdx,
    questions: state.questions,
    chatMessages: state.chatMessages,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(key, JSON.stringify(payload));
    if (state.videoId) {
      updateRecentList(state.videoId, state.videoTitle);
    }
  } catch (err) {
    console.warn('Could not save lecture to localStorage:', err);
  }
}

function loadLectureData(videoId) {
  const raw = localStorage.getItem(storageKeyForVideo(videoId));
  if (!raw) {
    state.pages = [{ id: 1, strokes: [], textBoxes: [] }];
    state.currentPageIdx = 0;
    state.questions = [];
    state.chatMessages = [];
  } else {
    try {
      const parsed = JSON.parse(raw);
      state.pages = Array.isArray(parsed.pages) && parsed.pages.length
        ? parsed.pages
        : [{ id: 1, strokes: [], textBoxes: [] }];
      state.currentPageIdx = Math.min(parsed.currentPageIdx || 0, state.pages.length - 1);
      state.questions = Array.isArray(parsed.questions) ? parsed.questions : [];
      state.chatMessages = Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [];
      if (parsed.videoTitle) state.videoTitle = parsed.videoTitle;
    } catch {
      state.pages = [{ id: 1, strokes: [], textBoxes: [] }];
      state.currentPageIdx = 0;
      state.questions = [];
      state.chatMessages = [];
    }
  }
  state.undoStack = [];
  state.redoStack = [];
  renderAll();
}

function savePrefs() {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        layout: state.layout,
        paper: state.paper,
        splitWidthPct: state.splitWidthPct,
        floatBox: state.floatBox,
        color: state.color,
        size: state.size,
        penStyle: state.penStyle,
        noteFont: state.noteFont,
        holdSnap: state.holdSnap,
        autoHideBars: state.autoHideBars,
      }),
    );
  } catch {
    // ignore
  }
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return;
    const prefs = JSON.parse(raw);
    if (prefs.layout) state.layout = prefs.layout;
    if (prefs.paper) state.paper = prefs.paper;
    if (prefs.splitWidthPct) state.splitWidthPct = prefs.splitWidthPct;
    if (prefs.floatBox) state.floatBox = prefs.floatBox;
    if (prefs.color) state.color = prefs.color;
    if (prefs.size) state.size = prefs.size;
    if (['smooth', 'fountain', 'ballpoint', 'dashed'].includes(prefs.penStyle)) {
      state.penStyle = prefs.penStyle;
    }
    if (['sans', 'hand', 'serif', 'mono'].includes(prefs.noteFont)) {
      state.noteFont = prefs.noteFont;
    }
    if (typeof prefs.holdSnap === 'boolean') state.holdSnap = prefs.holdSnap;
    if (typeof prefs.autoHideBars === 'boolean') state.autoHideBars = prefs.autoHideBars;
  } catch {
    // ignore
  }
}

function getRecentList() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

function updateRecentList(videoId, title) {
  const list = getRecentList().filter((item) => item.videoId !== videoId);
  list.unshift({ videoId, title: title || `YouTube (${videoId})`, updatedAt: Date.now() });
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 12)));
  renderRecentMenu();
}

// ---------------- YouTube Player ----------------

function ensureYouTubeApi() {
  if (window.YT && window.YT.Player) {
    state.ytReady = true;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      state.ytReady = true;
      resolve();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
  });
}

let autoHideTimer = null;

function syncHomeLandingChrome() {
  const isHome =
    !state.videoId &&
    !state.localMaterialUrl &&
    Boolean(els.emptyPrompt && !els.emptyPrompt.classList.contains('hidden')) &&
    !document.body.classList.contains('plan-open');
  document.body.classList.toggle('is-home-landing', isHome);
}

function hasOpenFocusBlocker() {
  return (
    !els.questionsDrawer.classList.contains('hidden') ||
    !els.chatDrawer.classList.contains('hidden') ||
    !els.studyPlanDrawer.classList.contains('hidden') ||
    !els.helpModal.classList.contains('hidden') ||
    !els.formulasModal?.classList.contains('hidden') ||
    !els.cmdPaletteModal?.classList.contains('hidden') ||
    !els.scheduleVisualOverlay?.classList.contains('hidden') ||
    !els.onboardingModal?.classList.contains('hidden') ||
    !els.proModal?.classList.contains('hidden') ||
    !els.samplesMenu.classList.contains('hidden') ||
    !els.recentMenu.classList.contains('hidden') ||
    !els.paperMenu.classList.contains('hidden') ||
    !els.exportMenu.classList.contains('hidden') ||
    Boolean(els.colorOptionMenu && !els.colorOptionMenu.classList.contains('hidden')) ||
    Boolean(els.sizeOptionMenu && !els.sizeOptionMenu.classList.contains('hidden')) ||
    Boolean(document.activeElement?.closest?.('.topbar, .toolbar, .questions-drawer, .chat-drawer, .study-section'))
  );
}

function syncFocusMiniHud() {
  if (!els.focusMiniHud) return;
  const visible =
    document.body.classList.contains('lecture-ongoing') &&
    document.body.classList.contains('bars-autohidden') &&
    !document.body.classList.contains('plan-open');
  els.focusMiniHud.classList.toggle('hidden', !visible);
  if (!visible) return;
  const names = {
    pen: 'Pen',
    highlighter: 'Highlight',
    line: 'Arrow',
    rect: 'Box',
    text: 'Type',
    eraser: 'Erase',
    laser: 'Laser',
    cursor: 'Video',
  };
  if (els.focusHudDot) {
    els.focusHudDot.style.background =
      state.tool === 'eraser' ? '#fb7185' : state.tool === 'laser' ? '#22d3ee' : state.color;
  }
  if (els.focusHudText) {
    const extra = state.stylusDirect ? ' • Stylus' : state.holdSnap && state.tool === 'pen' ? ' • Snap' : '';
    els.focusHudText.textContent = `${names[state.tool] || 'Pen'}${extra}`;
  }
}

function syncFocusButtons() {
  if (els.autoHideToggleBtn) {
    els.autoHideToggleBtn.classList.toggle('active-focus', state.autoHideBars);
    els.autoHideToggleBtn.setAttribute('aria-pressed', String(state.autoHideBars));
    const lbl = els.autoHideToggleBtn.querySelector('.btn-lbl');
    if (lbl) lbl.textContent = state.autoHideBars ? 'Focus' : 'Bars On';
  }
  if (els.focusRevealBtn) {
    const showPill =
      document.body.classList.contains('lecture-ongoing') &&
      document.body.classList.contains('bars-autohidden');
    els.focusRevealBtn.classList.toggle('hidden', !showPill);
  }
  syncFocusMiniHud();
}

function hideLectureBarsNow() {
  if (!state.lectureOngoing || !state.autoHideBars || hasOpenFocusBlocker()) {
    return;
  }
  document.body.classList.add('bars-autohidden');
  syncFocusButtons();
}

function scheduleBarsHide(delayMs = 2400) {
  if (autoHideTimer) {
    clearTimeout(autoHideTimer);
    autoHideTimer = null;
  }
  if (!state.lectureOngoing || !state.autoHideBars) {
    document.body.classList.remove('bars-autohidden');
    syncFocusButtons();
    return;
  }
  autoHideTimer = setTimeout(() => {
    autoHideTimer = null;
    hideLectureBarsNow();
  }, delayMs);
}

function revealLectureBars(delayMs = 2600) {
  document.body.classList.remove('bars-autohidden');
  syncFocusButtons();
  scheduleBarsHide(delayMs);
}

function enterLectureFocus() {
  state.lectureOngoing = true;
  document.body.classList.add('lecture-ongoing');
  document.body.classList.remove('plan-open');
  els.workspaceCanvasBtn?.classList.add('active');
  els.studyPlanToggleBtn?.classList.remove('active');
  closeAllPopovers();
  els.questionsDrawer.classList.add('hidden');
  els.chatDrawer.classList.add('hidden');
  els.studyPlanDrawer.classList.add('hidden');
  document.body.classList.remove('bars-autohidden');
  syncFocusButtons();
  scheduleBarsHide(2200);
}

function setAutoHideEnabled(enabled) {
  state.autoHideBars = Boolean(enabled);
  savePrefs();
  if (!state.autoHideBars) {
    document.body.classList.remove('bars-autohidden');
    if (autoHideTimer) {
      clearTimeout(autoHideTimer);
      autoHideTimer = null;
    }
    syncFocusButtons();
    showToast('Focus Auto-Hide OFF — bars pinned visible');
  } else {
    syncFocusButtons();
    if (state.lectureOngoing) {
      scheduleBarsHide(1400);
      showToast('Focus Mode ON — top bar hides while pen tools stay visible; click "Bars" to show top bar');
    } else {
      showToast('Focus Mode ON — top bar auto-hides during lectures');
    }
  }
}

function initFocusAutoHide() {
  syncFocusButtons();

  // Keep revealed topbar visible only while interacting inside an already-open topbar;
  // pen toolbar & settings remain completely independent.
  if (els.topbar) {
    els.topbar.addEventListener('pointerenter', () => {
      if (state.lectureOngoing && state.autoHideBars && !document.body.classList.contains('bars-autohidden')) {
        if (autoHideTimer) {
          clearTimeout(autoHideTimer);
          autoHideTimer = null;
        }
      }
    });
    els.topbar.addEventListener('pointerleave', () => {
      if (state.lectureOngoing && state.autoHideBars && !document.body.classList.contains('bars-autohidden')) {
        scheduleBarsHide(2200);
      }
    });
    els.topbar.addEventListener('focusin', () => {
      if (state.lectureOngoing && state.autoHideBars && !document.body.classList.contains('bars-autohidden')) {
        if (autoHideTimer) {
          clearTimeout(autoHideTimer);
          autoHideTimer = null;
        }
      }
    });
    els.topbar.addEventListener('focusout', () => {
      if (state.lectureOngoing && state.autoHideBars && !document.body.classList.contains('bars-autohidden')) {
        scheduleBarsHide(2000);
      }
    });
  }

  els.inkCanvas.addEventListener('pointerdown', () => {
    if (state.lectureOngoing && state.autoHideBars && !document.body.classList.contains('bars-autohidden')) {
      scheduleBarsHide(700);
    }
  });
}

function openLocalMaterial(url, title = 'Study Material') {
  if (!url) return;
  try {
    state.player?.pauseVideo?.();
  } catch {
    // ignore
  }
  state.localMaterialUrl = url;
  const ytEl = document.getElementById('ytPlayerHost');
  if (ytEl) ytEl.classList.add('hidden');
  els.localDocFrame.classList.remove('hidden');
  els.localDocFrame.src = url;
  els.emptyPrompt.classList.add('hidden');
  els.videoShell.classList.remove('hidden');
  els.videoErrorOverlay.classList.add('hidden');
  els.videoTitleSmall.textContent = title;
  syncHomeLandingChrome();
  enterLectureFocus();
  showToast(`Opened ${title} — press V to scroll/click inside, P to write on it`);
}

async function openVideo(videoId, { title = '', startSeconds = 0 } = {}) {
  if (!videoId) return;

  // Save current lecture before switching
  saveLectureData();

  state.localMaterialUrl = null;
  state.loop = { a: null, b: null, active: false };
  syncLoopButtonsUI();
  els.localDocFrame.classList.add('hidden');
  els.localDocFrame.src = 'about:blank';
  const ytEl = document.getElementById('ytPlayerHost');
  if (ytEl) ytEl.classList.remove('hidden');

  state.videoId = videoId;
  state.videoTitle = title || `YouTube (${videoId})`;
  els.ytUrlInput.value = `https://www.youtube.com/watch?v=${videoId}`;
  els.videoTitleSmall.textContent = state.videoTitle;
  els.openYtExternal.href = `https://www.youtube.com/watch?v=${videoId}`;
  els.emptyPrompt.classList.add('hidden');
  els.videoShell.classList.remove('hidden');
  els.videoErrorOverlay.classList.add('hidden');
  syncHomeLandingChrome();
  enterLectureFocus();

  loadLectureData(videoId);
  updateRecentList(videoId, state.videoTitle);
  fetchVideoContext(videoId);

  await ensureYouTubeApi();

  if (state.player && typeof state.player.loadVideoById === 'function') {
    state.player.loadVideoById({ videoId, startSeconds });
  } else {
    state.player = new window.YT.Player('ytPlayerHost', {
      videoId,
      playerVars: {
        autoplay: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        start: Math.floor(startSeconds),
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          updatePlayerTitle();
          updatePlaybackUI();
        },
        onStateChange: () => {
          updatePlayerTitle();
          updatePlaybackUI();
        },
        onError: (e) => {
          const msgs = {
            2: 'Invalid YouTube video ID.',
            5: 'HTML5 player error for this video.',
            100: 'Video was not found or is private.',
            101: 'The video owner disabled playback in embedded players.',
            150: 'The video owner disabled playback in embedded players.',
          };
          els.videoErrorMsg.textContent = msgs[e.data] || `YouTube player error (${e.data}).`;
          els.videoErrorOverlay.classList.remove('hidden');
        },
      },
    });
  }
}

function updatePlayerTitle() {
  if (!state.player || typeof state.player.getVideoData !== 'function') return;
  const data = state.player.getVideoData();
  if (data && data.title && data.title !== state.videoTitle) {
    state.videoTitle = data.title;
    els.videoTitleSmall.textContent = data.title;
    if (state.videoId) updateRecentList(state.videoId, data.title);
  }
}

function getCurrentVideoTime() {
  if (state.player && typeof state.player.getCurrentTime === 'function') {
    return state.player.getCurrentTime() || 0;
  }
  return 0;
}

function seekVideoTo(seconds) {
  if (state.player && typeof state.player.seekTo === 'function') {
    state.player.seekTo(Math.max(0, seconds), true);
  }
}

function togglePlayPause() {
  if (!state.player || typeof state.player.getPlayerState !== 'function') return;
  const st = state.player.getPlayerState();
  if (st === window.YT?.PlayerState?.PLAYING) {
    state.player.pauseVideo();
  } else {
    state.player.playVideo();
  }
}

function updatePlaybackUI() {
  if (!state.player || typeof state.player.getCurrentTime !== 'function') return;
  const cur = state.player.getCurrentTime() || 0;
  const dur = state.player.getDuration() || 0;
  const st = state.player.getPlayerState?.();
  const isPlaying = st === window.YT?.PlayerState?.PLAYING;

  els.playPauseBtn.querySelector('.ico-play')?.classList.toggle('hidden', isPlaying);
  els.playPauseBtn.querySelector('.ico-pause')?.classList.toggle('hidden', !isPlaying);
  els.currentTimeLabel.textContent = formatTime(cur);
  els.durationLabel.textContent = formatTime(dur);
  els.questionTimestampPreview.textContent = formatTime(cur);
  if (!els.chatDrawer.classList.contains('hidden') && state.videoId) {
    els.chatContextStatus.textContent = `${state.videoTitle} • ${formatTime(cur)}`;
  }

  if (!state.isSeeking && dur > 0) {
    els.seekSlider.max = String(dur);
    els.seekSlider.value = String(cur);
  }

  if (typeof state.player.isMuted === 'function') {
    const muted = state.player.isMuted();
    els.muteBtn.querySelector('.ico-vol-on')?.classList.toggle('hidden', muted);
    els.muteBtn.querySelector('.ico-vol-off')?.classList.toggle('hidden', !muted);
  }

  if (state.loop?.active && state.loop.a !== null && state.loop.b !== null && cur >= state.loop.b) {
    seekVideoTo(state.loop.a);
  }
}

function syncLoopButtonsUI() {
  if (els.loopABtn) {
    els.loopABtn.classList.toggle('loop-set', state.loop.a !== null);
    els.loopABtn.textContent = state.loop.a !== null ? `A ${formatTime(state.loop.a)}` : 'A';
  }
  if (els.loopBBtn) {
    els.loopBBtn.classList.toggle('loop-set', state.loop.b !== null);
    els.loopBBtn.textContent = state.loop.b !== null ? `B ${formatTime(state.loop.b)}` : 'B';
  }
  if (els.loopToggleBtn) {
    els.loopToggleBtn.classList.toggle('loop-active', Boolean(state.loop.active));
  }
}

setInterval(updatePlaybackUI, 300);

// ---------------- Layout & Surface ----------------

function clampFloatBox() {
  const rect = els.stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const maxW = Math.max(280, rect.width - 24);
  const maxH = Math.max(210, rect.height - 96);
  state.floatBox.w = Math.min(state.floatBox.w, maxW);
  state.floatBox.h = Math.min(state.floatBox.h, maxH);
  state.floatBox.x = Math.max(12, Math.min(state.floatBox.x, rect.width - state.floatBox.w - 12));
  state.floatBox.y = Math.max(12, Math.min(state.floatBox.y, rect.height - state.floatBox.h - 84));
}

function applyLayout() {
  clampFloatBox();
  els.stage.classList.remove('layout-split', 'layout-split-left', 'layout-floating', 'layout-theater');
  els.stage.classList.add(`layout-${state.layout}`);
  els.stage.style.setProperty('--video-split-width', `${state.splitWidthPct}%`);
  els.stage.style.setProperty('--float-x', `${state.floatBox.x}px`);
  els.stage.style.setProperty('--float-y', `${state.floatBox.y}px`);
  els.stage.style.setProperty('--float-w', `${state.floatBox.w}px`);
  els.stage.style.setProperty('--float-h', `${state.floatBox.h}px`);

  document.querySelectorAll('.seg-btn[data-layout]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.layout === state.layout);
  });
  savePrefs();
}

function isLightSurface(paper = state.paper) {
  return paper.includes('theme-light') || paper.includes('theme-cream');
}

function syncNibPreview() {
  const activeColor = state.tool === 'eraser' ? '#fb7185' : state.tool === 'laser' ? '#22d3ee' : state.color;
  if (els.activeColorSwatch) {
    els.activeColorSwatch.style.background = activeColor;
  }
  if (!els.nibPreviewDot) return;
  const diameter = Math.max(4, Math.min(18, state.size * (state.tool === 'highlighter' ? 1.8 : 1.35)));
  els.nibPreviewDot.style.width = `${diameter}px`;
  els.nibPreviewDot.style.height = `${diameter}px`;
  els.nibPreviewDot.style.background = activeColor;
  els.nibPreviewDot.style.opacity = state.tool === 'highlighter' ? '0.55' : '1';
}

function syncHoldSnapUI() {
  if (!els.toggleHoldSnapBtn) return;
  els.toggleHoldSnapBtn.classList.toggle('active', state.holdSnap);
  els.toggleHoldSnapBtn.textContent = `${state.holdSnap ? '✓ ' : ''}Hold-to-Snap Shapes`;
}

function applyPaper() {
  document.body.classList.remove(
    'paper-dots',
    'paper-grid',
    'paper-ruled',
    'paper-plain',
    'theme-dark',
    'theme-light',
    'theme-cream',
    'theme-chalk',
    'theme-oled',
  );
  document.body.classList.add(...state.paper.split(/\s+/).filter(Boolean));
  document.querySelectorAll('#paperMenu .menu-item[data-paper]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.paper === state.paper);
  });
  const isLight = isLightSurface();
  if (isLight && state.color === '#f8fafc') {
    state.color = '#0f172a';
  } else if (!isLight && state.color === '#0f172a') {
    state.color = '#f8fafc';
  }
  document.querySelectorAll('.color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.color === state.color);
  });
  syncNibPreview();
  savePrefs();
}

function applyNoteFont() {
  document.body.classList.remove('note-font-sans', 'note-font-hand', 'note-font-serif', 'note-font-mono');
  document.body.classList.add(`note-font-${state.noteFont}`);
  document.querySelectorAll('#paperMenu .menu-item[data-note-font]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.noteFont === state.noteFont);
  });
  savePrefs();
}

function syncPenStyleUI() {
  const btn = els.penStyleBtn;
  if (!btn) return;
  const lbl = btn.querySelector('.tool-lbl');
  const map = {
    smooth: { text: 'Smooth', active: false, title: 'Pen Style: Smooth Ink (click to switch to Calligraphy / Fine / Dashed)' },
    fountain: { text: 'Calli', active: true, title: 'Pen Style: Fountain Nib Calligraphy (angled nib feel)' },
    ballpoint: { text: 'Fine', active: true, title: 'Pen Style: Fine Monoline Ballpoint (great for equations)' },
    dashed: { text: 'Dashed', active: true, title: 'Pen Style: Dashed Line (great for rays & diagrams)' },
  };
  const cfg = map[state.penStyle] || map.smooth;
  btn.classList.toggle('active', cfg.active);
  btn.title = cfg.title;
  if (lbl) lbl.textContent = cfg.text;
}

function syncStylusDirectUI() {
  const btn = els.stylusDirectBtn;
  if (!btn) return;
  const on = Boolean(state.stylusDirect);
  btn.classList.toggle('stylus-on', on);
  btn.setAttribute('aria-pressed', String(on));
  const lbl = btn.querySelector('.tool-lbl');
  if (lbl) lbl.textContent = on ? 'Direct' : 'Stylus';
  btn.title = on
    ? 'Direct Stylus Ink is ON (D): Stylus draws immediately on pen motion; mouse/trackpad still requires click'
    : 'Direct Stylus Ink (D): Click if your stylus moves without triggering pen-down';
}

function setStylusDirect(enabled, silent = false) {
  if (!enabled && state.isDrawing && (activeInputMode === 'penDirect' || activeInputMode === 'penContact')) {
    endDrawing();
  }
  state.stylusDirect = Boolean(enabled);
  savePrefs();
  syncStylusDirectUI();
  if (!silent) {
    showToast(
      state.stylusDirect
        ? 'Direct Stylus Ink ON — write anywhere with your pen (pause briefly or lift between words)'
        : 'Direct Stylus Ink OFF — standard pen/touch/mouse mode',
    );
  }
}

function cyclePenStyle() {
  const order = ['smooth', 'fountain', 'ballpoint', 'dashed'];
  const next = order[(order.indexOf(state.penStyle) + 1) % order.length];
  state.penStyle = next;
  savePrefs();
  syncPenStyleUI();
  const labels = {
    smooth: 'Pen Style → Smooth Ink',
    fountain: 'Pen Style → Fountain Nib (Calligraphy)',
    ballpoint: 'Pen Style → Fine Ballpoint (Technical)',
    dashed: 'Pen Style → Dashed Line',
  };
  showToast(labels[next]);
}

function setTool(tool) {
  state.tool = tool;
  if (tool !== 'cursor' && tool !== 'eraser' && tool !== 'laser') state.lastWriteTool = tool;

  document.querySelectorAll('.tool-btn[data-tool]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === tool);
  });

  const isCursor = tool === 'cursor';
  els.inkCanvas.classList.toggle('passthrough', isCursor);
  els.textLayer.classList.toggle('passthrough', isCursor);
  els.inkCanvas.classList.toggle('tool-text', tool === 'text');
  els.inkCanvas.classList.toggle('tool-highlighter', tool === 'highlighter');
  els.inkCanvas.classList.toggle('tool-laser', tool === 'laser');
  els.inkCanvas.classList.toggle('tool-eraser', tool === 'eraser');

  els.modePillBtn.classList.toggle('video-interact', isCursor);
  const modeLbl = els.modePillBtn.querySelector('.btn-lbl');
  if (modeLbl) {
    modeLbl.textContent = isCursor ? 'Clicking Video' : 'Writing Mode';
  }
  if (isCursor || tool === 'text') state.hoverPt = null;
  syncNibPreview();
  syncFocusMiniHud();
  if (!state.isDrawing) redrawActive();
}

// ---------------- Ink Canvas Engine ----------------

function resizeCanvas() {
  const rect = els.stage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.floor(rect.width * dpr));
  const h = Math.max(1, Math.floor(rect.height * dpr));
  els.committedCanvas.width = w;
  els.committedCanvas.height = h;
  els.inkCanvas.width = w;
  els.inkCanvas.height = h;
  committedCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  redrawCanvas();
}

function drawStroke(targetCtx, stroke) {
  if (!stroke || !stroke.points || stroke.points.length === 0) return;

  targetCtx.save();
  targetCtx.strokeStyle = stroke.color;
  targetCtx.fillStyle = stroke.color;
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';

  const penStyle = stroke.style || 'smooth';

  if (stroke.tool === 'highlighter') {
    targetCtx.globalAlpha = 0.36;
    targetCtx.lineWidth = stroke.size * 4.2;
  } else {
    targetCtx.globalAlpha = 1;
    targetCtx.lineWidth =
      penStyle === 'ballpoint' ? Math.max(1.2, stroke.size * 0.72) : stroke.size;
    if (penStyle === 'dashed') {
      targetCtx.setLineDash([Math.max(4, stroke.size * 2.6), Math.max(3, stroke.size * 2.1)]);
    }
  }

  const pts = stroke.points;

  if (stroke.tool === 'line') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    targetCtx.beginPath();
    targetCtx.moveTo(a.x, a.y);
    targetCtx.lineTo(b.x, b.y);
    targetCtx.stroke();

    // Arrowhead (always crisp solid)
    targetCtx.setLineDash([]);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const headLen = Math.max(10, stroke.size * 3.2);
    targetCtx.beginPath();
    targetCtx.moveTo(b.x, b.y);
    targetCtx.lineTo(b.x - headLen * Math.cos(angle - Math.PI / 6), b.y - headLen * Math.sin(angle - Math.PI / 6));
    targetCtx.moveTo(b.x, b.y);
    targetCtx.lineTo(b.x - headLen * Math.cos(angle + Math.PI / 6), b.y - headLen * Math.sin(angle + Math.PI / 6));
    targetCtx.stroke();
    targetCtx.restore();
    return;
  }

  if (stroke.tool === 'rect') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    const x = Math.min(a.x, b.x);
    const y = Math.min(a.y, b.y);
    const w = Math.abs(b.x - a.x);
    const h = Math.abs(b.y - a.y);
    targetCtx.strokeRect(x, y, w, h);
    targetCtx.restore();
    return;
  }

  if (pts.length === 1) {
    targetCtx.beginPath();
    targetCtx.arc(pts[0].x, pts[0].y, targetCtx.lineWidth / 2, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
    return;
  }

  if (penStyle === 'fountain' && stroke.tool === 'pen') {
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const nibFactor = 0.55 + 0.9 * Math.abs(Math.sin(angle - Math.PI / 4));
      targetCtx.lineWidth = Math.max(1, stroke.size * nibFactor);
      targetCtx.beginPath();
      targetCtx.moveTo(p0.x, p0.y);
      targetCtx.lineTo(p1.x, p1.y);
      targetCtx.stroke();
    }
    targetCtx.restore();
    return;
  }

  targetCtx.beginPath();
  targetCtx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const v1x = p1.x - p0.x;
    const v1y = p1.y - p0.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const cosAngle = len1 > 0 && len2 > 0 ? (v1x * v2x + v1y * v2y) / (len1 * len2) : 1;

    // Preserve sharp vertices (numbers, symbols, corners); smooth only gentle curves
    if (cosAngle < 0.6) {
      targetCtx.lineTo(p1.x, p1.y);
    } else {
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      targetCtx.quadraticCurveTo(p1.x, p1.y, midX, midY);
    }
  }
  const last = pts[pts.length - 1];
  targetCtx.lineTo(last.x, last.y);
  targetCtx.stroke();
  targetCtx.restore();
}

function redrawCommitted() {
  const rect = els.stage.getBoundingClientRect();
  committedCtx.clearRect(0, 0, rect.width, rect.height);
  const page = currentPage();
  for (const stroke of page.strokes) {
    drawStroke(committedCtx, stroke);
  }
}

const LASER_HOLD_MS = 1600;
const LASER_BLINK_MS = 1350;
const LASER_FADE_MS = 500;
const LASER_TOTAL_MS = LASER_HOLD_MS + LASER_BLINK_MS + LASER_FADE_MS;
let laserStrokes = [];
let activeLaserStroke = null;
let laserRafId = null;

function ensureLaserLoop() {
  if (laserRafId) return;
  const tick = () => {
    const now = performance.now();
    laserStrokes = laserStrokes.filter(
      (s) => !s.ended || now - s.releasedAt < LASER_TOTAL_MS,
    );
    redrawActive();
    if (laserStrokes.length > 0) {
      laserRafId = requestAnimationFrame(tick);
    } else {
      laserRafId = null;
    }
  };
  laserRafId = requestAnimationFrame(tick);
}

function startLaserStroke(pt) {
  const now = performance.now();
  const s = { points: [{ x: pt.x, y: pt.y }], ended: false, startedAt: now, releasedAt: now };
  laserStrokes.push(s);
  if (laserStrokes.length > 14) laserStrokes.shift();
  activeLaserStroke = s;
  ensureLaserLoop();
}

function extendLaserStroke(pt) {
  if (!activeLaserStroke) {
    startLaserStroke(pt);
    return;
  }
  const pts = activeLaserStroke.points;
  const prev = pts[pts.length - 1];
  const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
  if (dist >= 2 && dist <= 180) {
    pts.push({ x: prev.x * 0.25 + pt.x * 0.75, y: prev.y * 0.25 + pt.y * 0.75 });
  }
  activeLaserStroke.releasedAt = performance.now();
  ensureLaserLoop();
}

function releaseLaserStroke() {
  if (!activeLaserStroke) return;
  activeLaserStroke.ended = true;
  activeLaserStroke.releasedAt = performance.now();
  activeLaserStroke = null;
  ensureLaserLoop();
}

function traceSmoothPolyline(targetCtx, pts) {
  targetCtx.beginPath();
  targetCtx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    targetCtx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
  }
  const last = pts[pts.length - 1];
  targetCtx.lineTo(last.x, last.y);
}

function drawLaserTrail(targetCtx) {
  if (!laserStrokes.length) return;
  const now = performance.now();
  targetCtx.save();
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';

  for (const s of laserStrokes) {
    const pts = s.points;
    if (!pts.length) continue;

    let alpha = 1;
    if (s.ended) {
      const age = now - s.releasedAt;
      if (age >= LASER_TOTAL_MS) continue;
      if (age <= LASER_HOLD_MS) {
        alpha = 1;
      } else if (age <= LASER_HOLD_MS + LASER_BLINK_MS) {
        const blinkT = (age - LASER_HOLD_MS) / LASER_BLINK_MS;
        // 3 clear bright-to-dim blinks over 1.35s before fading away
        const wave = Math.pow(Math.abs(Math.cos(blinkT * Math.PI * 3)), 1.5);
        alpha = 0.14 + 0.86 * wave;
      } else {
        const fadeT = (age - LASER_HOLD_MS - LASER_BLINK_MS) / LASER_FADE_MS;
        alpha = Math.max(0, 1 - fadeT);
      }
    }

    if (pts.length === 1) {
      targetCtx.globalAlpha = alpha;
      targetCtx.fillStyle = '#22d3ee';
      targetCtx.shadowColor = '#22d3ee';
      targetCtx.shadowBlur = 12;
      targetCtx.beginPath();
      targetCtx.arc(pts[0].x, pts[0].y, 4, 0, Math.PI * 2);
      targetCtx.fill();
      continue;
    }

    // Outer neon cyan glow
    targetCtx.globalAlpha = alpha * 0.9;
    targetCtx.strokeStyle = '#06b6d4';
    targetCtx.shadowColor = '#22d3ee';
    targetCtx.shadowBlur = 14;
    targetCtx.lineWidth = 5;
    traceSmoothPolyline(targetCtx, pts);
    targetCtx.stroke();

    // Crisp bright inner core
    targetCtx.globalAlpha = alpha * 0.96;
    targetCtx.strokeStyle = '#e0f2fe';
    targetCtx.shadowBlur = 4;
    targetCtx.lineWidth = 2;
    traceSmoothPolyline(targetCtx, pts);
    targetCtx.stroke();

    if (!s.ended) {
      const tip = pts[pts.length - 1];
      targetCtx.globalAlpha = alpha;
      targetCtx.fillStyle = '#f8fafc';
      targetCtx.beginPath();
      targetCtx.arc(tip.x, tip.y, 3.2, 0, Math.PI * 2);
      targetCtx.fill();
    }
  }
  targetCtx.restore();
}

function redrawActive() {
  const rect = els.stage.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);
  if (state.activeStroke) {
    drawStroke(ctx, state.activeStroke);
  }
  drawLaserTrail(ctx);
  if (state.hoverPt && !state.isDrawing && !state.inkHidden && state.tool !== 'cursor' && state.tool !== 'text') {
    ctx.save();
    if (state.tool === 'eraser' || state.tempEraser) {
      ctx.strokeStyle = isLightSurface() ? 'rgba(15, 23, 42, 0.55)' : 'rgba(248, 250, 252, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.arc(state.hoverPt.x, state.hoverPt.y, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.tool === 'laser') {
      ctx.fillStyle = '#22d3ee';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(state.hoverPt.x, state.hoverPt.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const r = Math.min(3.2, Math.max(1.8, state.size / 2));
      ctx.fillStyle = state.color;
      ctx.globalAlpha = state.tool === 'highlighter' ? 0.5 : 0.88;
      ctx.beginPath();
      ctx.arc(state.hoverPt.x, state.hoverPt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function redrawCanvas() {
  redrawCommitted();
  redrawActive();
}

function distToSegment(p, v, w) {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
}

function strokeHitsPoint(stroke, pt) {
  const visualHalf = stroke.tool === 'highlighter' ? stroke.size * 2.1 : stroke.size * 0.6;
  const threshold = Math.max(18, visualHalf + 12);
  const pts = stroke.points;
  if (!pts.length) return false;

  if (stroke.tool === 'rect') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    const x1 = Math.min(a.x, b.x);
    const x2 = Math.max(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const y2 = Math.max(a.y, b.y);
    const edges = [
      [{ x: x1, y: y1 }, { x: x2, y: y1 }],
      [{ x: x2, y: y1 }, { x: x2, y: y2 }],
      [{ x: x2, y: y2 }, { x: x1, y: y2 }],
      [{ x: x1, y: y2 }, { x: x1, y: y1 }],
    ];
    return edges.some(([u, v]) => distToSegment(pt, u, v) <= threshold);
  }

  if (pts.length === 1) {
    return Math.hypot(pt.x - pts[0].x, pt.y - pts[0].y) <= threshold;
  }

  for (let i = 0; i < pts.length - 1; i++) {
    if (distToSegment(pt, pts[i], pts[i + 1]) <= threshold) return true;
  }
  return false;
}

let lastEraserPt = null;

function eraseAlongSegment(fromPt, toPt) {
  const page = currentPage();
  if (!page.strokes.length) return;

  const samples = [];
  if (fromPt) {
    const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
    const steps = Math.max(1, Math.ceil(dist / 6));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      samples.push({
        x: fromPt.x + (toPt.x - fromPt.x) * t,
        y: fromPt.y + (toPt.y - fromPt.y) * t,
      });
    }
  } else {
    samples.push(toPt);
  }

  const remaining = page.strokes.filter((s) => !samples.some((p) => strokeHitsPoint(s, p)));
  if (remaining.length !== page.strokes.length) {
    if (!state.erasedDuringDrag) {
      pushUndoSnapshot();
      state.erasedDuringDrag = true;
    }
    page.strokes = remaining;
    redrawCanvas();
    saveLectureData();
  }
}

function eraseAtPoint(pt) {
  eraseAlongSegment(lastEraserPt, pt);
  lastEraserPt = pt;
}

function stageCoords(e) {
  const rect = els.inkCanvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  };
}

let activeInputMode = null; // null | 'pointer' | 'touch' | 'mouse' | 'penDirect'
let activePointerId = null;
let activeTouchId = null;
let lastPointerDownAt = 0;
let lastTouchStartAt = 0;
let lastPenPointerAt = 0;
let directPenTimer = null;
let holdSnapTimer = null;
let holdAnchorPt = null;

function clearDirectPenTimer() {
  if (directPenTimer) {
    clearTimeout(directPenTimer);
    directPenTimer = null;
  }
}

function clearHoldSnapTimer() {
  if (holdSnapTimer) {
    clearTimeout(holdSnapTimer);
    holdSnapTimer = null;
  }
  holdAnchorPt = null;
}

function classifyAndSnapShape(pts) {
  if (!pts || pts.length < 5) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let pathLen = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
    if (i > 0) pathLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
  }
  const w = maxX - minX;
  const h = maxY - minY;
  const diag = Math.hypot(w, h);
  if (diag < 28) return null;

  const p0 = pts[0];
  const pLast = pts[pts.length - 1];
  const startEndDist = Math.hypot(pLast.x - p0.x, pLast.y - p0.y);

  // 1. Straight line check (open stroke whose points lie close to chord)
  if (startEndDist > 26 && startEndDist >= pathLen * 0.8) {
    let maxDev = 0;
    for (const p of pts) {
      maxDev = Math.max(maxDev, distToSegment(p, p0, pLast));
    }
    if (maxDev <= Math.max(9, startEndDist * 0.08)) {
      let end = { ...pLast };
      const ang = Math.abs(Math.atan2(end.y - p0.y, end.x - p0.x));
      if (ang < 0.11 || Math.abs(ang - Math.PI) < 0.11) end.y = p0.y;
      else if (Math.abs(ang - Math.PI / 2) < 0.11) end.x = p0.x;
      return { label: 'Straight Line', points: [{ ...p0 }, end] };
    }
  }

  // 2. Closed shapes: Circle/Ellipse or Rectangle or Triangle
  if (startEndDist <= Math.max(34, pathLen * 0.25) && pathLen >= 65) {
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = Math.max(12, w / 2);
    const ry = Math.max(12, h / 2);
    let radErr = 0;
    for (const p of pts) {
      const nx = (p.x - cx) / rx;
      const ny = (p.y - cy) / ry;
      radErr += Math.abs(Math.hypot(nx, ny) - 1);
    }
    const meanRadErr = radErr / pts.length;

    const bboxEdges = [
      [{ x: minX, y: minY }, { x: maxX, y: minY }],
      [{ x: maxX, y: minY }, { x: maxX, y: maxY }],
      [{ x: maxX, y: maxY }, { x: minX, y: maxY }],
      [{ x: minX, y: maxY }, { x: minX, y: minY }],
    ];
    let rectErr = 0;
    for (const p of pts) {
      let dMin = Infinity;
      for (const [u, v] of bboxEdges) dMin = Math.min(dMin, distToSegment(p, u, v));
      rectErr += dMin;
    }
    const meanRectErr = rectErr / pts.length;

    if (meanRadErr < 0.19 && meanRadErr <= meanRectErr / Math.max(rx, ry) + 0.04) {
      const ratio = rx / ry;
      const rrX = ratio > 0.8 && ratio < 1.25 ? (rx + ry) / 2 : rx;
      const rrY = ratio > 0.8 && ratio < 1.25 ? (rx + ry) / 2 : ry;
      const circlePts = [];
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        circlePts.push({ x: cx + rrX * Math.cos(a), y: cy + rrY * Math.sin(a) });
      }
      return { label: rrX === rrY ? 'Circle' : 'Ellipse', points: circlePts };
    }

    if (meanRectErr <= Math.max(12, diag * 0.085)) {
      return {
        label: 'Rectangle',
        points: [
          { x: minX, y: minY },
          { x: maxX, y: minY },
          { x: maxX, y: maxY },
          { x: minX, y: maxY },
          { x: minX, y: minY },
        ],
      };
    }

    // 3. Triangle check using 3 spread vertices
    let v1 = pts[0];
    let bestD1 = -1;
    for (const p of pts) {
      const d = Math.hypot(p.x - p0.x, p.y - p0.y);
      if (d > bestD1) {
        bestD1 = d;
        v1 = p;
      }
    }
    let v2 = pts[0];
    let bestArea = -1;
    for (const p of pts) {
      const area = Math.abs((v1.x - p0.x) * (p.y - p0.y) - (v1.y - p0.y) * (p.x - p0.x));
      if (area > bestArea) {
        bestArea = area;
        v2 = p;
      }
    }
    const triEdges = [[p0, v1], [v1, v2], [v2, p0]];
    let triErr = 0;
    for (const p of pts) {
      let dMin = Infinity;
      for (const [u, v] of triEdges) dMin = Math.min(dMin, distToSegment(p, u, v));
      triErr += dMin;
    }
    if (triErr / pts.length <= Math.max(13, diag * 0.09)) {
      return { label: 'Triangle', points: [{ ...p0 }, { ...v1 }, { ...v2 }, { ...p0 }] };
    }
  }
  return null;
}

function scheduleHoldSnap(pt) {
  if (!state.holdSnap || state.tool !== 'pen' || !state.activeStroke || state.activeStroke._snapped) {
    return;
  }
  if (!holdAnchorPt || Math.hypot(pt.x - holdAnchorPt.x, pt.y - holdAnchorPt.y) > 7) {
    holdAnchorPt = { x: pt.x, y: pt.y };
    if (holdSnapTimer) clearTimeout(holdSnapTimer);
    holdSnapTimer = setTimeout(() => {
      holdSnapTimer = null;
      if (!state.isDrawing || !state.activeStroke || state.activeStroke.tool !== 'pen' || state.activeStroke._snapped) return;
      const snapped = classifyAndSnapShape(state.activeStroke.points);
      if (snapped) {
        state.activeStroke.points = snapped.points;
        state.activeStroke._snapped = true;
        redrawActive();
        showToast(`✨ Snapped: ${snapped.label}`);
      }
    }, 390);
  }
}

function insertCoordinateAxesOnPage() {
  if (document.body.classList.contains('is-home-landing')) {
    els.emptyPrompt.classList.add('hidden');
    syncHomeLandingChrome();
  }
  const rect = els.stage.getBoundingClientRect();
  const baseLeft = state.layout === 'split-left' ? rect.width * 0.54 : 36;
  const cx = Math.max(110, baseLeft + Math.min(220, rect.width * 0.22));
  const cy = Math.max(120, Math.min(rect.height - 150, rect.height * 0.44));
  const span = 120;
  pushUndoSnapshot();
  const inkColor = isLightSurface() ? '#0f172a' : '#38bdf8';
  const sz = Math.max(2.2, Math.min(3.5, state.size));
  currentPage().strokes.push(
    {
      id: uid(),
      tool: 'line',
      style: 'ballpoint',
      color: inkColor,
      size: sz,
      points: [{ x: cx - span, y: cy }, { x: cx + span, y: cy }],
    },
    {
      id: uid(),
      tool: 'line',
      style: 'ballpoint',
      color: inkColor,
      size: sz,
      points: [{ x: cx, y: cy + span }, { x: cx, y: cy - span }],
    },
  );
  redrawCanvas();
  saveLectureData();
  showToast('Inserted X–Y coordinate axes on canvas');
}

function getCoalescedPoints(e) {
  const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
  if (list && list.length > 0) return list.map((ev) => stageCoords(ev));
  return [stageCoords(e)];
}

function isStageDrawSurface(target) {
  if (!target) return false;
  if (target === els.inkCanvas) return true;
  return (
    els.stage.contains(target) &&
    !target.closest('button, a, input, select, textarea, .video-shell, .text-box, .canvas-text-box, .toolbar, .topbar, .side-panel, .popover')
  );
}

function beginDrawingAt(pt, pressureBoost = 1) {
  if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
  state.isDrawing = true;
  state.hoverPt = null;

  if (state.tool === 'laser' && !state.tempEraser) {
    startLaserStroke(pt);
    return;
  }

  if (state.tool === 'eraser' || state.tempEraser) {
    state.erasedDuringDrag = false;
    lastEraserPt = null;
    eraseAtPoint(pt);
    redrawActive();
    return;
  }

  state.activeStroke = {
    id: uid(),
    tool: state.tool,
    style: state.penStyle,
    color: state.color,
    size: Number((state.size * pressureBoost).toFixed(2)),
    points: [pt],
  };
  scheduleHoldSnap(pt);
  redrawActive();
}

function continueDrawingAt(pt) {
  if (!state.isDrawing) return;
  if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;

  if (state.tool === 'laser' && !state.tempEraser) {
    extendLaserStroke(pt);
    return;
  }

  if (state.tool === 'eraser' || state.tempEraser) {
    if (!lastEraserPt || Math.hypot(pt.x - lastEraserPt.x, pt.y - lastEraserPt.y) <= 180) {
      eraseAtPoint(pt);
      redrawActive();
    }
    return;
  }

  if (!state.activeStroke) return;
  if (state.activeStroke._snapped) return;
  if (state.activeStroke.tool === 'line' || state.activeStroke.tool === 'rect') {
    state.activeStroke.points = [state.activeStroke.points[0], pt];
  } else {
    const pts = state.activeStroke.points;
    const prev = pts[pts.length - 1];
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    // Reject micro-jitter (< 2px) and spurious digitizer air-jumps (> 140px single frame)
    if (dist >= 2.0 && dist <= 140) {
      pts.push({
        x: prev.x * 0.25 + pt.x * 0.75,
        y: prev.y * 0.25 + pt.y * 0.75,
      });
    }
    scheduleHoldSnap(pt);
  }
  redrawActive();
}

function endDrawing() {
  clearDirectPenTimer();
  clearHoldSnapTimer();
  const wasEraser = state.tool === 'eraser' || state.tempEraser;
  const wasLaser = state.tool === 'laser' && !wasEraser;
  if (activePointerId !== null) {
    try {
      if (els.inkCanvas.hasPointerCapture?.(activePointerId)) {
        els.inkCanvas.releasePointerCapture(activePointerId);
      }
    } catch {
      // ignore
    }
  }
  activeInputMode = null;
  activePointerId = null;
  activeTouchId = null;
  lastEraserPt = null;
  state.tempEraser = false;

  if (!state.isDrawing) return;
  state.isDrawing = false;

  if (wasLaser) {
    releaseLaserStroke();
    redrawActive();
    return;
  }

  if (wasEraser) {
    state.erasedDuringDrag = false;
    redrawActive();
    return;
  }

  if (state.activeStroke) {
    delete state.activeStroke._snapped;
    pushUndoSnapshot();
    currentPage().strokes.push(state.activeStroke);
    state.activeStroke = null;
    redrawCanvas();
    saveLectureData();
  }
}

function scheduleDirectPenFinalize() {
  clearDirectPenTimer();
  directPenTimer = setTimeout(() => {
    if (activeInputMode === 'penDirect') {
      endDrawing();
    }
  }, 550);
}

els.inkCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

function isPenPhysicalContact(e) {
  return (e.buttons & 1) !== 0 || (e.buttons & 34) !== 0;
}

function isLikelyPalmTouch(e) {
  const now = Date.now();
  if (now - lastPenPointerAt < 950) return true;
  if (e.pointerType === 'touch') {
    if ((e.width || 0) > 22 || (e.height || 0) > 22) return true;
  }
  return false;
}

// 1. Standard Pointer Events (Mouse + Windows Ink Stylus + Finger Touch)
els.inkCanvas.addEventListener('pointerdown', (e) => {
  if (state.tool === 'cursor' || state.inkHidden) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;

  const now = Date.now();
  if (e.pointerType === 'pen') {
    lastPenPointerAt = now;
    // Strict hover guard: ignore ghost pointerdown when pen is not physically touching screen
    if (!state.stylusDirect && !isPenPhysicalContact(e) && (e.pressure || 0) <= 0.04) {
      return;
    }
  } else if (e.pointerType === 'touch') {
    if (isLikelyPalmTouch(e)) return;
  }

  lastPointerDownAt = now;
  const pt = stageCoords(e);
  if (state.tool === 'text') {
    if (state.isDrawing) endDrawing();
    createTextBoxAt(pt.x, pt.y, '', state.videoId ? getCurrentVideoTime() : null);
    return;
  }

  if (state.isDrawing) {
    if (activeInputMode === 'pointer' && activePointerId === e.pointerId) return;
    endDrawing();
  }

  state.tempEraser =
    e.pointerType === 'pen' && (e.button === 5 || e.button === 2 || (e.buttons & 34) !== 0);
  activeInputMode = 'pointer';
  activePointerId = e.pointerId;
  try {
    els.inkCanvas.setPointerCapture?.(e.pointerId);
  } catch {
    // ignore
  }
  const pressureBoost =
    e.pointerType === 'pen' && e.pressure > 0.04 ? 0.78 + e.pressure * 0.42 : 1;
  beginDrawingAt(pt, pressureBoost);
});

window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'pen') {
    lastPenPointerAt = Date.now();
  }

  // Only show subtle micro-nib preview while stylus hovers (not during drawing, not over UI)
  if (e.pointerType === 'pen' && !state.isDrawing && isStageDrawSurface(e.target)) {
    state.hoverPt = stageCoords(e);
    redrawActive();
  } else if (state.hoverPt && (!isStageDrawSurface(e.target) || state.isDrawing)) {
    state.hoverPt = null;
    if (!state.isDrawing) redrawActive();
  }

  if (activeInputMode === 'pointer' && e.pointerId === activePointerId) {
    if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
      endDrawing();
      return;
    }
    if (e.pointerType === 'pen' && !isPenPhysicalContact(e) && (e.pressure || 0) <= 0.03) {
      endDrawing();
      return;
    }
    if (e.pointerType === 'touch' && ((e.width || 0) > 24 || (e.height || 0) > 24)) {
      endDrawing();
      return;
    }
    for (const pt of getCoalescedPoints(e)) {
      continueDrawingAt(pt);
    }
    return;
  }

  // Optional Direct Stylus mode (only if user explicitly toggled Stylus Direct ON)
  if (
    e.pointerType === 'pen' &&
    state.stylusDirect &&
    state.tool !== 'cursor' &&
    state.tool !== 'text' &&
    !state.inkHidden
  ) {
    if (!isStageDrawSurface(e.target)) {
      if (activeInputMode === 'penDirect') endDrawing();
      return;
    }
    const pts = getCoalescedPoints(e);
    if (activeInputMode !== 'penDirect' || activePointerId !== e.pointerId) {
      if (state.isDrawing) endDrawing();
      activeInputMode = 'penDirect';
      activePointerId = e.pointerId;
      beginDrawingAt(pts[0], 1);
      for (let i = 1; i < pts.length; i++) continueDrawingAt(pts[i]);
    } else {
      for (const pt of pts) continueDrawingAt(pt);
    }
    scheduleDirectPenFinalize();
  }
});

function handlePointerUp(e) {
  if ((activeInputMode === 'pointer' || activeInputMode === 'penDirect') && e.pointerId === activePointerId) {
    endDrawing();
  }
}

window.addEventListener('pointerup', handlePointerUp);
window.addEventListener('pointercancel', handlePointerUp);
els.inkCanvas.addEventListener('pointerleave', (e) => {
  if (state.hoverPt) {
    state.hoverPt = null;
    if (!state.isDrawing) redrawActive();
  }
  if (e.pointerType === 'pen' && activeInputMode === 'penDirect') {
    endDrawing();
  }
});

// 2. Touch Events Fallback (strictly filtered against palm resting during pen use)
els.inkCanvas.addEventListener(
  'touchstart',
  (e) => {
    if (state.tool === 'cursor' || state.inkHidden) return;
    const now = Date.now();
    if (now - lastPointerDownAt < 80 || now - lastPenPointerAt < 950) return;

    const t = e.changedTouches?.[0];
    if (!t || (t.radiusX || 0) > 18 || (t.radiusY || 0) > 18) return;
    lastTouchStartAt = now;
    e.preventDefault();

    const pt = stageCoords(t);
    if (state.tool === 'text') {
      if (state.isDrawing) endDrawing();
      createTextBoxAt(pt.x, pt.y, '', state.videoId ? getCurrentVideoTime() : null);
      return;
    }

    if (state.isDrawing) endDrawing();
    activeInputMode = 'touch';
    activeTouchId = t.identifier;
    beginDrawingAt(pt, 1);
  },
  { passive: false },
);

window.addEventListener(
  'touchmove',
  (e) => {
    if (activeInputMode !== 'touch') return;
    if (Date.now() - lastPenPointerAt < 950) {
      endDrawing();
      return;
    }
    const t = Array.from(e.changedTouches || []).find((item) => item.identifier === activeTouchId);
    if (!t) return;
    e.preventDefault();
    continueDrawingAt(stageCoords(t));
  },
  { passive: false },
);

function handleTouchEnd(e) {
  if (activeInputMode !== 'touch') return;
  const ended = Array.from(e.changedTouches || []).some((item) => item.identifier === activeTouchId);
  if (ended) endDrawing();
}

window.addEventListener('touchend', handleTouchEnd);
window.addEventListener('touchcancel', handleTouchEnd);

// 3. Mouse Fallback (strictly ignored right after Pen/Touch so compatibility events never cause hover ink)
els.inkCanvas.addEventListener('mousedown', (e) => {
  if (state.tool === 'cursor' || state.inkHidden) return;
  if (e.button !== 0) return;
  const now = Date.now();
  if (now - lastPointerDownAt < 100 || now - lastTouchStartAt < 1000 || now - lastPenPointerAt < 1000) {
    return;
  }

  const pt = stageCoords(e);
  if (state.tool === 'text') {
    if (state.isDrawing) endDrawing();
    createTextBoxAt(pt.x, pt.y, '', state.videoId ? getCurrentVideoTime() : null);
    return;
  }

  if (state.isDrawing) endDrawing();
  activeInputMode = 'mouse';
  beginDrawingAt(pt, 1);
});

window.addEventListener('mousemove', (e) => {
  if (activeInputMode !== 'mouse') return;
  if ((e.buttons & 1) === 0) {
    endDrawing();
    return;
  }
  continueDrawingAt(stageCoords(e));
});

window.addEventListener('mouseup', () => {
  if (activeInputMode === 'mouse') {
    endDrawing();
  }
});

window.addEventListener('blur', () => {
  if (state.isDrawing) endDrawing();
});

// ---------------- Click-Anywhere Text Boxes ----------------

function createTextBoxAt(x, y, initialText = '', timestamp = null) {
  pushUndoSnapshot();
  const rect = els.stage.getBoundingClientRect();
  const clampedX = Math.max(12, Math.min(x, rect.width - 210));
  const clampedY = Math.max(12, Math.min(y, rect.height - 130));

  const box = {
    id: uid(),
    x: clampedX,
    y: clampedY,
    w: 230,
    text: initialText,
    color: state.color === '#0f172a' ? '#38bdf8' : state.color,
    time: timestamp,
  };
  currentPage().textBoxes.push(box);
  renderTextLayer();
  saveLectureData();

  const el = els.textLayer.querySelector(`[data-box-id="${box.id}"] textarea`);
  if (el) el.focus();
}

function renderTextLayer() {
  els.textLayer.innerHTML = '';
  const page = currentPage();

  for (const box of page.textBoxes) {
    const card = document.createElement('div');
    card.className = 'canvas-text-box';
    card.dataset.boxId = box.id;
    card.style.left = `${box.x}px`;
    card.style.top = `${box.y}px`;
    card.style.setProperty('--box-color', box.color || '#38bdf8');

    const bar = document.createElement('div');
    bar.className = 'text-box-bar';

    const leftLabel = document.createElement('div');
    if (box.time !== null && box.time !== undefined) {
      const tsBtn = document.createElement('button');
      tsBtn.type = 'button';
      tsBtn.className = 'text-box-ts';
      tsBtn.textContent = `⏱ ${formatTime(box.time)}`;
      tsBtn.title = 'Jump video to this timestamp';
      tsBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        seekVideoTo(box.time);
      });
      leftLabel.appendChild(tsBtn);
    } else {
      const span = document.createElement('span');
      span.textContent = 'Note';
      span.style.color = 'var(--text-muted)';
      leftLabel.appendChild(span);
    }

    const barActions = document.createElement('div');
    barActions.style.display = 'flex';
    barActions.style.alignItems = 'center';
    barActions.style.gap = '4px';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'text-box-del';
    editBtn.textContent = '✎';
    editBtn.title = 'Edit text';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'text-box-del';
    delBtn.textContent = '✕';
    delBtn.title = 'Delete text box';
    delBtn.addEventListener('click', () => {
      pushUndoSnapshot();
      page.textBoxes = page.textBoxes.filter((b) => b.id !== box.id);
      renderTextLayer();
      saveLectureData();
    });

    barActions.append(editBtn, delBtn);
    bar.appendChild(leftLabel);
    bar.appendChild(barActions);

    const textarea = document.createElement('textarea');
    textarea.className = 'text-box-input';
    textarea.placeholder = 'Type question or note...';
    textarea.value = box.text || '';
    if (box.w) textarea.style.width = `${box.w}px`;

    const rendered = document.createElement('div');
    rendered.className = 'text-box-rendered hidden';

    const hasMath = (txt) => /\$|\\\(|\\\[/.test(txt || '');
    const refreshBoxMode = (editing = false) => {
      if (!editing && hasMath(box.text)) {
        rendered.innerHTML = '';
        renderFormattedMessage(rendered, box.text);
        rendered.classList.remove('hidden');
        textarea.classList.add('hidden');
      } else {
        rendered.classList.add('hidden');
        textarea.classList.remove('hidden');
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.max(44, textarea.scrollHeight)}px`;
      }
    };

    editBtn.addEventListener('click', () => {
      refreshBoxMode(true);
      textarea.focus();
    });
    rendered.addEventListener('dblclick', () => {
      refreshBoxMode(true);
      textarea.focus();
    });
    textarea.addEventListener('blur', () => refreshBoxMode(false));

    textarea.addEventListener('input', () => {
      box.text = textarea.value;
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.max(44, textarea.scrollHeight)}px`;
      updateChatContextUI();
      saveLectureData();
    });

    // Dragging box around screen
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = box.x;
      const origY = box.y;
      bar.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        box.x = Math.max(4, origX + (ev.clientX - startX));
        box.y = Math.max(4, origY + (ev.clientY - startY));
        card.style.left = `${box.x}px`;
        card.style.top = `${box.y}px`;
      };
      const onUp = () => {
        bar.removeEventListener('pointermove', onMove);
        bar.removeEventListener('pointerup', onUp);
        saveLectureData();
      };
      bar.addEventListener('pointermove', onMove);
      bar.addEventListener('pointerup', onUp);
    });

    card.appendChild(bar);
    card.appendChild(textarea);
    card.appendChild(rendered);
    els.textLayer.appendChild(card);

    refreshBoxMode(false);
  }
}

// ---------------- Pages & Undo/Redo ----------------

let toastTimer = null;
function showToast(message, actionLabel = '', onAction = null) {
  els.toastMsg.textContent = message;
  if (actionLabel && typeof onAction === 'function') {
    els.toastActionBtn.textContent = actionLabel;
    els.toastActionBtn.classList.remove('hidden');
    els.toastActionBtn.onclick = () => {
      onAction();
      els.toastBar.classList.add('hidden');
    };
  } else {
    els.toastActionBtn.classList.add('hidden');
    els.toastActionBtn.onclick = null;
  }
  els.toastBar.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toastBar.classList.add('hidden'), 4200);
}

function updatePageUI() {
  els.pageIndicator.textContent = `Page ${state.currentPageIdx + 1} / ${state.pages.length}`;
  els.prevPageBtn.disabled = state.currentPageIdx === 0;
  els.nextPageBtn.disabled = state.currentPageIdx >= state.pages.length - 1;
  els.delPageBtn.disabled = state.pages.length <= 1;
}

function goToPage(idx) {
  if (idx < 0 || idx >= state.pages.length) return;
  state.currentPageIdx = idx;
  renderAll();
  saveLectureData();
}

function addNewPage() {
  state.pages.push({ id: state.pages.length + 1, strokes: [], textBoxes: [] });
  state.currentPageIdx = state.pages.length - 1;
  renderAll();
  saveLectureData();
}

function deleteCurrentPage() {
  if (state.pages.length <= 1) return;
  const removed = state.pages.splice(state.currentPageIdx, 1)[0];
  const prevIdx = state.currentPageIdx;
  state.currentPageIdx = Math.min(state.currentPageIdx, state.pages.length - 1);
  renderAll();
  saveLectureData();
  showToast(`Deleted Page ${prevIdx + 1}`, 'Undo', () => {
    state.pages.splice(prevIdx, 0, removed);
    state.currentPageIdx = prevIdx;
    renderAll();
    saveLectureData();
  });
}

function undo() {
  const entry = state.undoStack.pop();
  if (!entry) return;
  const page = state.pages[entry.pageIdx];
  if (!page) return;
  state.redoStack.push({
    pageIdx: entry.pageIdx,
    snapshot: clonePageSnapshot(page),
  });
  page.strokes = entry.snapshot.strokes;
  page.textBoxes = entry.snapshot.textBoxes;
  state.currentPageIdx = entry.pageIdx;
  renderAll();
  saveLectureData();
}

function redo() {
  const entry = state.redoStack.pop();
  if (!entry) return;
  const page = state.pages[entry.pageIdx];
  if (!page) return;
  state.undoStack.push({
    pageIdx: entry.pageIdx,
    snapshot: clonePageSnapshot(page),
  });
  page.strokes = entry.snapshot.strokes;
  page.textBoxes = entry.snapshot.textBoxes;
  state.currentPageIdx = entry.pageIdx;
  renderAll();
  saveLectureData();
}

// ---------------- Questions Drawer ----------------

function renderQuestions() {
  const total = state.questions.length;
  const openCount = state.questions.filter((q) => !q.resolved).length;
  els.questionsCountBadge.textContent = String(openCount || total);
  updateChatContextUI();

  const items = state.questions.filter((q) => {
    if (state.questionFilter === 'open') return !q.resolved;
    if (state.questionFilter === 'resolved') return q.resolved;
    return true;
  });

  els.questionsList.innerHTML = '';
  if (!items.length) {
    const empty = document.createElement('p');
    empty.style.color = 'var(--text-muted)';
    empty.style.fontSize = '12.5px';
    empty.style.textAlign = 'center';
    empty.style.marginTop = '20px';
    empty.textContent = 'No questions saved yet. Jot down doubts here with their video timestamp.';
    els.questionsList.appendChild(empty);
    return;
  }

  for (const q of items) {
    const card = document.createElement('div');
    card.className = `q-card${q.resolved ? ' resolved' : ''}`;

    const top = document.createElement('div');
    top.className = 'q-card-top';

    const tsBtn = document.createElement('button');
    tsBtn.type = 'button';
    tsBtn.className = 'q-ts-btn';
    tsBtn.textContent = `⏱ ${formatTime(q.time)}`;
    tsBtn.title = 'Seek video to this moment';
    tsBtn.addEventListener('click', () => seekVideoTo(q.time));

    const actions = document.createElement('div');
    actions.className = 'q-actions';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.textContent = 'Pin';
    pinBtn.title = 'Place on canvas';
    pinBtn.addEventListener('click', () => {
      const rect = els.stage.getBoundingClientRect();
      const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
      createTextBoxAt(x + Math.random() * 60, 64 + Math.random() * 140, q.text, q.time);
    });

    const resolveBtn = document.createElement('button');
    resolveBtn.type = 'button';
    resolveBtn.textContent = q.resolved ? 'Reopen' : '✓ Done';
    resolveBtn.addEventListener('click', () => {
      q.resolved = !q.resolved;
      renderQuestions();
      saveLectureData();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => {
      state.questions = state.questions.filter((item) => item.id !== q.id);
      renderQuestions();
      saveLectureData();
    });

    actions.append(pinBtn, resolveBtn, delBtn);
    top.append(tsBtn, actions);

    const body = document.createElement('p');
    body.className = 'q-text';
    body.textContent = q.text;

    card.append(top, body);
    els.questionsList.appendChild(card);
  }
}

function addQuestionFromInput(pinToCanvas = false) {
  const text = els.questionInput.value.trim();
  if (!text) return;
  const time = state.videoId ? getCurrentVideoTime() : 0;
  state.questions.unshift({
    id: uid(),
    text,
    time,
    resolved: false,
    createdAt: Date.now(),
  });
  els.questionInput.value = '';
  renderQuestions();
  saveLectureData();

  if (pinToCanvas) {
    const rect = els.stage.getBoundingClientRect();
    const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
    createTextBoxAt(x, 72 + Math.random() * 120, text, state.videoId ? time : null);
  }
}

// ---------------- AI Lecture Chatbot ----------------

function loadChatSettings() {
  try {
    const raw = localStorage.getItem(CHAT_SETTINGS_KEY);
    if (raw) {
      Object.assign(state.chatSettings, JSON.parse(raw));
    }
  } catch {
    // ignore
  }
  syncChatSettingsForm();
}

function saveChatSettingsFromForm() {
  state.chatSettings = {
    provider: els.chatProviderSelect.value,
    apiKey: els.chatApiKeyInput.value.trim(),
    model: els.chatModelInput.value.trim(),
    baseUrl: els.chatBaseUrlInput.value.trim(),
  };
  try {
    localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(state.chatSettings));
  } catch {
    // ignore
  }
  syncChatSettingsForm();
  updateChatContextUI();
  els.chatSettingsPanel.classList.add('hidden');
  showToast('AI settings saved');
}

function syncChatSettingsForm() {
  const { provider, apiKey, model, baseUrl } = state.chatSettings;
  els.chatProviderSelect.value = provider || 'auto';
  els.chatApiKeyInput.value = apiKey || '';
  els.chatModelInput.value = model || '';
  els.chatBaseUrlInput.value = baseUrl || '';

  const showKey = provider === 'gemini' || provider === 'openai';
  const showModel = provider !== 'local';
  const showBase = provider === 'openai' || provider === 'ollama';
  els.chatApiKeyRow.classList.toggle('hidden', !showKey);
  els.chatModelRow.classList.toggle('hidden', !showModel);
  els.chatBaseUrlRow.classList.toggle('hidden', !showBase);
}

async function fetchVideoContext(videoId) {
  state.videoContext = {
    author: '',
    description: '',
    durationSeconds: 0,
    transcript: [],
    loading: true,
  };
  updateChatContextUI();

  try {
    const res = await fetch(`/api/video-context?videoId=${encodeURIComponent(videoId)}`);
    if (!res.ok) throw new Error('Failed to load video context');
    const data = await res.json();
    if (state.videoId !== videoId) return;

    state.videoContext = {
      author: data.author || '',
      description: data.description || '',
      durationSeconds: data.durationSeconds || 0,
      transcript: Array.isArray(data.transcript) ? data.transcript : [],
      loading: false,
    };
    if (data.title && (!state.videoTitle || state.videoTitle.startsWith('YouTube ('))) {
      state.videoTitle = data.title;
      els.videoTitleSmall.textContent = data.title;
      updateRecentList(videoId, data.title);
    }
  } catch {
    if (state.videoId === videoId) {
      state.videoContext.loading = false;
    }
  }
  updateChatContextUI();
}

function getAllScreenTextBoxes() {
  const all = [];
  state.pages.forEach((p, idx) => {
    for (const tb of p.textBoxes || []) {
      if (tb.text && tb.text.trim()) {
        all.push({ page: idx + 1, time: tb.time, text: tb.text.trim() });
      }
    }
  });
  return all;
}

function updateChatContextUI() {
  const cur = state.videoId ? formatTime(getCurrentVideoTime()) : '00:00';
  els.chatContextStatus.textContent = state.videoId
    ? `${state.videoTitle} • ${cur}`
    : 'No video loaded yet';

  if (state.videoContext.loading) {
    els.ctxTranscriptBadge.textContent = 'Transcript: Loading...';
    els.ctxTranscriptBadge.classList.remove('ready');
  } else if (state.videoContext.transcript.length) {
    els.ctxTranscriptBadge.textContent = `Transcript: ${state.videoContext.transcript.length} lines`;
    els.ctxTranscriptBadge.classList.add('ready');
  } else {
    els.ctxTranscriptBadge.textContent = state.videoId ? 'No Captions' : 'Transcript: —';
    els.ctxTranscriptBadge.classList.remove('ready');
  }

  const openCount = state.questions.filter((q) => !q.resolved).length;
  els.ctxQuestionsBadge.textContent = `${state.questions.length} Question${state.questions.length === 1 ? '' : 's'}${openCount ? ` (${openCount} open)` : ''}`;
  els.ctxQuestionsBadge.classList.toggle('ready', state.questions.length > 0);

  const notesCount = getAllScreenTextBoxes().length;
  els.ctxNotesBadge.textContent = `${notesCount} Screen Note${notesCount === 1 ? '' : 's'}`;
  els.ctxNotesBadge.classList.toggle('ready', notesCount > 0);

  const prov = state.chatSettings.provider || 'auto';
  const mdl = state.chatSettings.model || '';
  if (prov === 'local') {
    els.ctxModelBadge.textContent = 'AI: Local Mode';
    els.ctxModelBadge.classList.remove('ready');
  } else if (mdl) {
    els.ctxModelBadge.textContent = `AI: ${mdl}`;
    els.ctxModelBadge.classList.add('ready');
  } else {
    els.ctxModelBadge.textContent = `AI: ${prov.toUpperCase()}`;
    els.ctxModelBadge.classList.toggle('ready', Boolean(state.chatSettings.apiKey));
  }
}

function parseClockToSeconds(clock) {
  const parts = clock.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function appendInlineSegments(parent, text) {
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\*\*[^*]+\*\*|`[^`]+`|\[?\b\d{1,2}:\d{2}(?::\d{2})?\b\]?)/g;
  let lastIdx = 0;
  let match;
  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parent.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
    }
    const token = match[0];
    if (token.startsWith('$') || token.startsWith('\\(') || token.startsWith('\\[')) {
      parent.appendChild(document.createTextNode(token));
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const strong = document.createElement('strong');
      strong.textContent = token.slice(2, -2);
      parent.appendChild(strong);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const code = document.createElement('code');
      code.textContent = token.slice(1, -1);
      parent.appendChild(code);
    } else {
      const cleanTime = token.replace(/^\[|\]$/g, '');
      const sec = parseClockToSeconds(cleanTime);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-ts-link';
      btn.textContent = `⏱ ${cleanTime}`;
      btn.title = `Jump video to ${cleanTime}`;
      btn.addEventListener('click', () => seekVideoTo(sec));
      parent.appendChild(btn);
    }
    lastIdx = tokenRegex.lastIndex;
  }
  if (lastIdx < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIdx)));
  }
}

function renderFormattedMessage(container, text) {
  const lines = String(text || '').split('\n');
  let ul = null;
  let mathBlock = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (mathBlock !== null) {
      mathBlock.push(rawLine);
      if (line.endsWith('$$') || line.endsWith('\\]')) {
        const div = document.createElement('div');
        div.className = 'chat-math-block';
        div.textContent = mathBlock.join('\n');
        container.appendChild(div);
        mathBlock = null;
      }
      continue;
    }

    if ((line.startsWith('$$') && (!line.endsWith('$$') || line === '$$')) || (line.startsWith('\\[') && !line.endsWith('\\]'))) {
      ul = null;
      mathBlock = [rawLine];
      continue;
    }

    if (!line) {
      ul = null;
      continue;
    }
    if (/^#{1,4}\s+/.test(line)) {
      ul = null;
      const h = document.createElement('h4');
      appendInlineSegments(h, line.replace(/^#{1,4}\s+/, ''));
      container.appendChild(h);
    } else if (/^[-*]\s+/.test(line)) {
      if (!ul) {
        ul = document.createElement('ul');
        container.appendChild(ul);
      }
      const li = document.createElement('li');
      appendInlineSegments(li, line.replace(/^[-*]\s+/, ''));
      ul.appendChild(li);
    } else {
      ul = null;
      const p = document.createElement('p');
      appendInlineSegments(p, line);
      container.appendChild(p);
    }
  }

  if (mathBlock !== null) {
    const div = document.createElement('div');
    div.className = 'chat-math-block';
    div.textContent = mathBlock.join('\n');
    container.appendChild(div);
  }

  if (typeof window.renderMathInElement === 'function') {
    try {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
      });
    } catch {
      // keep plain text if KaTeX fails
    }
  }
}

function renderChatMessages() {
  els.chatMessages.innerHTML = '';

  if (!state.chatMessages.length) {
    const intro = document.createElement('div');
    intro.className = 'chat-msg assistant';
    const body = document.createElement('div');
    body.className = 'chat-msg-body';
    renderFormattedMessage(
      body,
      state.videoId
        ? `I already know about **${state.videoTitle}**, its captions/transcript, and all of your saved questions & screen notes.\n\nAsk me anything or click one of the quick buttons above!`
        : 'Open any YouTube lecture first (or ask about your scratchpad notes). I automatically read the video transcript, your timestamped questions, and your on-screen notes.',
    );
    intro.appendChild(body);
    els.chatMessages.appendChild(intro);
    return;
  }

  for (const msg of state.chatMessages) {
    const bubble = document.createElement('div');
    bubble.className = `chat-msg ${msg.role}`;

    const body = document.createElement('div');
    body.className = 'chat-msg-body';
    renderFormattedMessage(body, msg.content);
    bubble.appendChild(body);

    if (msg.role === 'assistant') {
      const actions = document.createElement('div');
      actions.className = 'chat-msg-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = '📋 Copy';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msg.content);
          copyBtn.textContent = '✓ Copied';
          setTimeout(() => {
            copyBtn.textContent = '📋 Copy';
          }, 1500);
        } catch {
          showToast('Select text to copy');
        }
      });

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.textContent = '📌 Pin to Canvas';
      pinBtn.addEventListener('click', () => {
        const rect = els.stage.getBoundingClientRect();
        const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
        createTextBoxAt(
          x,
          68 + Math.random() * 100,
          msg.content.slice(0, 600),
          state.videoId ? getCurrentVideoTime() : null,
        );
      });
      actions.append(copyBtn, pinBtn);
      bubble.appendChild(actions);
    }

    els.chatMessages.appendChild(bubble);
  }

  if (state.chatLoading) {
    const thinking = document.createElement('div');
    thinking.className = 'chat-msg assistant';
    thinking.textContent = 'Thinking with lecture context...';
    els.chatMessages.appendChild(thinking);
  }

  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

async function sendChatMessage(rawPrompt) {
  const prompt = (rawPrompt ?? els.chatInput.value).trim();
  if (!prompt || state.chatLoading) return;

  if (rawPrompt === undefined) els.chatInput.value = '';
  state.chatMessages.push({ id: uid(), role: 'user', content: prompt });
  state.chatLoading = true;
  els.chatSendBtn.disabled = true;
  renderChatMessages();

  const contextPayload = {
    videoId: state.videoId,
    videoTitle: state.videoTitle,
    author: state.videoContext.author,
    description: state.videoContext.description,
    duration: state.player?.getDuration?.() || state.videoContext.durationSeconds || 0,
    currentTime: state.videoId ? getCurrentVideoTime() : 0,
    transcript: state.videoContext.transcript,
    questions: state.questions,
    textBoxes: getAllScreenTextBoxes(),
    studyPlan: getStudyPlanContextSummary(),
  };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: state.chatSettings.provider || 'auto',
        apiKey: state.chatSettings.apiKey || '',
        model: state.chatSettings.model || '',
        baseUrl: state.chatSettings.baseUrl || '',
        messages: state.chatMessages.slice(-16).map((m) => ({ role: m.role, content: m.content })),
        context: contextPayload,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Chat request failed');
    state.chatMessages.push({ id: uid(), role: 'assistant', content: data.reply });
    if (/today|plan|schedule|tip|prep|future|roadmap|break|timing|backlog/i.test(prompt)) {
      showFreshScheduleVisual('AI Schedule & Prep Visual');
    }
    speakAiAnswer(data.reply);
  } catch (err) {
    state.chatMessages.push({
      id: uid(),
      role: 'assistant',
      content: `Error: ${err.message}. Check your API settings in ⚙️ or switch to Local Mode.`,
    });
  } finally {
    state.chatLoading = false;
    els.chatSendBtn.disabled = false;
    renderChatMessages();
    saveLectureData();
  }
}

// ---------------- Recent Menu & Exports ----------------

function ytThumbUrl(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

let nextScheduledCard = null;

function openScheduleItem(item) {
  if (item?.videoId) {
    openVideo(item.videoId, { title: item.subtitle || item.title });
    return;
  }
  setActiveSection('plan', { tab: 'chapters' });
  showToast('Assign a YouTube link in Study Plan to launch this session');
}

function renderHomeSchedule() {
  const overview = getTodayScheduleOverview();
  const bw = overview.breakWindow;
  if (els.homeScheduleBadge) {
    els.homeScheduleBadge.textContent = bw?.isNow
      ? `☕ Break Time (${bw.range}) • ${overview.badge}`
      : `✦ ${overview.badge}`;
  }
  if (els.homeScheduleHeading) els.homeScheduleHeading.textContent = overview.dayLabel;
  if (els.homeScheduleSub && overview.summary) els.homeScheduleSub.textContent = overview.summary;

  nextScheduledCard =
    overview.cards.find((c) => !c.done && c.isNow) ||
    overview.cards.find((c) => !c.done && c.videoId) ||
    overview.cards.find((c) => c.videoId) ||
    overview.cards[0] ||
    null;

  const emptySampleBtn = document.getElementById('emptySampleBtn');
  if (emptySampleBtn && nextScheduledCard) {
    const slotTag = nextScheduledCard.startClock ? ` • ${nextScheduledCard.startClock}` : '';
    emptySampleBtn.textContent = `▶ Start: ${nextScheduledCard.subjectTag} (${nextScheduledCard.minutes}m${slotTag})`;
  }

  if (els.homeLiveStatus) {
    els.homeLiveStatus.innerHTML = '';
    const liveCard = overview.cards.find((c) => !c.done && c.isNow);
    const statusPill = document.createElement('span');
    statusPill.className = `live-status-pill${liveCard || bw?.isNow ? ' is-live' : ''}`;
    if (bw?.isNow) {
      statusPill.textContent = `☕ Break Window Active (${bw.range})`;
    } else if (liveCard) {
      statusPill.textContent = `🟢 Live Now: ${liveCard.subjectTag} (${liveCard.timeRange})`;
    } else if (nextScheduledCard) {
      statusPill.textContent = `⏭ Up Next: ${nextScheduledCard.subjectTag}${nextScheduledCard.startClock ? ` at ${nextScheduledCard.startClock}` : ''}`;
    } else {
      statusPill.textContent = '✦ All scheduled blocks complete today!';
    }

    const qStats = getPracticeStats();
    const qPill = document.createElement('button');
    qPill.type = 'button';
    qPill.className = 'live-status-pill live-status-btn';
    qPill.textContent = `🎯 Qs: ${qStats.solvedToday} today • ${qStats.solvedWeek}/75 wk (+1)`;
    qPill.title = 'Click to log +1 solved JEE question';
    qPill.onclick = () => {
      recordSolvedQuestion(1);
      const updated = getPracticeStats();
      showToast(`Logged +1 Q (${updated.solvedWeek} this week)`);
      if (updated.solvedToday > 0 && updated.solvedToday % 5 === 0) {
        notifyCoachMilestone('qMilestone', updated.solvedToday);
      }
    };

    const briefPill = document.createElement('button');
    briefPill.type = 'button';
    briefPill.className = 'live-status-pill live-status-btn';
    briefPill.textContent = '🗣️ Brief Today';
    briefPill.title = "Hear today's deep study plan & future prep tip in English";
    briefPill.onclick = () => speakTodayBriefing();

    const tipPill = document.createElement('button');
    tipPill.type = 'button';
    tipPill.className = 'live-status-pill live-status-btn';
    tipPill.textContent = '💡 Prep Tip';
    tipPill.title = 'Hear an exam preparation and study technique tip';
    tipPill.onclick = () => speakPrepTip();

    const voiceSwitchPill = document.createElement('button');
    voiceSwitchPill.type = 'button';
    voiceSwitchPill.className = 'live-status-pill live-status-btn';
    voiceSwitchPill.id = 'homeSwitchVoicePill';
    voiceSwitchPill.textContent = `🎙️ Voice: ${getActiveVoiceName()}`;
    voiceSwitchPill.title = 'Click to switch mentor voice (or use Ctrl+K)';
    voiceSwitchPill.onclick = () => {
      cycleVoice();
      voiceSwitchPill.textContent = `🎙️ Voice: ${getActiveVoiceName()}`;
    };

    const visualPill = document.createElement('button');
    visualPill.type = 'button';
    visualPill.className = 'live-status-pill live-status-btn';
    visualPill.id = 'homeVisualPill';
    visualPill.textContent = '🎨 2D Visual';
    visualPill.title = "Open a fresh 2D animated explanation of today's schedule";
    visualPill.onclick = () => showFreshScheduleVisual("Today's 2D Schedule Visual");

    const setupPill = document.createElement('button');
    setupPill.type = 'button';
    setupPill.className = 'live-status-pill live-status-btn';
    setupPill.id = 'homeSetupPill';
    setupPill.textContent = '✨ Personalize';
    setupPill.title = 'Customize your name, exam track, and daily timings';
    setupPill.onclick = () => openOnboardingModal();

    els.homeLiveStatus.append(statusPill, qPill, briefPill, tipPill, visualPill, voiceSwitchPill, setupPill);
  }

  if (!els.homeScheduleGrid) return;
  els.homeScheduleGrid.innerHTML = '';

  for (const card of overview.cards) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `subject-quick-card${card.done ? ' is-done' : ''}${card.isNow ? ' is-now' : ''}`;

    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'sq-thumb-wrap';

    const img = document.createElement('img');
    img.src = card.thumbUrl;
    img.alt = card.title;
    img.loading = 'lazy';

    const dur = document.createElement('span');
    dur.className = 'sq-dur-pill';
    dur.textContent = `${card.minutes}m`;

    thumbWrap.append(img, dur);

    if (card.done) {
      const donePill = document.createElement('span');
      donePill.className = 'sq-done-pill';
      donePill.textContent = '✓ Done';
      thumbWrap.appendChild(donePill);
    } else if (card.isNow) {
      const nowPill = document.createElement('span');
      nowPill.className = 'sq-now-pill';
      nowPill.textContent = '● Live Slot';
      thumbWrap.appendChild(nowPill);
    }

    const meta = document.createElement('div');
    meta.className = 'sq-meta';

    const tag = document.createElement('span');
    tag.className = `sq-tag ${card.subjectClass}`;
    tag.textContent = card.subjectTag;

    const strong = document.createElement('strong');
    strong.textContent = card.title;

    meta.append(tag, strong);
    if (card.timeRange) {
      const slotSpan = document.createElement('span');
      slotSpan.className = `sq-time-range${card.isNow ? ' is-now' : ''}`;
      slotSpan.textContent = `🕒 ${card.timeRange}`;
      meta.appendChild(slotSpan);
    }

    const small = document.createElement('small');
    small.textContent = card.desc;

    meta.append(small);
    btn.append(thumbWrap, meta);
    btn.addEventListener('click', () => openScheduleItem(card));
    els.homeScheduleGrid.appendChild(btn);
  }
}

function renderScheduleMenu() {
  if (!els.samplesMenu) return;
  const groups = getScheduleDropdownGroups();
  els.samplesMenu.innerHTML = '';

  groups.forEach((group, idx) => {
    if (idx > 0) {
      const divider = document.createElement('div');
      divider.className = 'menu-divider';
      els.samplesMenu.appendChild(divider);
    }

    const header = document.createElement('div');
    header.className = 'menu-group-label';
    header.textContent = group.heading;
    els.samplesMenu.appendChild(header);

    const bw = idx === 0 ? getTodayScheduleOverview().breakWindow : null;
    let breakAdded = false;
    for (const item of group.items) {
      if (bw?.enabled && !breakAdded && Number.isFinite(item.startMin) && item.startMin >= bw.endMin) {
        const brPill = document.createElement('div');
        brPill.className = 'menu-break-pill';
        brPill.textContent = `☕ Break • ${bw.range} (${bw.minutes}m)`;
        els.samplesMenu.appendChild(brPill);
        breakAdded = true;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item menu-item-media';

      const img = document.createElement('img');
      img.className = 'menu-thumb';
      img.src = item.thumbUrl;
      img.alt = '';
      img.loading = 'lazy';

      const wrap = document.createElement('div');
      wrap.className = 'menu-text';

      const titleSpan = document.createElement('span');
      titleSpan.textContent = item.title;

      const subSmall = document.createElement('small');
      const parts = [item.subjectTag];
      if (item.timeRange) parts.push(item.timeRange);
      if (item.minutes) parts.push(`${item.minutes}m`);
      if (item.done) parts.push('Done');
      if (item.desc || item.subtitle) parts.push(item.desc || item.subtitle);
      subSmall.textContent = parts.join(' • ');

      wrap.append(titleSpan, subSmall);
      btn.append(img, wrap);
      btn.addEventListener('click', () => {
        closeAllPopovers();
        openScheduleItem(item);
      });
      els.samplesMenu.appendChild(btn);
    }
  });
}

function renderRecentMenu() {
  const list = getRecentList();
  els.recentList.innerHTML = '';
  if (!list.length) {
    const empty = document.createElement('div');
    empty.style.padding = '8px';
    empty.style.fontSize = '12px';
    empty.style.color = 'var(--text-muted)';
    empty.textContent = 'No lectures saved yet.';
    els.recentList.appendChild(empty);
    return;
  }

  for (const item of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-item menu-item-media';
    const img = document.createElement('img');
    img.className = 'menu-thumb';
    img.src = ytThumbUrl(item.videoId);
    img.alt = '';
    img.loading = 'lazy';

    const wrap = document.createElement('div');
    wrap.className = 'menu-text';
    const title = document.createElement('span');
    title.textContent = item.title;
    const sub = document.createElement('small');
    sub.textContent = item.videoId;
    wrap.append(title, sub);

    btn.append(img, wrap);
    btn.addEventListener('click', () => {
      closeAllPopovers();
      openVideo(item.videoId, { title: item.title });
    });
    els.recentList.appendChild(btn);
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getPaperCanvasColors() {
  if (state.paper.includes('theme-cream')) {
    return {
      bg: '#f6efe0',
      dots: 'rgba(92, 72, 48, 0.16)',
      grid: 'rgba(92, 72, 48, 0.12)',
      ruled: 'rgba(180, 120, 60, 0.16)',
      boxBg: 'rgba(255, 252, 244, 0.95)',
      text: '#292524',
      light: true,
    };
  }
  if (state.paper.includes('theme-light')) {
    return {
      bg: '#f8f6f1',
      dots: 'rgba(15, 23, 42, 0.14)',
      grid: 'rgba(15, 23, 42, 0.1)',
      ruled: 'rgba(59, 130, 246, 0.15)',
      boxBg: 'rgba(255, 255, 255, 0.94)',
      text: '#0f172a',
      light: true,
    };
  }
  if (state.paper.includes('theme-chalk')) {
    return {
      bg: '#0d211a',
      dots: 'rgba(167, 243, 208, 0.13)',
      grid: 'rgba(167, 243, 208, 0.11)',
      ruled: 'rgba(167, 243, 208, 0.12)',
      boxBg: 'rgba(17, 42, 33, 0.9)',
      text: '#ecfdf5',
      light: false,
    };
  }
  if (state.paper.includes('theme-oled')) {
    return {
      bg: '#020307',
      dots: 'rgba(148, 163, 184, 0.12)',
      grid: 'rgba(148, 163, 184, 0.1)',
      ruled: 'rgba(148, 163, 184, 0.1)',
      boxBg: 'rgba(10, 13, 22, 0.92)',
      text: '#f8fafc',
      light: false,
    };
  }
  return {
    bg: '#070b14',
    dots: 'rgba(148, 163, 184, 0.14)',
    grid: 'rgba(148, 163, 184, 0.12)',
    ruled: 'rgba(148, 163, 184, 0.12)',
    boxBg: 'rgba(15, 23, 42, 0.88)',
    text: '#f1f5f9',
    light: false,
  };
}

function renderPageToCanvas(page, rect, { scale = 2, footerLabel = '' } = {}) {
  const w = Math.max(640, Math.round(rect.width || 1200));
  const h = Math.max(400, Math.round(rect.height || 720));
  const out = document.createElement('canvas');
  out.width = Math.floor(w * scale);
  out.height = Math.floor(h * scale);
  const octx = out.getContext('2d');
  octx.scale(scale, scale);

  const pal = getPaperCanvasColors();
  octx.fillStyle = pal.bg;
  octx.fillRect(0, 0, w, h);

  octx.save();
  if (state.paper.includes('paper-dots')) {
    octx.fillStyle = pal.dots;
    for (let x = 12; x < w; x += 24) {
      for (let y = 12; y < h; y += 24) {
        octx.beginPath();
        octx.arc(x, y, 1.25, 0, Math.PI * 2);
        octx.fill();
      }
    }
  } else if (state.paper.includes('paper-grid')) {
    octx.strokeStyle = pal.grid;
    octx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) {
      octx.beginPath();
      octx.moveTo(x, 0);
      octx.lineTo(x, h);
      octx.stroke();
    }
    for (let y = 0; y < h; y += 28) {
      octx.beginPath();
      octx.moveTo(0, y);
      octx.lineTo(w, y);
      octx.stroke();
    }
  } else if (state.paper.includes('paper-ruled')) {
    octx.strokeStyle = pal.ruled;
    octx.lineWidth = 1;
    for (let y = 32; y < h; y += 32) {
      octx.beginPath();
      octx.moveTo(0, y);
      octx.lineTo(w, y);
      octx.stroke();
    }
  }
  octx.restore();

  for (const stroke of page.strokes || []) {
    drawStroke(octx, stroke);
  }

  const exportFonts = {
    sans: '13px "Segoe UI", sans-serif',
    hand: '15px "Ink Free", "Segoe Print", cursive',
    serif: '13.5px Georgia, Cambria, serif',
    mono: '12.5px "Cascadia Code", Consolas, monospace',
  };
  for (const box of page.textBoxes || []) {
    octx.save();
    octx.fillStyle = pal.boxBg;
    octx.strokeStyle = box.color || '#38bdf8';
    octx.lineWidth = 1.5;
    const lines = (box.text || '').split('\n');
    const boxW = box.w || 230;
    const boxH = Math.max(54, 28 + lines.length * 19);
    octx.fillRect(box.x, box.y, boxW, boxH);
    octx.strokeRect(box.x, box.y, boxW, boxH);

    octx.fillStyle = pal.text;
    octx.font = exportFonts[state.noteFont] || exportFonts.sans;
    lines.forEach((line, i) => {
      octx.fillText(line, box.x + 9, box.y + 24 + i * 18, boxW - 18);
    });
    octx.restore();
  }

  if (footerLabel) {
    octx.save();
    octx.fillStyle = pal.light ? 'rgba(15, 23, 42, 0.5)' : 'rgba(248, 250, 252, 0.45)';
    octx.font = '11px "Segoe UI", sans-serif';
    octx.fillText(footerLabel, 14, h - 12);
    octx.restore();
  }

  return out;
}

function exportCurrentPagePng() {
  const rect = els.stage.getBoundingClientRect();
  const out = renderPageToCanvas(currentPage(), rect, { scale: 2 });
  out.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `${state.videoId || 'scratch'}-page-${state.currentPageIdx + 1}.png`);
    }
  });
}

function dataUrlToUint8(dataUrl) {
  const b64 = dataUrl.split(',')[1] || '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function buildPdfFromJpegs(pages) {
  const enc = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const offsets = [0];
  const pushStr = (s) => {
    const b = enc.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    offset += b.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  const pageIds = [];
  const totalPages = pages.length;
  // Object IDs: 1 = Catalog, 2 = Pages, then per page i: pageObj, contentObj, imgObj
  let nextId = 3;
  const records = pages.map(() => {
    const pId = nextId++;
    const cId = nextId++;
    const iId = nextId++;
    pageIds.push(`${pId} 0 R`);
    return { pId, cId, iId };
  });

  const writeObj = (id, bodyBuilder) => {
    offsets[id] = offset;
    pushStr(`${id} 0 obj\n`);
    bodyBuilder();
    pushStr('\nendobj\n');
  };

  writeObj(1, () => pushStr('<< /Type /Catalog /Pages 2 0 R >>'));
  writeObj(2, () => pushStr(`<< /Type /Pages /Count ${totalPages} /Kids [ ${pageIds.join(' ')} ] >>`));

  pages.forEach((pg, idx) => {
    const { pId, cId, iId } = records[idx];
    const pw = pg.ptWidth;
    const ph = pg.ptHeight;
    const contentStream = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im0 Do\nQ\n`;
    writeObj(pId, () => {
      pushStr(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${iId} 0 R >> >> /Contents ${cId} 0 R >>`,
      );
    });
    writeObj(cId, () => {
      pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream`);
    });
    writeObj(iId, () => {
      pushStr(
        `<< /Type /XObject /Subtype /Image /Width ${pg.pxWidth} /Height ${pg.pxHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`,
      );
      pushBytes(pg.jpeg);
      pushStr('\nendstream');
    });
  });

  const xrefOffset = offset;
  pushStr(`xref\n0 ${nextId}\n0000000000 65535 f \n`);
  for (let id = 1; id < nextId; id++) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}

function exportAllPagesPdf() {
  const rect = els.stage.getBoundingClientRect();
  const total = state.pages.length;
  const pdfPages = state.pages.map((page, idx) => {
    const c = renderPageToCanvas(page, rect, {
      scale: 1.5,
      footerLabel: `${state.videoTitle || 'LectureCanvas'} • Page ${idx + 1} / ${total}`,
    });
    const jpeg = dataUrlToUint8(c.toDataURL('image/jpeg', 0.9));
    return {
      pxWidth: c.width,
      pxHeight: c.height,
      ptWidth: 842,
      ptHeight: Math.round((842 * c.height) / Math.max(1, c.width)),
      jpeg,
    };
  });
  const blob = buildPdfFromJpegs(pdfPages);
  downloadBlob(blob, `${state.videoId || 'lecture'}-notes.pdf`);
  showToast(`Exported ${total} page${total > 1 ? 's' : ''} to PDF`);
}

function exportQuestionsMarkdown() {
  const lines = [
    `# ${state.videoTitle || 'Lecture Notes'}`,
    state.videoId ? `YouTube: https://www.youtube.com/watch?v=${state.videoId}` : '',
    '',
    '## Questions & Timestamped Notes',
    '',
  ];

  if (!state.questions.length) {
    lines.push('_No questions recorded._');
  } else {
    for (const q of state.questions) {
      const box = q.resolved ? '[x]' : '[ ]';
      lines.push(`- ${box} **[${formatTime(q.time)}]** ${q.text}`);
    }
  }

  lines.push('', '## On-Screen Text Boxes', '');
  state.pages.forEach((p, idx) => {
    for (const tb of p.textBoxes) {
      if (tb.text?.trim()) {
        const ts = tb.time !== null && tb.time !== undefined ? `[${formatTime(tb.time)}] ` : '';
        lines.push(`- (Page ${idx + 1}) ${ts}${tb.text.trim()}`);
      }
    }
  });

  downloadBlob(
    new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }),
    `${state.videoId || 'lecture'}-notes.md`,
  );
}

function exportLectureJson() {
  const data = {
    videoId: state.videoId,
    videoTitle: state.videoTitle,
    pages: state.pages,
    questions: state.questions,
    exportedAt: new Date().toISOString(),
  };
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${state.videoId || 'lecture'}-backup.json`,
  );
}

// ---------------- Resizing & Dragging Video ----------------

function initSplitResizer() {
  els.splitResizer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    els.splitResizer.setPointerCapture(e.pointerId);
    const stageRect = els.stage.getBoundingClientRect();

    const onMove = (ev) => {
      const videoWidth =
        state.layout === 'split-left'
          ? ev.clientX - stageRect.left - 14
          : stageRect.right - ev.clientX - 14;
      const pct = Math.max(24, Math.min(76, (videoWidth / stageRect.width) * 100));
      state.splitWidthPct = Number(pct.toFixed(1));
      els.stage.style.setProperty('--video-split-width', `${state.splitWidthPct}%`);
    };
    const onUp = () => {
      els.splitResizer.removeEventListener('pointermove', onMove);
      els.splitResizer.removeEventListener('pointerup', onUp);
      savePrefs();
    };
    els.splitResizer.addEventListener('pointermove', onMove);
    els.splitResizer.addEventListener('pointerup', onUp);
  });
}

function initFloatingWindowControls() {
  els.floatDragBar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    els.floatDragBar.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...state.floatBox };
    const stageRect = els.stage.getBoundingClientRect();

    const onMove = (ev) => {
      state.floatBox.x = Math.max(
        8,
        Math.min(stageRect.width - state.floatBox.w - 8, orig.x + (ev.clientX - startX)),
      );
      state.floatBox.y = Math.max(
        8,
        Math.min(stageRect.height - state.floatBox.h - 74, orig.y + (ev.clientY - startY)),
      );
      applyLayout();
    };
    const onUp = () => {
      els.floatDragBar.removeEventListener('pointermove', onMove);
      els.floatDragBar.removeEventListener('pointerup', onUp);
    };
    els.floatDragBar.addEventListener('pointermove', onMove);
    els.floatDragBar.addEventListener('pointerup', onUp);
  });

  els.floatResizeHandle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    els.floatResizeHandle.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...state.floatBox };

    const onMove = (ev) => {
      state.floatBox.w = Math.max(300, orig.w + (ev.clientX - startX));
      state.floatBox.h = Math.max(230, orig.h + (ev.clientY - startY));
      applyLayout();
    };
    const onUp = () => {
      els.floatResizeHandle.removeEventListener('pointermove', onMove);
      els.floatResizeHandle.removeEventListener('pointerup', onUp);
    };
    els.floatResizeHandle.addEventListener('pointermove', onMove);
    els.floatResizeHandle.addEventListener('pointerup', onUp);
  });
}

// ---------------- UI Wiring & Shortcuts ----------------

function closeAllPopovers() {
  [
    els.samplesMenu,
    els.recentMenu,
    els.paperMenu,
    els.exportMenu,
    els.colorOptionMenu,
    els.sizeOptionMenu,
  ].forEach((m) => m?.classList.add('hidden'));
  els.colorOptionBtn?.setAttribute('aria-expanded', 'false');
  els.sizeOptionBtn?.setAttribute('aria-expanded', 'false');
  if (state.lectureOngoing && state.autoHideBars) {
    scheduleBarsHide(2000);
  }
}

function togglePopover(menu) {
  const wasHidden = menu.classList.contains('hidden');
  closeAllPopovers();
  if (wasHidden) menu.classList.remove('hidden');
}

function setActiveSection(section, { tab = null } = {}) {
  const showPlan = section === 'plan';
  closeAllPopovers();
  els.questionsDrawer.classList.add('hidden');
  els.chatDrawer.classList.add('hidden');
  els.studyPlanDrawer.classList.toggle('hidden', !showPlan);
  document.body.classList.toggle('plan-open', showPlan);
  els.workspaceCanvasBtn?.classList.toggle('active', !showPlan);
  els.studyPlanToggleBtn?.classList.toggle('active', showPlan);
  syncHomeLandingChrome();

  if (showPlan) {
    if (tab) setStudyPlanTab(tab);
    else renderStudyPlan();
    document.body.classList.remove('bars-autohidden');
    syncFocusButtons();
  } else if (state.lectureOngoing && state.autoHideBars) {
    scheduleBarsHide(1800);
  }
  renderStageTimerWidget(getTimerSnapshot());
}

// ---------------- Stage Floating Timer, Formula Sheet & Command Palette ----------------

const RING_CIRCUMFERENCE = 2 * Math.PI * 16;

function renderStageTimerWidget(snap) {
  if (!els.stageTimerWidget) return;
  const show = Boolean(snap && !document.body.classList.contains('plan-open'));
  els.stageTimerWidget.classList.toggle('hidden', !show);
  if (!show) return;
  if (els.stageTimerReadout) els.stageTimerReadout.textContent = snap.readout;
  if (els.stageTimerLabel) els.stageTimerLabel.textContent = snap.title;
  if (els.stageTimerToggleBtn) els.stageTimerToggleBtn.textContent = snap.running ? '❚❚' : '▶';
  if (els.timerRingFg) {
    const pct = snap.totalSec > 0 ? Math.max(0, Math.min(1, snap.remainingSec / snap.totalSec)) : 0;
    els.timerRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
  }
}

function initStageTimerWidget() {
  if (!els.stageTimerWidget) return;
  els.stageTimerToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleActiveBlockTimer();
  });
  els.stageTimerPlusQBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    recordSolvedQuestion(1);
    showToast(`Logged +1 Q (${getPracticeStats().solvedWeek} this week)`);
  });
  els.stageTimerResetBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetActiveBlockTimer();
  });

  els.stageTimerWidget.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    const w = els.stageTimerWidget;
    w.setPointerCapture(e.pointerId);
    const stageRect = els.stage.getBoundingClientRect();
    const rect = w.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = rect.left - stageRect.left;
    const origTop = rect.top - stageRect.top;

    const onMove = (ev) => {
      const x = Math.max(8, Math.min(stageRect.width - rect.width - 8, origLeft + ev.clientX - startX));
      const y = Math.max(8, Math.min(stageRect.height - rect.height - 8, origTop + ev.clientY - startY));
      w.style.left = `${x}px`;
      w.style.top = `${y}px`;
      w.style.right = 'auto';
    };
    const onUp = () => {
      w.removeEventListener('pointermove', onMove);
      w.removeEventListener('pointerup', onUp);
    };
    w.addEventListener('pointermove', onMove);
    w.addEventListener('pointerup', onUp);
  });
}

let activeFormulaSubj = 'All';

function renderFormulasModal() {
  if (!els.formulaCardsList) return;
  const query = (els.formulaSearchInput?.value || '').trim().toLowerCase();
  const sheets = getFormulaSheets().filter((item) => {
    if (activeFormulaSubj !== 'All' && item.subject !== activeFormulaSubj) return false;
    if (!query) return true;
    return `${item.subject} ${item.title} ${item.body}`.toLowerCase().includes(query);
  });

  els.formulaCardsList.innerHTML = '';
  if (!sheets.length) {
    els.formulaCardsList.innerHTML = '<p class="study-note">No matching formula cards found.</p>';
    return;
  }

  for (const sheet of sheets) {
    const card = document.createElement('div');
    card.className = 'formula-card';

    const head = document.createElement('div');
    head.className = 'formula-card-head';
    const title = document.createElement('strong');
    title.textContent = `${sheet.subject} — ${sheet.title}`;

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'btn btn-primary btn-sm';
    pinBtn.textContent = '📌 Pin';
    pinBtn.onclick = () => {
      if (document.body.classList.contains('is-home-landing')) {
        els.emptyPrompt.classList.add('hidden');
        syncHomeLandingChrome();
      }
      const rect = els.stage.getBoundingClientRect();
      const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
      createTextBoxAt(x, 68 + Math.random() * 70, `**${sheet.title}:**\n${sheet.body}`, state.videoId ? getCurrentVideoTime() : null);
      els.formulasModal.classList.add('hidden');
      showToast(`Pinned ${sheet.title} to canvas`);
    };

    head.append(title, pinBtn);
    const body = document.createElement('div');
    body.className = 'formula-card-body';
    renderFormattedMessage(body, sheet.body);

    card.append(head, body);
    els.formulaCardsList.appendChild(card);
  }
}

let cmdItems = [];
let cmdSelectedIdx = 0;

function buildCommandPaletteItems() {
  const items = [];
  const overview = getTodayScheduleOverview();
  overview.cards.forEach((c) => {
    items.push({
      tag: 'Today',
      title: `${c.subjectTag}: ${c.title}`,
      sub: `${c.timeRange || `${c.minutes}m`} • ${c.desc}`,
      run: () => openScheduleItem(c),
    });
  });

  const data = getCommandPaletteData();
  data.backlogHtml.forEach((b) => {
    items.push({
      tag: 'Library',
      title: b.name,
      sub: 'Open study material on canvas',
      run: () => {
        setActiveSection('canvas');
        openLocalMaterial(b.url, b.name);
      },
    });
  });

  data.chapters.forEach((ch) => {
    items.push({
      tag: ch.subject,
      title: ch.title,
      sub: ch.url ? 'Launch lecture video' : 'Open chapter in Study Plan',
      run: () => {
        if (ch.url) {
          const parsed = parseYouTubeInput(ch.url);
          if (parsed) {
            setActiveSection('canvas');
            openVideo(parsed.videoId, { title: `${ch.subject}: ${ch.title}`, startSeconds: parsed.startSeconds });
            return;
          }
        }
        setActiveSection('plan', { tab: 'chapters' });
      },
    });
  });

  data.formulas.forEach((f) => {
    items.push({
      tag: 'Formula',
      title: `Pin ${f.title}`,
      sub: `${f.subject} cheat sheet`,
      run: () => {
        if (document.body.classList.contains('is-home-landing')) {
          els.emptyPrompt.classList.add('hidden');
          syncHomeLandingChrome();
        }
        setActiveSection('canvas');
        const rect = els.stage.getBoundingClientRect();
        const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
        createTextBoxAt(x, 72, `**${f.title}:**\n${f.body}`, state.videoId ? getCurrentVideoTime() : null);
      },
    });
  });

  const quickActions = [
    { tag: 'Visual', title: 'Open Stickify 2D Teacher Visual', sub: 'Animated Stickify teacher & daily chalkboard briefing', run: () => showFreshScheduleVisual("Today's Schedule Visual") },
    { tag: 'Voice', title: 'Brief Today’s Study Plan', sub: 'Speak daily schedule, targets & smart study tip', run: () => speakTodayBriefing() },
    { tag: 'Voice', title: 'Smart Study & Prep Tip', sub: 'Science-backed memory, focus & exam strategy tip', run: () => speakPrepTip() },
    { tag: 'Setup', title: 'Personalize Name, Exam Track & Timings', sub: 'Switch between JEE, NEET, Coding, or Boards anytime', run: () => openOnboardingModal() },
    { tag: 'Pro', title: 'LectureCanvas Pro License', sub: 'View Free vs Pro features or activate license key', run: () => openProModal() },
    { tag: 'Voice', title: 'Switch to Next English Voice', sub: `Currently: ${getActiveVoiceName()}`, run: () => cycleVoice() },
    { tag: 'Voice', title: 'Pause / Resume Voice Coach', sub: 'Toggle spoken guidance & AI voice replies', run: () => toggleVoicePause() },
    ...listEnglishVoices().slice(0, 8).map((v) => ({
      tag: 'Voice',
      title: `Use Voice: ${v.name}`,
      sub: `${v.lang} mentor voice`,
      run: () => setVoiceByURI(v.voiceURI, { announce: true }),
    })),
    { tag: 'Action', title: 'Export All Pages as PDF', sub: 'Download multi-page notebook PDF', run: () => exportAllPagesPdf() },
    { tag: 'Action', title: 'Insert X–Y Coordinate Axes', sub: 'Stamp graph axes on current canvas page', run: () => insertCoordinateAxesOnPage() },
    { tag: 'Action', title: 'Open Formula Cheat Sheets', sub: 'Browse & search Physics, Chem & Maths formulas', run: () => { els.formulasModal?.classList.remove('hidden'); renderFormulasModal(); } },
    { tag: 'Theme', title: 'Paper: Warm Cream (Dotted)', sub: 'Low-glare warm parchment notebook', run: () => { state.paper = 'paper-dots theme-cream'; applyPaper(); } },
    { tag: 'Theme', title: 'Paper: Chalkboard (Emerald Grid)', sub: 'Classic deep green chalkboard surface', run: () => { state.paper = 'paper-grid theme-chalk'; applyPaper(); } },
    { tag: 'Theme', title: 'Paper: Midnight OLED (Pitch)', sub: 'High-contrast pitch black canvas', run: () => { state.paper = 'paper-plain theme-oled'; applyPaper(); } },
    { tag: 'Theme', title: 'Paper: Dark Dotted', sub: 'Default studio dark dotted paper', run: () => { state.paper = 'paper-dots theme-dark'; applyPaper(); } },
    { tag: 'Tool', title: 'Laser Pointer (K)', sub: 'Fading highlight trail over video or notes', run: () => setTool('laser') },
    { tag: 'Plan', title: 'Open Study Plan Studio (S)', sub: 'Timetable, 6-week roadmap, Study Library & stats', run: () => setActiveSection('plan') },
  ];
  return [...items, ...quickActions];
}

function renderCmdPalette() {
  if (!els.cmdResultsList) return;
  const q = (els.cmdSearchInput?.value || '').trim().toLowerCase();
  const all = buildCommandPaletteItems();
  cmdItems = (q ? all.filter((it) => `${it.tag} ${it.title} ${it.sub}`.toLowerCase().includes(q)) : all).slice(0, 14);
  if (cmdSelectedIdx >= cmdItems.length) cmdSelectedIdx = 0;

  els.cmdResultsList.innerHTML = '';
  if (!cmdItems.length) {
    els.cmdResultsList.innerHTML = '<div style="padding:12px;font-size:12px;color:var(--text-muted)">No matching results.</div>';
    return;
  }

  cmdItems.forEach((it, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cmd-item${idx === cmdSelectedIdx ? ' selected' : ''}`;
    btn.innerHTML = `<div><strong>${it.title}</strong><small>${it.sub}</small></div><span class="cmd-tag">${it.tag}</span>`;
    btn.onclick = () => {
      els.cmdPaletteModal.classList.add('hidden');
      it.run();
    };
    els.cmdResultsList.appendChild(btn);
  });
}

function openCmdPalette() {
  if (!els.cmdPaletteModal) return;
  closeAllPopovers();
  cmdSelectedIdx = 0;
  els.cmdSearchInput.value = '';
  els.cmdPaletteModal.classList.remove('hidden');
  renderCmdPalette();
  setTimeout(() => els.cmdSearchInput.focus(), 20);
}

function renderAll() {
  redrawCanvas();
  renderTextLayer();
  updatePageUI();
  renderQuestions();
  renderChatMessages();
  updateChatContextUI();
}

function bindEvents() {
  els.workspaceCanvasBtn?.addEventListener('click', () => {
    const wasPlan = document.body.classList.contains('plan-open');
    setActiveSection('canvas');
    if (!wasPlan && !state.videoId && !state.localMaterialUrl && els.emptyPrompt.classList.contains('hidden')) {
      els.emptyPrompt.classList.remove('hidden');
    }
    syncHomeLandingChrome();
  });

  // URL submit
  els.urlForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseYouTubeInput(els.ytUrlInput.value);
    if (!parsed) {
      els.ytUrlInput.focus();
      els.ytUrlInput.setCustomValidity('Please enter a valid YouTube link or 11-character video ID.');
      els.ytUrlInput.reportValidity();
      setTimeout(() => els.ytUrlInput.setCustomValidity(''), 2000);
      return;
    }
    setActiveSection('canvas');
    openVideo(parsed.videoId, { startSeconds: parsed.startSeconds });
  });

  // Popovers
  els.samplesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderScheduleMenu();
    togglePopover(els.samplesMenu);
  });
  els.recentBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderRecentMenu();
    togglePopover(els.recentMenu);
  });
  els.paperBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.paperMenu);
  });
  els.exportBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.exportMenu);
  });
  els.voiceCoachBtn?.addEventListener('click', () => {
    toggleVoicePause();
  });
  els.voiceCaptionStopBtn?.addEventListener('click', () => {
    toggleVoicePause();
  });
  els.voiceCaptionSelect?.addEventListener('change', () => {
    setVoiceByURI(els.voiceCaptionSelect.value, { announce: true });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-wrap, .tool-option-wrap')) closeAllPopovers();
  });

  // Today's Schedule Actions & Studio Quick Links
  document.getElementById('emptySampleBtn')?.addEventListener('click', () => {
    if (nextScheduledCard) {
      openScheduleItem(nextScheduledCard);
    } else {
      setActiveSection('plan');
    }
  });
  document.getElementById('emptyPasteFocusBtn')?.addEventListener('click', () => {
    els.ytUrlInput.focus();
  });
  document.getElementById('emptyFreeCanvasBtn')?.addEventListener('click', () => {
    els.emptyPrompt.classList.add('hidden');
    syncHomeLandingChrome();
    showToast('Free Canvas ready — draw anywhere! Click Canvas in top bar to show Today’s card again.');
  });
  document.getElementById('emptyOpenPlanBtn')?.addEventListener('click', () => {
    setActiveSection('plan');
  });
  document.getElementById('homeOpenPlanCard')?.addEventListener('click', () => {
    setActiveSection('plan', { tab: 'today' });
  });
  document.getElementById('homeOpenAiCard')?.addEventListener('click', () => {
    setActiveSection('canvas');
    els.chatDrawer.classList.remove('hidden');
    updateChatContextUI();
    renderChatMessages();
    els.chatInput.focus();
  });
  document.getElementById('homeOpenBacklogCard')?.addEventListener('click', () => {
    setActiveSection('plan', { tab: 'library' });
  });
  els.autoHideToggleBtn?.addEventListener('click', () => {
    setAutoHideEnabled(!state.autoHideBars);
  });
  els.focusRevealBtn?.addEventListener('click', () => {
    revealLectureBars(8000);
  });

  // Layout switcher
  document.querySelectorAll('.seg-btn[data-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.layout;
      applyLayout();
    });
  });
  els.dockLeftBtn.addEventListener('click', () => {
    state.layout = 'split-left';
    applyLayout();
  });
  els.dockRightBtn.addEventListener('click', () => {
    state.layout = 'split';
    applyLayout();
  });

  // Paper backgrounds & Note Writing Fonts
  document.querySelectorAll('#paperMenu .menu-item[data-paper]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.paper = btn.dataset.paper;
      applyPaper();
      closeAllPopovers();
    });
  });
  document.querySelectorAll('#paperMenu .menu-item[data-note-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.noteFont = btn.dataset.noteFont;
      applyNoteFont();
      closeAllPopovers();
      showToast(`Writing Font → ${btn.textContent.trim()}`);
    });
  });

  els.toggleHoldSnapBtn?.addEventListener('click', () => {
    state.holdSnap = !state.holdSnap;
    syncHoldSnapUI();
    syncFocusMiniHud();
    savePrefs();
    showToast(state.holdSnap ? 'Hold-to-Snap Shapes ON (pause 0.4s to snap line/circle/box)' : 'Hold-to-Snap Shapes OFF');
  });
  els.insertAxesBtn?.addEventListener('click', () => {
    closeAllPopovers();
    insertCoordinateAxesOnPage();
  });
  els.prevPageBtn.addEventListener('click', () => goToPage(state.currentPageIdx - 1));
  els.nextPageBtn.addEventListener('click', () => goToPage(state.currentPageIdx + 1));
  els.addPageBtn.addEventListener('click', addNewPage);
  els.delPageBtn.addEventListener('click', deleteCurrentPage);

  // Tools
  document.querySelectorAll('.tool-btn[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => setTool(btn.dataset.tool));
  });
  els.penStyleBtn?.addEventListener('click', cyclePenStyle);
  els.stylusDirectBtn?.addEventListener('click', () => setStylusDirect(!state.stylusDirect));

  els.colorOptionBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.colorOptionMenu);
    els.colorOptionBtn.setAttribute('aria-expanded', String(!els.colorOptionMenu?.classList.contains('hidden')));
  });
  els.sizeOptionBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.sizeOptionMenu);
    els.sizeOptionBtn.setAttribute('aria-expanded', String(!els.sizeOptionMenu?.classList.contains('hidden')));
  });

  document.querySelectorAll('.color-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.color = btn.dataset.color;
      document.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('active'));
      btn.classList.add('active');
      if (state.tool === 'cursor' || state.tool === 'eraser' || state.tool === 'laser') {
        setTool(state.lastWriteTool || 'pen');
      }
      syncNibPreview();
      syncFocusMiniHud();
      savePrefs();
      closeAllPopovers();
    });
  });

  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.size = Number(btn.dataset.size);
      document.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      syncNibPreview();
      savePrefs();
      closeAllPopovers();
    });
  });

  els.undoBtn.addEventListener('click', undo);
  els.redoBtn.addEventListener('click', redo);

  els.toggleInkBtn.addEventListener('click', () => {
    state.inkHidden = !state.inkHidden;
    els.committedCanvas.classList.toggle('ink-hidden', state.inkHidden);
    els.inkCanvas.classList.toggle('ink-hidden', state.inkHidden);
    els.textLayer.classList.toggle('ink-hidden', state.inkHidden);
    els.toggleInkBtn.classList.toggle('active', state.inkHidden);
  });

  els.clearPageBtn.addEventListener('click', () => {
    const page = currentPage();
    if (!page.strokes.length && !page.textBoxes.length) return;
    pushUndoSnapshot();
    page.strokes = [];
    page.textBoxes = [];
    renderAll();
    saveLectureData();
    showToast('Page cleared', 'Undo', undo);
  });

  els.collapseToolbarBtn.addEventListener('click', () => {
    els.toolbar.classList.add('hidden');
    els.expandToolbarBtn.classList.remove('hidden');
  });
  els.expandToolbarBtn.addEventListener('click', () => {
    els.expandToolbarBtn.classList.add('hidden');
    els.toolbar.classList.remove('hidden');
  });

  // Video Controls
  els.playPauseBtn.addEventListener('click', togglePlayPause);
  els.rewindBtn.addEventListener('click', () => seekVideoTo(getCurrentVideoTime() - 10));
  els.forwardBtn.addEventListener('click', () => seekVideoTo(getCurrentVideoTime() + 10));
  els.seekSlider.addEventListener('input', () => {
    state.isSeeking = true;
    els.currentTimeLabel.textContent = formatTime(Number(els.seekSlider.value));
  });
  els.seekSlider.addEventListener('change', () => {
    state.isSeeking = false;
    seekVideoTo(Number(els.seekSlider.value));
  });
  els.speedBtn.addEventListener('click', () => {
    state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
    const rate = SPEEDS[state.speedIdx];
    els.speedBtn.textContent = `${rate}x`;
    if (state.player && typeof state.player.setPlaybackRate === 'function') {
      state.player.setPlaybackRate(rate);
    }
  });
  els.muteBtn.addEventListener('click', () => {
    if (!state.player) return;
    if (state.player.isMuted()) {
      state.player.unMute();
    } else {
      state.player.mute();
    }
    updatePlaybackUI();
  });
  els.loopABtn?.addEventListener('click', () => {
    state.loop.a = Math.floor(getCurrentVideoTime());
    if (state.loop.b !== null && state.loop.b <= state.loop.a + 1) state.loop.b = null;
    syncLoopButtonsUI();
    showToast(`Loop start A set at ${formatTime(state.loop.a)}`);
  });
  els.loopBBtn?.addEventListener('click', () => {
    const t = Math.floor(getCurrentVideoTime());
    if (state.loop.a === null) state.loop.a = Math.max(0, t - 20);
    if (t <= state.loop.a + 1) {
      showToast('Move further past A before setting B');
      return;
    }
    state.loop.b = t;
    state.loop.active = true;
    syncLoopButtonsUI();
    showToast(`🔁 Looping ${formatTime(state.loop.a)} → ${formatTime(state.loop.b)}`);
  });
  els.loopToggleBtn?.addEventListener('click', () => {
    if (state.loop.active) {
      state.loop = { a: null, b: null, active: false };
      syncLoopButtonsUI();
      showToast('A–B Loop cleared');
    } else if (state.loop.a !== null && state.loop.b !== null) {
      state.loop.active = true;
      syncLoopButtonsUI();
      showToast(`🔁 Looping ${formatTime(state.loop.a)} → ${formatTime(state.loop.b)}`);
    } else {
      showToast('Click A then B during playback to loop a derivation');
    }
  });
  els.clipBookmarkBtn?.addEventListener('click', () => {
    const t = getCurrentVideoTime();
    const stamp = formatTime(t);
    state.questions.unshift({
      id: uid(),
      text: `🔖 Bookmarked key moment at ${stamp}`,
      time: t,
      resolved: false,
      createdAt: Date.now(),
    });
    renderQuestions();
    saveLectureData();
    showToast(`Bookmarked moment ⏱ ${stamp} in Notes`);
  });
  els.askAiVideoBtn.addEventListener('click', () => {
    els.questionsDrawer.classList.add('hidden');
    els.studyPlanDrawer.classList.add('hidden');
    els.chatDrawer.classList.remove('hidden');
    revealLectureBars(3000);
    updateChatContextUI();
    renderChatMessages();
    els.chatInput.focus();
  });
  els.modePillBtn.addEventListener('click', () => {
    if (state.tool === 'cursor') {
      setTool(state.lastWriteTool || 'pen');
    } else {
      setTool('cursor');
    }
  });

  // Questions Drawer
  els.questionsToggleBtn.addEventListener('click', () => {
    const willOpen = els.questionsDrawer.classList.contains('hidden');
    if (document.body.classList.contains('plan-open')) setActiveSection('canvas');
    els.chatDrawer.classList.add('hidden');
    els.questionsDrawer.classList.toggle('hidden', !willOpen);
    if (!willOpen) scheduleBarsHide(1600);
    else revealLectureBars(3000);
  });
  els.closeDrawerBtn.addEventListener('click', () => {
    els.questionsDrawer.classList.add('hidden');
    scheduleBarsHide(1600);
  });
  els.questionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addQuestionFromInput(false);
  });
  els.pinQuestionCanvasBtn.addEventListener('click', () => addQuestionFromInput(true));
  document.querySelectorAll('.filter-chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.questionFilter = chip.dataset.filter;
      document.querySelectorAll('.filter-chip[data-filter]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderQuestions();
    });
  });

  // AI Lecture Chatbot Drawer
  els.chatToggleBtn.addEventListener('click', () => {
    const willOpen = els.chatDrawer.classList.contains('hidden');
    if (document.body.classList.contains('plan-open')) setActiveSection('canvas');
    els.questionsDrawer.classList.add('hidden');
    els.chatDrawer.classList.toggle('hidden', !willOpen);
    if (!willOpen) scheduleBarsHide(1600);
    else revealLectureBars(3000);
    updateChatContextUI();
    renderChatMessages();
  });
  els.closeChatBtn.addEventListener('click', () => {
    els.chatDrawer.classList.add('hidden');
    scheduleBarsHide(1600);
  });

  // Dedicated JEE Study Plan Section
  els.studyPlanToggleBtn.addEventListener('click', () => {
    const isPlanOpen = document.body.classList.contains('plan-open');
    setActiveSection(isPlanOpen ? 'canvas' : 'plan');
  });
  els.closeStudyPlanBtn.addEventListener('click', () => {
    setActiveSection('canvas');
  });
  els.chatSettingsToggleBtn.addEventListener('click', () => {
    els.chatSettingsPanel.classList.toggle('hidden');
  });
  els.chatProviderSelect.addEventListener('change', () => {
    state.chatSettings.provider = els.chatProviderSelect.value;
    syncChatSettingsForm();
  });
  els.saveChatSettingsBtn.addEventListener('click', saveChatSettingsFromForm);
  els.chatClearBtn.addEventListener('click', () => {
    state.chatMessages = [];
    renderChatMessages();
    saveLectureData();
  });
  els.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChatMessage();
  });
  els.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  });
  document.querySelectorAll('.quick-ask').forEach((btn) => {
    btn.addEventListener('click', () => sendChatMessage(btn.dataset.prompt));
  });

  // Exports & Imports
  els.exportPdfBtn?.addEventListener('click', () => {
    closeAllPopovers();
    exportAllPagesPdf();
  });
  els.exportPngBtn.addEventListener('click', () => {
    closeAllPopovers();
    exportCurrentPagePng();
  });
  els.exportMdBtn.addEventListener('click', () => {
    closeAllPopovers();
    exportQuestionsMarkdown();
  });
  els.exportJsonBtn.addEventListener('click', () => {
    closeAllPopovers();
    exportLectureJson();
  });
  els.importJsonInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.videoId) {
        await openVideo(data.videoId, { title: data.videoTitle || '' });
      }
      if (Array.isArray(data.pages) && data.pages.length) state.pages = data.pages;
      if (Array.isArray(data.questions)) state.questions = data.questions;
      state.currentPageIdx = 0;
      renderAll();
      saveLectureData();
    } catch {
      alert('Invalid backup JSON file.');
    } finally {
      e.target.value = '';
      closeAllPopovers();
    }
  });

  // Formula Sheet & Command Palette Modals
  els.formulasBtn?.addEventListener('click', () => {
    closeAllPopovers();
    els.formulasModal?.classList.remove('hidden');
    renderFormulasModal();
  });
  els.closeFormulasBtn?.addEventListener('click', () => els.formulasModal?.classList.add('hidden'));
  els.formulasModal?.addEventListener('click', (e) => {
    if (e.target === els.formulasModal) els.formulasModal.classList.add('hidden');
  });
  els.formulaSubjectTabs?.querySelectorAll('.seg-btn[data-fsubj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFormulaSubj = btn.dataset.fsubj;
      els.formulaSubjectTabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderFormulasModal();
    });
  });
  els.formulaSearchInput?.addEventListener('input', renderFormulasModal);

  els.cmdPaletteBtn?.addEventListener('click', openCmdPalette);
  els.cmdPaletteModal?.addEventListener('click', (e) => {
    if (e.target === els.cmdPaletteModal) els.cmdPaletteModal.classList.add('hidden');
  });
  els.cmdSearchInput?.addEventListener('input', () => {
    cmdSelectedIdx = 0;
    renderCmdPalette();
  });
  els.cmdSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdItems.length) {
        cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdItems.length;
        renderCmdPalette();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdItems.length) {
        cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdItems.length) % cmdItems.length;
        renderCmdPalette();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = cmdItems[cmdSelectedIdx];
      if (chosen) {
        els.cmdPaletteModal.classList.add('hidden');
        chosen.run();
      }
    }
  });

  // Help Modal
  els.helpBtn.addEventListener('click', () => els.helpModal.classList.remove('hidden'));
  els.closeHelpBtn.addEventListener('click', () => els.helpModal.classList.add('hidden'));
  els.helpModal.addEventListener('click', (e) => {
    if (e.target === els.helpModal) els.helpModal.classList.add('hidden');
  });

  // Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (els.cmdPaletteModal && !els.cmdPaletteModal.classList.contains('hidden')) {
        els.cmdPaletteModal.classList.add('hidden');
      } else {
        openCmdPalette();
      }
      return;
    }

    const tag = document.activeElement?.tagName;
    const isTyping =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      document.activeElement?.isContentEditable;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isTyping) {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !isTyping) {
      e.preventDefault();
      redo();
      return;
    }

    if (e.key === 'Escape') {
      closeAllPopovers();
      els.helpModal.classList.add('hidden');
      els.formulasModal?.classList.add('hidden');
      els.cmdPaletteModal?.classList.add('hidden');
      els.onboardingModal?.classList.add('hidden');
      els.proModal?.classList.add('hidden');
      hideScheduleVisual();
      return;
    }

    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

    switch (e.key.toLowerCase()) {
      case ' ':
        e.preventDefault();
        togglePlayPause();
        break;
      case 'j':
        seekVideoTo(getCurrentVideoTime() - 10);
        break;
      case 'l':
        seekVideoTo(getCurrentVideoTime() + 10);
        break;
      case 'm':
        els.muteBtn.click();
        break;
      case 'v':
        setTool('cursor');
        break;
      case 'p':
        setTool('pen');
        break;
      case 'k':
        setTool('laser');
        break;
      case 'd':
        setStylusDirect(!state.stylusDirect);
        break;
      case 'h':
        setTool('highlighter');
        break;
      case 'a':
        setTool('line');
        break;
      case 'r':
        setTool('rect');
        break;
      case 't':
        setTool('text');
        break;
      case 'e':
        setTool('eraser');
        break;
      case 'i':
        els.toggleInkBtn.click();
        break;
      case 'f':
        setAutoHideEnabled(!state.autoHideBars);
        break;
      case 'q':
        els.chatDrawer.classList.add('hidden');
        els.studyPlanDrawer.classList.add('hidden');
        els.questionsDrawer.classList.toggle('hidden');
        if (els.questionsDrawer.classList.contains('hidden')) scheduleBarsHide(1600);
        else revealLectureBars(3000);
        break;
      case 'c':
        els.questionsDrawer.classList.add('hidden');
        els.studyPlanDrawer.classList.add('hidden');
        els.chatDrawer.classList.toggle('hidden');
        if (els.chatDrawer.classList.contains('hidden')) scheduleBarsHide(1600);
        else revealLectureBars(3000);
        updateChatContextUI();
        renderChatMessages();
        break;
      case 's':
        setActiveSection(document.body.classList.contains('plan-open') ? 'canvas' : 'plan');
        break;
      case '?':
        els.helpModal.classList.toggle('hidden');
        if (els.helpModal.classList.contains('hidden')) scheduleBarsHide(1600);
        else revealLectureBars(3000);
        break;
    }
  });
}

// ---------------- Init ----------------

function init() {
  loadPrefs();
  loadChatSettings();
  applyLayout();
  applyPaper();
  applyNoteFont();
  bindEvents();
  initFocusAutoHide();
  initSplitResizer();
  initFloatingWindowControls();
  initStageTimerWidget();
  renderRecentMenu();
  loadLectureData(null);
  setTool('pen');
  syncPenStyleUI();
  syncStylusDirectUI();
  syncHoldSnapUI();
  syncHomeLandingChrome();
  initStudyPlan({
    openVideoUrl: (rawUrl, title) => {
      const parsed = parseYouTubeInput(rawUrl);
      if (!parsed) {
        showToast('Invalid YouTube URL for this chapter');
        return;
      }
      setActiveSection('canvas');
      openVideo(parsed.videoId, { title, startSeconds: parsed.startSeconds });
    },
    openLocalMaterial: (url, title) => {
      setActiveSection('canvas');
      openLocalMaterial(url, title);
    },
    pinNoteToCanvas: (text) => {
      if (document.body.classList.contains('is-home-landing')) {
        els.emptyPrompt.classList.add('hidden');
      }
      const rect = els.stage.getBoundingClientRect();
      const x = state.layout === 'split-left' ? Math.max(48, rect.width * 0.56) : 48;
      createTextBoxAt(x, 64 + Math.random() * 80, text, state.videoId ? getCurrentVideoTime() : null);
      setActiveSection('canvas');
    },
    showToast,
    onChange: () => {
      renderHomeSchedule();
      renderScheduleMenu();
    },
    onTimerTick: (snap) => {
      renderStageTimerWidget(snap);
    },
    onBlockEvent: (ev) => {
      notifyCoachStudyEvent(ev);
    },
    onOpenOnboarding: () => {
      openOnboardingModal();
    },
  });
  renderHomeSchedule();
  renderScheduleMenu();
  syncProBadgeUI();
  bindPublicModals();
  if (needsOnboarding()) {
    openOnboardingModal();
  }
  setInterval(() => {
    renderHomeSchedule();
    renderScheduleMenu();
  }, 60000);

  // Sync active color & size button from loaded prefs
  document.querySelectorAll('.color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.color === state.color);
  });
  document.querySelectorAll('.size-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.size) === state.size);
  });

  const ro = new ResizeObserver(() => resizeCanvas());
  ro.observe(els.stage);
  resizeCanvas();

  initScheduleVisualizer({
    canvas: els.scheduleVisualCanvas,
    getData: () => ({
      overview: getTodayScheduleOverview(),
      stats: getPracticeStats(),
    }),
    onSceneChange: (scene) => {
      if (els.visualSceneBadge && scene) {
        els.visualSceneBadge.textContent = `${scene.tag || '🎨 2D'} • ${scene.name}`;
      }
    },
  });

  els.visualNextBtn?.addEventListener('click', () => {
    openNextVisualScene();
  });
  els.visualPauseBtn?.addEventListener('click', () => {
    toggleVoicePause();
  });
  els.visualCloseBtn?.addEventListener('click', () => {
    hideScheduleVisual();
  });
  els.scheduleVisualOverlay?.addEventListener('click', (e) => {
    if (e.target === els.scheduleVisualOverlay) hideScheduleVisual();
  });

  initVoiceCoach({
    getOverview: () => getTodayScheduleOverview(),
    getPracticeStats: () => getPracticeStats(),
    getTrackTips: () => getTrackTips(),
    getStudentName: () => getUserProfile().studentName,
    isTimerRunning: () => Boolean(getTimerSnapshot()?.running),
    isLectureOngoing: () => Boolean(state.lectureOngoing),
    showToast,
    onVisualTrigger: (label) => {
      if (els.onboardingModal && !els.onboardingModal.classList.contains('hidden')) return;
      showFreshScheduleVisual(label);
    },
    onVoicesReady: (voices) => {
      populateCaptionVoiceSelect(voices);
      const pill = document.getElementById('homeSwitchVoicePill');
      if (pill) pill.textContent = `🎙️ Voice: ${getActiveVoiceName()}`;
    },
    onStateChange: (vs) => {
      syncVoiceButtonUI(vs);
      const pill = document.getElementById('homeSwitchVoicePill');
      if (pill) pill.textContent = `🎙️ Voice: ${getActiveVoiceName()}`;
      if (els.voiceCaptionSelect && vs?.voiceURI && els.voiceCaptionSelect.value !== vs.voiceURI) {
        els.voiceCaptionSelect.value = vs.voiceURI;
      }
    },
    onCaptionChange: ({ text, active, isWarning, spokenChunk }) => {
      const speakingNow = Boolean(active && !getVoiceCoachState().paused);
      els.voiceCoachBtn?.classList.toggle('is-speaking', speakingNow);
      setVisualSpeechState({ active: speakingNow, text: spokenChunk || text || '' });
      const visualOpen = Boolean(els.scheduleVisualOverlay && !els.scheduleVisualOverlay.classList.contains('hidden'));
      if (els.visualSpeechSubtitle) {
        if (text) {
          els.visualSpeechSubtitle.textContent = `${isWarning ? '⚠️' : '🗣️'} ${text}`;
        } else if (!visualOpen) {
          els.visualSpeechSubtitle.textContent = 'Ready to explain your schedule on the board.';
        }
      }
      if (els.voiceCaptionBar && els.voiceCaptionText) {
        els.voiceCaptionBar.classList.toggle('hidden', !text || visualOpen);
        els.voiceCaptionBar.classList.toggle('is-warning', Boolean(isWarning));
        els.voiceCaptionText.textContent = text ? `${isWarning ? '⚠️' : '🗣️'} ${text}` : '';
      }
    },
  });
  populateCaptionVoiceSelect(listEnglishVoices());
  syncVoiceButtonUI(getVoiceCoachState());
}

function showFreshScheduleVisual(headingText = "Today's 2D Schedule Visual") {
  if (!els.scheduleVisualOverlay) return null;
  if (els.visualSceneHeading) els.visualSceneHeading.textContent = headingText;
  els.scheduleVisualOverlay.classList.remove('hidden');
  els.voiceCaptionBar?.classList.add('hidden');
  const scene = openFreshVisualScene();
  if (els.visualSceneBadge && scene) {
    els.visualSceneBadge.textContent = `${scene.tag || '🎨 2D'} • ${scene.name}`;
  }
  return scene;
}

function hideScheduleVisual() {
  if (!els.scheduleVisualOverlay) return;
  els.scheduleVisualOverlay.classList.add('hidden');
  if (isVisualSceneOpen()) closeVisualScene();
}

function populateCaptionVoiceSelect(voices = listEnglishVoices()) {
  if (!els.voiceCaptionSelect) return;
  const vs = getVoiceCoachState();
  els.voiceCaptionSelect.innerHTML = '';
  if (!voices.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'Default Voice';
    els.voiceCaptionSelect.appendChild(opt);
    return;
  }
  voices.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    const shortName = v.name
      .replace(/^Microsoft\s+/i, '')
      .replace(/\s+Online.*$/i, '')
      .replace(/\s*-\s*English.*$/i, '')
      .trim();
    opt.textContent = `${shortName} (${v.lang})`;
    if (vs.voiceURI ? opt.value === vs.voiceURI : v === voices[0]) {
      opt.selected = true;
    }
    els.voiceCaptionSelect.appendChild(opt);
  });
}

function syncVoiceButtonUI(vs = getVoiceCoachState()) {
  const btn = els.voiceCoachBtn;
  const paused = Boolean(vs?.paused);
  if (els.visualPauseBtn) {
    els.visualPauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
  }
  if (!btn) return;
  btn.classList.toggle('is-paused', paused);
  btn.classList.toggle('is-speaking', Boolean(!paused && vs?.speaking));
  btn.querySelector('.ico-voice-on')?.classList.toggle('hidden', paused);
  btn.querySelector('.ico-voice-off')?.classList.toggle('hidden', !paused);
  const lbl = btn.querySelector('.voice-lbl');
  if (lbl) lbl.textContent = paused ? 'Paused' : 'Voice';
}

function syncProBadgeUI() {
  const unlocked = isProUnlocked();
  const profile = getUserProfile();
  if (els.proPlanBtn) {
    els.proPlanBtn.classList.toggle('is-unlocked', unlocked);
    els.proPlanBtn.textContent = unlocked ? 'PRO ★' : 'PRO';
    els.proPlanBtn.title = unlocked
      ? `LectureCanvas Pro active (${profile.licenseKey || 'Unlocked'})`
      : 'View Pro Features & Activate License Key';
  }
  if (els.proStatusBanner) {
    els.proStatusBanner.classList.toggle('is-unlocked', unlocked);
    els.proStatusBanner.textContent = unlocked
      ? `Pro Edition Active (${profile.licenseKey || 'LC-PRO'}) — All tracks, exports, and priority coach tools unlocked.`
      : 'Free Community Edition — Core lecture player, stylus canvas, study plans & AI coach included.';
  }
}

function openOnboardingModal() {
  if (!els.onboardingModal) return;
  const profile = getUserProfile();
  if (els.obNameInput) els.obNameInput.value = profile.studentName || '';
  if (els.obTrackSelect) els.obTrackSelect.value = profile.trackId || 'jee';
  if (els.obModeSelect) els.obModeSelect.value = profile.dayMode || 'weekday';
  if (els.obBreakStart) els.obBreakStart.value = profile.longBreakStart || '20:00';
  if (els.obBreakEnd) els.obBreakEnd.value = profile.longBreakEnd || '21:00';
  els.onboardingModal.classList.remove('hidden');
  setTimeout(() => els.obNameInput?.focus(), 60);
}

function closeOnboardingModal(markSkipped = false) {
  if (markSkipped && needsOnboarding()) {
    const profile = getUserProfile();
    saveUserOnboarding({
      studentName: profile.studentName || 'Student',
      trackId: profile.trackId || 'jee',
      dayMode: profile.dayMode || 'weekday',
      longBreakStart: profile.longBreakStart || '20:00',
      longBreakEnd: profile.longBreakEnd || '21:00',
    });
  }
  els.onboardingModal?.classList.add('hidden');
}

function openProModal() {
  if (!els.proModal) return;
  syncProBadgeUI();
  const profile = getUserProfile();
  if (els.proKeyInput && profile.licenseKey) {
    els.proKeyInput.value = profile.licenseKey;
  }
  els.proModal.classList.remove('hidden');
}

function bindPublicModals() {
  els.closeOnboardingBtn?.addEventListener('click', () => closeOnboardingModal(true));
  els.skipOnboardingBtn?.addEventListener('click', () => closeOnboardingModal(true));
  els.onboardingModal?.addEventListener('click', (e) => {
    if (e.target === els.onboardingModal) closeOnboardingModal(true);
  });

  els.onboardingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const saved = saveUserOnboarding({
      studentName: els.obNameInput?.value.trim() || 'Student',
      trackId: els.obTrackSelect?.value || 'jee',
      dayMode: els.obModeSelect?.value || 'weekday',
      longBreakStart: els.obBreakStart?.value || '20:00',
      longBreakEnd: els.obBreakEnd?.value || '21:00',
    });
    closeOnboardingModal(false);
    renderHomeSchedule();
    renderScheduleMenu();
    syncProBadgeUI();
    showToast(`Workspace personalized for ${saved?.studentName || 'you'}!`);
  });

  els.proPlanBtn?.addEventListener('click', () => openProModal());
  els.closeProBtn?.addEventListener('click', () => els.proModal?.classList.add('hidden'));
  els.proModal?.addEventListener('click', (e) => {
    if (e.target === els.proModal) els.proModal.classList.add('hidden');
  });

  els.proLicenseForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = activateProLicense(els.proKeyInput?.value || '');
    if (!res.ok) {
      showToast(res.error || 'Enter a valid LC-PRO license key (e.g. LC-PRO-2026-DEMO).');
      return;
    }
    syncProBadgeUI();
    showToast(`Pro unlocked! Key: ${res.key}`);
  });
}

init();
