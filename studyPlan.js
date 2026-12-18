const STUDY_PLAN_KEY = 'lecturecanvas_public:v1:studyPlan';

export const TRACK_PRESETS = {
  jee: {
    id: 'jee',
    label: 'JEE Recovery & Prep',
    badge: 'Physics • Chem • Maths',
    defaultTarget: 'JEE 2028',
    weeklyGoal: 75,
    tips: [
      'Vectors follow you into Class 12 every single day — electric flux, magnetism, and torque all run on dot and cross products.',
      'Mole Concept and molarity return directly in Class 12 Solutions and Electrochemistry, so lock stoichiometry in cleanly.',
      'Wavy curve, modulus, and log domain rules drive half of Class 12 Calculus — nail intervals now.',
      'In Gravitation, focus on field, potential, and energy conservation — Electrostatics reuses the exact same math.',
    ],
    blocks: [
      { id: 'phy', subjectTag: 'Physics', title: 'Physics (Hardest First)', minutes: 90, desc: '5m settle + 70m backlog/concepts + 15m Blank-Sheet Recall', videoUrl: 'https://www.youtube.com/watch?v=Y4NAF7O1FfQ', videoLabel: 'Vectors 1-Shot' },
      { id: 'chem', subjectTag: 'Chemistry', title: 'Chemistry (Rotate Mode)', minutes: 75, desc: 'After 10m phone-free walk: 60m theory/numericals + 15m recall', videoUrl: 'https://www.youtube.com/watch?v=gIUnbGHuAHQ', videoLabel: 'Mole Concept' },
      { id: 'math', subjectTag: 'Maths', title: 'Mathematics (Active PYQs)', minutes: 90, desc: '75m problem sprint + 15m Blank-Sheet proof & mistake tag', videoUrl: 'https://www.youtube.com/watch?v=OkvzQWkH1-o', videoLabel: 'Basic Maths' },
      { id: 'rev', subjectTag: 'Revision', title: 'Spaced Revision (Light Pre-Sleep)', minutes: 45, desc: 'Light 1d/7d/15d recall + prep 15m morning-after flashcards', videoUrl: 'https://www.youtube.com/watch?v=t2SBKwbbU70', videoLabel: 'Straight Lines' },
    ],
    chapters: {
      Physics: [
        'Basic mathematics and vectors',
        'Units and dimensions',
        'Motion in a straight line',
        'Motion in a plane',
        'Laws of motion',
        'Work, energy and power',
        'Centre of mass',
        'Rotational motion',
        'Gravitation',
        'Properties of matter',
        'Thermodynamics',
        'Oscillations and waves',
      ],
      Chemistry: [
        'Some basic concepts (Mole concept)',
        'Atomic structure',
        'Periodicity',
        'Chemical bonding',
        'Chemical thermodynamics',
        'Chemical equilibrium',
        'Redox reactions',
        'Organic chemistry: basic principles',
        'Hydrocarbons',
      ],
      Mathematics: [
        'Basic mathematics',
        'Sets',
        'Relations and functions',
        'Trigonometric functions',
        'Quadratic equations',
        'Complex numbers',
        'Permutations and combinations',
        'Binomial theorem',
        'Sequences and series',
        'Straight lines',
        'Conic sections',
        'Limits and derivatives',
      ],
    },
    weeks: [
      { week: 1, s1: 'Basic maths & vectors', s2: 'Mole concept', s3: 'Wavy curve & logs' },
      { week: 2, s1: 'Units & dimensions', s2: 'Stoichiometry & mixing', s3: 'Sets & relations' },
      { week: 3, s1: 'Kinematics 1D', s2: 'Atomic structure', s3: 'Functions' },
      { week: 4, s1: 'Kinematics 2D', s2: 'Periodicity', s3: 'Trigonometry' },
      { week: 5, s1: 'Laws of motion', s2: 'Chemical bonding', s3: 'Quadratic equations' },
      { week: 6, s1: 'Work, energy & power', s2: 'Thermodynamics', s3: 'Complex numbers' },
    ],
    teachers: [
      { subject: 'Physics', teacher: 'ABJ Sir / Concept First', searchQuery: 'Physics JEE Class 11 Vectors' },
      { subject: 'Chemistry', teacher: 'ALK Sir / NCERT + PYQs', searchQuery: 'Chemistry Mole Concept JEE' },
      { subject: 'Mathematics', teacher: 'Mohit Tyagi / Problem Drill', searchQuery: 'Basic Maths JEE Straight Lines' },
    ],
    chapterUrls: {
      'Physics:0': 'https://www.youtube.com/watch?v=Y4NAF7O1FfQ',
      'Physics:1': 'https://www.youtube.com/watch?v=EziB4cDh1KE',
      'Physics:2': 'https://www.youtube.com/watch?v=v-kDOGM3214',
      'Physics:3': 'https://www.youtube.com/watch?v=U-tlb7_vnhM',
      'Physics:4': 'https://www.youtube.com/watch?v=qww4gra4ewQ',
      'Physics:5': 'https://www.youtube.com/watch?v=8GCv5SAOWp0',
      'Physics:8': 'https://www.youtube.com/watch?v=rAj2huLVaEk',
      'Chemistry:0': 'https://www.youtube.com/watch?v=gIUnbGHuAHQ',
      'Chemistry:3': 'https://www.youtube.com/watch?v=gEOUQ0YOArU',
      'Mathematics:0': 'https://www.youtube.com/watch?v=OkvzQWkH1-o',
      'Mathematics:6': 'https://www.youtube.com/watch?v=jlAK2bmqgqw',
      'Mathematics:9': 'https://www.youtube.com/watch?v=t2SBKwbbU70',
    },
  },
  neet: {
    id: 'neet',
    label: 'NEET Medical Prep',
    badge: 'Biology • Physics • Chem',
    defaultTarget: 'NEET UG',
    weeklyGoal: 120,
    tips: [
      'Ninety percent of NEET Biology comes straight from NCERT lines, diagrams, and summary tables — read every caption carefully.',
      'In NEET Physics, speed + formula accuracy win; drill 35 timed numericals immediately after finishing concepts.',
      'Use Blank-Sheet Recall on Organic reactions and Plant/Human Physiology cycles before bedtime.',
    ],
    blocks: [
      { id: 'phy', subjectTag: 'Physics', title: 'Physics (Formula + Numericals)', minutes: 90, desc: 'Tackle toughest numerical block fresh + 15m Blank-Sheet formulas', videoUrl: 'https://www.youtube.com/watch?v=Y4NAF7O1FfQ', videoLabel: 'Vectors & Basics' },
      { id: 'chem', subjectTag: 'Chemistry', title: 'Chemistry (NCERT + Reactions)', minutes: 75, desc: 'After 10m walk+water: Organic/Physical drill + 15m recall', videoUrl: 'https://www.youtube.com/watch?v=gIUnbGHuAHQ', videoLabel: 'Mole & Stoichiometry' },
      { id: 'bio', subjectTag: 'Biology', title: 'Biology (Line-by-Line NCERT)', minutes: 90, desc: 'Active diagram sketching + 45 NCERT-based MCQs', videoUrl: '', videoLabel: 'Biology Lecture' },
      { id: 'rev', subjectTag: 'Revision', title: 'Night Recall (Diagrams & Mistakes)', minutes: 45, desc: 'Light diagram recall + mistake cards for 15m morning review', videoUrl: '', videoLabel: 'Quick Recall' },
    ],
    chapters: {
      Biology: ['The Living World', 'Biological Classification', 'Plant Kingdom', 'Animal Kingdom', 'Cell: The Unit of Life', 'Biomolecules', 'Cell Cycle & Division', 'Breathing & Exchange', 'Body Fluids & Circulation', 'Neural Control'],
      Physics: ['Basic Maths & Vectors', 'Units & Dimensions', 'Kinematics', 'Laws of Motion', 'Work Energy Power', 'Gravitation', 'Thermodynamics', 'Oscillations'],
      Chemistry: ['Mole Concept', 'Atomic Structure', 'Periodicity', 'Chemical Bonding', 'Equilibrium', 'Redox Reactions', 'GOC & Hydrocarbons'],
    },
    weeks: [
      { week: 1, s1: 'Living World & Cell', s2: 'Basic Maths & Vectors', s3: 'Mole Concept' },
      { week: 2, s1: 'Classification & Biomolecules', s2: 'Units & Kinematics', s3: 'Atomic Structure' },
      { week: 3, s1: 'Plant & Animal Kingdom', s2: 'Laws of Motion', s3: 'Periodicity' },
      { week: 4, s1: 'Cell Division & Morphology', s2: 'Work Energy Power', s3: 'Chemical Bonding' },
      { week: 5, s1: 'Human Physiology Core', s2: 'Rotational & Gravitation', s3: 'Thermodynamics' },
      { week: 6, s1: 'Full NCERT MCQ Mock', s2: 'Electrostatics Bridge', s3: 'GOC Foundations' },
    ],
    teachers: [
      { subject: 'Biology', teacher: 'NCERT Line-by-Line + Diagram Recall', searchQuery: 'NEET Biology NCERT Class 11' },
      { subject: 'Physics', teacher: 'Concept + 45s MCQ Speed Drill', searchQuery: 'NEET Physics One Shot Vectors' },
      { subject: 'Chemistry', teacher: 'NCERT Reactions + Physical Formula Sheet', searchQuery: 'NEET Chemistry Mole Concept' },
    ],
    chapterUrls: {
      'Physics:0': 'https://www.youtube.com/watch?v=Y4NAF7O1FfQ',
      'Chemistry:0': 'https://www.youtube.com/watch?v=gIUnbGHuAHQ',
    },
  },
  coding: {
    id: 'coding',
    label: 'Coding, DSA & University',
    badge: 'Systems • DSA • Build',
    defaultTarget: 'Tech Mastery',
    weeklyGoal: 25,
    tips: [
      'Watch a lecture only until you grasp the idea, then immediately pause and implement from scratch without peeking at code.',
      'Revisit solved DSA patterns after 1 day, 7 days, and 15 days — re-coding a pattern cold is what builds interview speed.',
      'Keep water at your desk and step away for 10 screen-free minutes whenever debugging hits a wall.',
    ],
    blocks: [
      { id: 'core', subjectTag: 'Core CS', title: 'Deep Concept / Lecture Block', minutes: 90, desc: 'Watch lecture + sketch architecture/memory diagrams on canvas', videoUrl: '', videoLabel: 'Core CS Lecture' },
      { id: 'dsa', subjectTag: 'DSA', title: 'Active Problem Solving (Hands-On)', minutes: 90, desc: 'After 10m walk+water: solve 3 problems without solutions first', videoUrl: '', videoLabel: 'DSA Practice' },
      { id: 'build', subjectTag: 'Build', title: 'Project / Code Implementation', minutes: 60, desc: 'Ship a real feature or write clean unit tests on local codebase', videoUrl: '', videoLabel: 'Project Build' },
      { id: 'rev', subjectTag: 'Revision', title: 'Bug Log & Next-Day Prep', minutes: 30, desc: 'Write tricky edge cases to re-solve cold tomorrow morning', videoUrl: '', videoLabel: 'Pattern Recall' },
    ],
    chapters: {
      DSA: ['Time & Space Complexity', 'Arrays & Two Pointers', 'Sliding Window', 'Stacks & Queues', 'Linked Lists', 'Binary Search', 'Trees & Traversals', 'Graphs & BFS/DFS', 'Dynamic Programming'],
      Systems: ['Memory & Pointers', 'OS Processes & Threads', 'Networking TCP/HTTP', 'SQL & Indexing', 'System Design Basics'],
      Projects: ['Auth & Database', 'REST APIs & Caching', 'Frontend Canvas/UI', 'Testing & Deployment'],
    },
    weeks: [
      { week: 1, s1: 'Arrays & Two Pointers', s2: 'HTTP & REST Basics', s3: 'Core Starter Repo' },
      { week: 2, s1: 'Sliding Window & Stack', s2: 'SQL & Schema Design', s3: 'Auth Flow' },
      { week: 3, s1: 'Linked Lists & Binary Search', s2: 'Async & Concurrency', s3: 'Dashboard UI' },
      { week: 4, s1: 'Recursion & Trees', s2: 'Caching & Queues', s3: 'API Integrations' },
      { week: 5, s1: 'Graphs BFS/DFS', s2: 'System Design Patterns', s3: 'Tests & Polishing' },
      { week: 6, s1: 'Dynamic Programming', s2: 'Mock Interviews', s3: 'Public Launch' },
    ],
    teachers: [
      { subject: 'DSA', teacher: 'Pattern-First Problem Solving', searchQuery: 'DSA Arrays Two Pointers' },
      { subject: 'Systems', teacher: 'First Principles Architecture', searchQuery: 'System Design Fundamentals' },
      { subject: 'Web / Build', teacher: 'Build-in-Public Sprints', searchQuery: 'Full Stack Project Tutorial' },
    ],
    chapterUrls: {},
  },
  boards: {
    id: 'boards',
    label: 'High School & Board Exams',
    badge: 'Core 1 • Core 2 • NCERT',
    defaultTarget: '95%+ Boards',
    weeklyGoal: 60,
    tips: [
      'Write full step-by-step derivations neatly on the canvas — board grading rewards clean intermediate steps and units.',
      'Finish textbook in-text solved examples before hunting extra reference guides.',
      'Keep late-evening review light so overnight sleep consolidates definitions and formulas.',
    ],
    blocks: [
      { id: 'phy', subjectTag: 'Core 1', title: 'Core Subject 1 (Hardest First)', minutes: 75, desc: 'Concept + full written derivations + 15m Blank-Sheet check', videoUrl: '', videoLabel: 'Core 1 Lesson' },
      { id: 'chem', subjectTag: 'Core 2', title: 'Core Subject 2 (Theory + Recall)', minutes: 75, desc: 'After 10m walk+water: textbook examples + short notes', videoUrl: '', videoLabel: 'Core 2 Lesson' },
      { id: 'math', subjectTag: 'Maths', title: 'Problem Solving & Writing Drill', minutes: 75, desc: 'Timed mixed exercises + neat step presentation check', videoUrl: '', videoLabel: 'Problem Drill' },
      { id: 'rev', subjectTag: 'Revision', title: 'Pre-Sleep Flashcards', minutes: 45, desc: 'Light summary of key definitions & formulas for morning recall', videoUrl: '', videoLabel: 'Quick Recall' },
    ],
    chapters: {
      'Core 1': ['Foundations', 'Unit 1 Concepts', 'Unit 2 Applications', 'Derivations & Proofs', 'Sample Papers'],
      'Core 2': ['Core Theory', 'Diagrams & Tables', 'Numericals & Case Studies', 'Past Year Questions'],
      Maths: ['Algebra Basics', 'Functions & Graphs', 'Geometry & Lines', 'Calculus Intro', 'Mixed Board Sets'],
    },
    weeks: [
      { week: 1, s1: 'Unit 1 Textbook', s2: 'Core Concepts', s3: 'Algebra Drill' },
      { week: 2, s1: 'Unit 1 PYQs', s2: 'Diagrams & Short Notes', s3: 'Geometry & Lines' },
      { week: 3, s1: 'Unit 2 Concepts', s2: 'Case Studies', s3: 'Trigonometry' },
      { week: 4, s1: 'Derivations Sprint', s2: 'Unit 2 PYQs', s3: 'Functions' },
      { week: 5, s1: 'Timed Section Test', s2: 'Error Log Clear', s3: 'Calculus Basics' },
      { week: 6, s1: 'Full Sample Paper 1', s2: 'Full Sample Paper 2', s3: 'Weak Area Polish' },
    ],
    teachers: [
      { subject: 'Core 1', teacher: 'Concept + Board Writing Format', searchQuery: 'Class 11 NCERT Full Chapter' },
      { subject: 'Core 2', teacher: 'NCERT Line & Sample Paper Focus', searchQuery: 'Class 11 NCERT Chemistry' },
      { subject: 'Maths', teacher: 'Stepwise Solutions Practice', searchQuery: 'Class 11 Maths NCERT Solutions' },
    ],
    chapterUrls: {},
  },
};

export const JEE_CHAPTERS = TRACK_PRESETS.jee.chapters;

const CHAPTER_STEPS = [
  { id: 'theory', label: 'Theory' },
  { id: 'notes', label: 'Notes' },
  { id: 'basic', label: 'Examples' },
  { id: 'practice', label: 'Practice' },
  { id: 'revise', label: 'Recall 1d/7d/15d' },
];

const WEEKEND_ITEMS = [
  'Attend all classes or coaching sessions live',
  'Revise today’s notes & re-solve key examples',
  'Complete pending practice assignments cleanly',
  'List specific doubts to ask teachers',
  'Keep backlog light — avoid cramming 4+ long lectures',
];

const WEEKLY_CHECKLIST_ITEMS = [
  'Stay synced with current classes / lectures',
  'Complete Core Subject 1 backlog target',
  'Complete Core Subject 2 backlog target',
  'Complete Problem Solving / Subject 3 target',
  'Review Mistake Log & formula sheets',
  'Hit weekly solved-questions target',
  'Do 15m Blank-Sheet Recall after sessions',
  'Follow phone-free breaks & desk hydration',
];

const PROTOCOL_CHECKLIST_ITEMS = [
  { id: 'water', label: '💧 300ml Water at Desk (Zero dehydration fog)' },
  { id: 'real_break', label: '📵 Phone-Free 10m Defocus Breaks (Walk / stretch, no feeds)' },
  { id: 'blank_sheet', label: '📝 Last-15m Blank-Sheet Active Recall per Block' },
  { id: 'sleep_gap', label: '🌙 Light Pre-Sleep Wrap + 15m Morning-After Sleep Recall' },
];

const SCHEDULE_REFERENCES = [
  {
    name: 'Stickify Dopamine Loading (YouTube • BMRDJi8lTnc)',
    rule: '2m phone-free reset before starting, tiny first micro-step, and checkmark XP so focus feels rewarding.',
    videoUrl: 'https://www.youtube.com/watch?v=BMRDJi8lTnc',
  },
  {
    name: '7-Step Study Endurance (YouTube • Op0W5cyIklY)',
    rule: 'Blocks + real breaks, hardest subject first, subject rotation, desk water, sleep between study & revision, gradual stamina.',
    videoUrl: 'https://www.youtube.com/watch?v=Op0W5cyIklY',
  },
  {
    name: 'Ultradian & Deep Work (Huberman • Cal Newport)',
    rule: '≤90m focused bouts (5m settle-in) + 10m deliberate eye/body defocus + Blank-Sheet Active Recall on canvas.',
  },
];

const STAMINA_LADDER = [
  { phase: 'Weeks 1–2 (Base)', weekday: '4h 30m Steady', weekend: 'Classes + 2h 40m', note: 'Prevent Day-3 crash — lock consistency & sleep recall' },
  { phase: 'Weeks 3–4 (Build)', weekday: '5h 00m Build', weekend: 'Classes + 4h', note: '+30m morning recall + deeper PYQ sets' },
  { phase: 'Weeks 5–6 (Peak)', weekday: '5h 30m–6h', weekend: 'Classes + 6h Sun', note: '66-day habit lock-in + timed mock sprints' },
];

const DEFAULT_LIBRARY_DOCS = [
  {
    id: 'guide_dopamine',
    name: 'Dopamine_Loading_Quick_Guide.md',
    label: 'Dopamine Loading Guide',
    kind: 'Guide',
    content: [
      '# Dopamine Loading — How to Make Studying Automatic',
      '',
      '1. **Reset Baseline (2 mins before start):** Put your phone out of reach. No Reels or shorts so textbooks stop competing against hyper-stimulating feeds.',
      '2. **Absurdly Tiny First Step:** Never start with "I must finish 3 hours." Start with "Read 1 page" or "Solve Q1 cleanly."',
      '3. **Collect Micro-Wins:** Tick off blocks & log solved questions right here in LectureCanvas to spark steady momentum.',
      '4. **Low-Dopamine Breaks:** During 10m breaks, drink water and walk — do NOT scroll social feeds.',
    ].join('\n'),
  },
  {
    id: 'guide_blanksheet',
    name: 'Blank_Sheet_Active_Recall.md',
    label: 'Blank-Sheet Recall Method',
    kind: 'Guide',
    content: [
      '# Blank-Sheet Active Recall + Sleep Rule',
      '',
      '1. **Final 15 Minutes of Every Block:** Pause the lecture and open a fresh LectureCanvas page.',
      '2. **Write From Memory:** Sketch every formula, mechanism, diagram, or proof you just watched without peeking.',
      '3. **Check & Flag in Red:** Compare with notes and add missed points to your Mistake Log.',
      '4. **Put Sleep Between Study & Heavy Review:** Keep your final night block light, then do a 15-minute recall the next morning after waking.',
    ].join('\n'),
  },
];

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultDayMode() {
  const dow = new Date().getDay();
  return dow === 0 || dow === 6 ? 'weekend' : 'weekday';
}

function activeTrack() {
  return TRACK_PRESETS[planState.profile.trackId] || TRACK_PRESETS.jee;
}

const planState = {
  onboarded: false,
  isPro: false,
  licenseKey: '',
  activeTab: 'today',
  dayMode: defaultDayMode(), // 'weekday' | 'dayoff' | 'weekend'
  activeSubject: 'Physics',
  activeWeek: 1,
  dailyDate: todayKey(),
  dailyDone: {},
  protocolDone: {},
  weekendDone: {},
  timings: {
    startTime: '16:30',
    breakMinutes: 10,
    longBreakEnabled: true,
    longBreakStart: '20:00',
    longBreakEnd: '21:00',
    blockStarts: {},
  },
  weeklyDone: Array(WEEKLY_CHECKLIST_ITEMS.length).fill(false),
  chapterProgress: {},
  profile: {
    studentName: '',
    trackId: 'jee',
    targetAttempt: 'JEE 2028',
    schoolFocus: 'Both exam concepts & core fundamentals',
    coachingCurrent: '',
  },
  timer: {
    blockId: null,
    remainingSec: 0,
    totalSec: 0,
    running: false,
    milestonesFired: {},
  },
  practiceStats: {
    date: todayKey(),
    solvedToday: 0,
    solvedWeek: 0,
    mistakes: [],
  },
  library: {
    docs: [...DEFAULT_LIBRARY_DOCS],
    links: [],
    selectedDocId: 'guide_dopamine',
  },
};

let timerInterval = null;
let hooks = {
  openVideoUrl: () => {},
  openLocalMaterial: () => {},
  pinNoteToCanvas: () => {},
  showToast: () => {},
  onChange: () => {},
  onTimerTick: () => {},
  onBlockEvent: () => {},
  onOpenOnboarding: () => {},
};

const dom = {
  body: document.getElementById('studyPlanBody'),
  weeklyMiniCount: document.getElementById('weeklyMiniCount'),
  activeTimerPill: document.getElementById('activeTimerPill'),
};

function loadStudyPlan() {
  try {
    const raw = localStorage.getItem(STUDY_PLAN_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.onboarded === 'boolean') planState.onboarded = saved.onboarded;
    if (typeof saved.isPro === 'boolean') planState.isPro = saved.isPro;
    if (typeof saved.licenseKey === 'string') planState.licenseKey = saved.licenseKey;
    if (saved.dayMode) planState.dayMode = saved.dayMode;
    if (saved.activeSubject) planState.activeSubject = saved.activeSubject;
    if (saved.activeWeek) planState.activeWeek = saved.activeWeek;
    if (Array.isArray(saved.weeklyDone) && saved.weeklyDone.length === WEEKLY_CHECKLIST_ITEMS.length) {
      planState.weeklyDone = saved.weeklyDone;
    }
    if (saved.chapterProgress) planState.chapterProgress = saved.chapterProgress;
    if (saved.profile) Object.assign(planState.profile, saved.profile);

    if (saved.dailyDate === todayKey()) {
      planState.dailyDone = saved.dailyDone || {};
      planState.protocolDone = saved.protocolDone || {};
      planState.weekendDone = saved.weekendDone || {};
    } else {
      planState.dailyDate = todayKey();
      planState.dayMode = defaultDayMode();
      planState.dailyDone = {};
      planState.protocolDone = {};
      planState.weekendDone = {};
    }

    if (saved.practiceStats && typeof saved.practiceStats === 'object') {
      planState.practiceStats = {
        date: saved.practiceStats.date || todayKey(),
        solvedToday: saved.practiceStats.date === todayKey() ? Number(saved.practiceStats.solvedToday || 0) : 0,
        solvedWeek: Number(saved.practiceStats.solvedWeek || 0),
        mistakes: Array.isArray(saved.practiceStats.mistakes) ? saved.practiceStats.mistakes.slice(0, 30) : [],
      };
    }

    if (saved.timings && typeof saved.timings === 'object') {
      if (/^\d{2}:\d{2}$/.test(String(saved.timings.startTime || ''))) {
        planState.timings.startTime = saved.timings.startTime;
      }
      if (Number.isFinite(Number(saved.timings.breakMinutes))) {
        planState.timings.breakMinutes = Math.max(0, Math.min(60, Number(saved.timings.breakMinutes)));
      }
      if (typeof saved.timings.longBreakEnabled === 'boolean') {
        planState.timings.longBreakEnabled = saved.timings.longBreakEnabled;
      }
      if (/^\d{2}:\d{2}$/.test(String(saved.timings.longBreakStart || ''))) {
        planState.timings.longBreakStart = saved.timings.longBreakStart;
      }
      if (/^\d{2}:\d{2}$/.test(String(saved.timings.longBreakEnd || ''))) {
        planState.timings.longBreakEnd = saved.timings.longBreakEnd;
      }
      if (saved.timings.blockStarts && typeof saved.timings.blockStarts === 'object') {
        planState.timings.blockStarts = { ...saved.timings.blockStarts };
      }
    }

    if (saved.library && typeof saved.library === 'object') {
      if (Array.isArray(saved.library.docs) && saved.library.docs.length) {
        planState.library.docs = saved.library.docs;
      }
      if (Array.isArray(saved.library.links)) {
        planState.library.links = saved.library.links;
      }
      if (saved.library.selectedDocId) {
        planState.library.selectedDocId = saved.library.selectedDocId;
      }
    }
  } catch {
    // ignore
  }
}

function saveStudyPlan() {
  try {
    localStorage.setItem(
      STUDY_PLAN_KEY,
      JSON.stringify({
        onboarded: planState.onboarded,
        isPro: planState.isPro,
        licenseKey: planState.licenseKey,
        dayMode: planState.dayMode,
        activeSubject: planState.activeSubject,
        activeWeek: planState.activeWeek,
        dailyDate: todayKey(),
        dailyDone: planState.dailyDone,
        protocolDone: planState.protocolDone,
        weekendDone: planState.weekendDone,
        timings: planState.timings,
        weeklyDone: planState.weeklyDone,
        practiceStats: planState.practiceStats,
        chapterProgress: planState.chapterProgress,
        profile: planState.profile,
        library: planState.library,
      }),
    );
  } catch {
    // ignore
  }
  hooks.onChange?.();
}

export function needsOnboarding() {
  return !planState.onboarded;
}

export function getUserProfile() {
  return {
    studentName: planState.profile.studentName || '',
    trackId: planState.profile.trackId || 'jee',
    targetAttempt: planState.profile.targetAttempt || activeTrack().defaultTarget,
    dayMode: planState.dayMode,
    longBreakStart: planState.timings.longBreakStart,
    longBreakEnd: planState.timings.longBreakEnd,
    isPro: Boolean(planState.isPro),
    licenseKey: planState.licenseKey || '',
  };
}

export function saveUserOnboarding({
  studentName = '',
  trackId = 'jee',
  dayMode = 'weekday',
  targetAttempt = '',
  longBreakStart = '20:00',
  longBreakEnd = '21:00',
} = {}) {
  planState.onboarded = true;
  planState.profile.studentName = String(studentName || '').trim().slice(0, 32);
  if (TRACK_PRESETS[trackId]) {
    const prevTrack = planState.profile.trackId;
    planState.profile.trackId = trackId;
    if (prevTrack !== trackId) {
      const firstSubj = Object.keys(TRACK_PRESETS[trackId].chapters)[0];
      if (firstSubj) planState.activeSubject = firstSubj;
    }
    planState.profile.targetAttempt =
      String(targetAttempt || '').trim() || TRACK_PRESETS[trackId].defaultTarget;
  }
  if (['weekday', 'dayoff', 'weekend'].includes(dayMode)) {
    planState.dayMode = dayMode;
    planState.timings.blockStarts = {};
  }
  if (/^\d{2}:\d{2}$/.test(longBreakStart)) planState.timings.longBreakStart = longBreakStart;
  if (/^\d{2}:\d{2}$/.test(longBreakEnd)) planState.timings.longBreakEnd = longBreakEnd;
  saveStudyPlan();
  renderStudyPlan();
  return getUserProfile();
}

export function isProUnlocked() {
  return Boolean(planState.isPro);
}

export function activateProLicense(rawKey) {
  const key = String(rawKey || '').trim().toUpperCase();
  const valid = /^LC-PRO-[A-Z0-9]{4,}(-[A-Z0-9]{4,})?$/.test(key) || key === 'LECTURECANVAS-PRO';
  if (!valid) return { ok: false, error: 'Invalid license key format (expected LC-PRO-XXXX).' };
  planState.isPro = true;
  planState.licenseKey = key;
  saveStudyPlan();
  return { ok: true, key };
}

export function getTrackTips() {
  return activeTrack().tips || [];
}

function parseTimeToMinutes(hhmm, fallback = 16 * 60 + 30) {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return fallback;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return fallback;
  return h * 60 + min;
}

function formatClock12(totalMin) {
  const mins = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const mm = String(mins % 60).padStart(2, '0');
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${mm} ${suffix}`;
}

function formatTimeInput(totalMin) {
  const mins = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function slotKeyForBlock(blockId = '', idx = 0) {
  const s = String(blockId).toLowerCase();
  if (s.includes('phy')) return 'phy';
  if (s.includes('chem')) return 'chem';
  if (s.includes('math') || s.includes('bio') || s.includes('dsa')) return 'subj3';
  if (s.includes('rev')) return 'rev';
  return `slot_${idx}`;
}

function getLongBreakWindow() {
  const startMin = parseTimeToMinutes(planState.timings?.longBreakStart, 20 * 60);
  const endMin = parseTimeToMinutes(planState.timings?.longBreakEnd, 21 * 60);
  const enabled = planState.timings?.longBreakEnabled !== false && endMin > startMin;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isNow = enabled && nowMin >= startMin && nowMin < endMin;
  return {
    enabled,
    startMin,
    endMin,
    minutes: Math.max(0, endMin - startMin),
    startStr: formatClock12(startMin),
    endStr: formatClock12(endMin),
    range: `${formatClock12(startMin)} – ${formatClock12(endMin)}`,
    isNow,
  };
}

function computeTimedSlots(blocks) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const breakMin = Number(planState.timings?.breakMinutes ?? 10);
  const lb = getLongBreakWindow();
  const isDayOff = planState.dayMode === 'dayoff';
  const usingDefaultStart = !planState.timings?.startTime || planState.timings.startTime === '16:30';
  const dayOffStarts = ['11:00', '12:45', '15:30', '21:00'];
  let cursor = parseTimeToMinutes(planState.timings?.startTime, isDayOff ? 11 * 60 : 16 * 60 + 30);

  return blocks.map((b, idx) => {
    const slotKey = slotKeyForBlock(b.id, idx);
    const custom = planState.timings?.blockStarts?.[slotKey];
    const hasCustom = /^\d{2}:\d{2}$/.test(String(custom || ''));
    const hasDayOffDefault = isDayOff && usingDefaultStart && dayOffStarts[idx];
    let startMin = hasCustom
      ? parseTimeToMinutes(custom, cursor)
      : hasDayOffDefault
        ? parseTimeToMinutes(dayOffStarts[idx], cursor)
        : cursor;
    const dur = Number(b.minutes || 60);
    if (!hasCustom && lb.enabled && startMin < lb.endMin && startMin + dur > lb.startMin) {
      startMin = lb.endMin;
    }
    const endMin = startMin + dur;
    const isNow =
      endMin <= 1440
        ? nowMin >= startMin && nowMin < endMin
        : nowMin >= startMin || nowMin < endMin % 1440;
    cursor = endMin + breakMin;
    return {
      slotKey,
      startMin,
      endMin,
      startInput: formatTimeInput(startMin),
      startStr: formatClock12(startMin),
      endStr: formatClock12(endMin),
      range: `${formatClock12(startMin)} – ${formatClock12(endMin)}`,
      isNow,
      hasCustom,
    };
  });
}

function makeSlotTimeControls(slot, editable = true) {
  const wrap = document.createElement('div');
  wrap.className = 'block-timing-row';

  const pill = document.createElement('span');
  pill.className = `slot-time-pill${slot.isNow ? ' is-now' : ''}`;
  pill.textContent = slot.isNow ? `🟢 Live Now • ${slot.range}` : `🕒 ${slot.range}`;
  wrap.appendChild(pill);

  if (editable) {
    const picker = document.createElement('input');
    picker.type = 'time';
    picker.className = 'slot-time-input';
    picker.value = slot.startInput;
    picker.title = 'Customize start time for this study block';
    picker.onchange = () => {
      if (!picker.value) return;
      planState.timings.blockStarts = {
        ...(planState.timings.blockStarts || {}),
        [slot.slotKey]: picker.value,
      };
      saveStudyPlan();
      renderStudyPlan();
    };
    wrap.appendChild(picker);
  }
  return wrap;
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function allTimerBlocks() {
  return activeTrack().blocks;
}

export function getTimerSnapshot() {
  if (!planState.timer.blockId) return null;
  const block = allTimerBlocks().find((b) => b.id === planState.timer.blockId);
  const totalSec = planState.timer.totalSec || (block ? block.minutes * 60 : 5400);
  return {
    blockId: planState.timer.blockId,
    title: block ? block.title : 'Study Block',
    remainingSec: planState.timer.remainingSec,
    totalSec,
    running: planState.timer.running,
    readout: formatTimer(planState.timer.remainingSec),
  };
}

export function toggleActiveBlockTimer() {
  if (!planState.timer.blockId) return;
  planState.timer.running = !planState.timer.running;
  syncTimerLoop();
  updateTimerPill();
  renderStudyPlan();
}

export function resetActiveBlockTimer() {
  resetBlockTimer();
}

export function recordSolvedQuestion(delta = 1, mistakeText = '') {
  if (planState.practiceStats.date !== todayKey()) {
    planState.practiceStats.date = todayKey();
    planState.practiceStats.solvedToday = 0;
  }
  const n = Number(delta || 0);
  if (n > 0) {
    planState.practiceStats.solvedToday += n;
    planState.practiceStats.solvedWeek += n;
  }
  if (mistakeText && mistakeText.trim()) {
    planState.practiceStats.mistakes.unshift({
      id: `${Date.now().toString(36)}`,
      text: mistakeText.trim(),
      date: todayKey(),
    });
    planState.practiceStats.mistakes = planState.practiceStats.mistakes.slice(0, 30);
  }
  saveStudyPlan();
  if (document.body.classList.contains('plan-open')) renderStudyPlan();
}

export function getPracticeStats() {
  if (planState.practiceStats.date !== todayKey()) {
    planState.practiceStats.date = todayKey();
    planState.practiceStats.solvedToday = 0;
  }
  return {
    ...planState.practiceStats,
    weeklyGoal: activeTrack().weeklyGoal || 75,
  };
}

function updateTimerPill() {
  if (!planState.timer.blockId) {
    dom.activeTimerPill.classList.add('hidden');
    hooks.onTimerTick?.(null);
    return;
  }
  const block = allTimerBlocks().find((b) => b.id === planState.timer.blockId);
  const tag = block ? block.subjectTag.slice(0, 4) : '';
  dom.activeTimerPill.textContent = `${tag} ${formatTimer(planState.timer.remainingSec)}`;
  dom.activeTimerPill.classList.remove('hidden');
  hooks.onTimerTick?.(getTimerSnapshot());
}

function findNextPendingBlock(afterBlockId) {
  const list = activeTrack().blocks;
  const idx = list.findIndex((b) => b.id === afterBlockId);
  for (let i = idx + 1; i < list.length; i += 1) {
    if (!planState.dailyDone[list[i].id]) return list[i];
  }
  return list.find((b) => b.id !== afterBlockId && !planState.dailyDone[b.id]) || null;
}

function startOrToggleBlockTimer(block) {
  const startingFresh = planState.timer.blockId !== block.id;
  if (!startingFresh) {
    planState.timer.running = !planState.timer.running;
  } else {
    planState.timer.blockId = block.id;
    planState.timer.totalSec = block.minutes * 60;
    planState.timer.remainingSec = block.minutes * 60;
    planState.timer.running = true;
    planState.timer.milestonesFired = { start: true };
  }
  syncTimerLoop();
  updateTimerPill();
  renderStudyPlan();
  if (startingFresh) {
    hooks.onBlockEvent?.({
      type: 'blockStart',
      block,
      nextBlock: findNextPendingBlock(block.id),
      remainingSec: planState.timer.remainingSec,
    });
  }
}

function resetBlockTimer() {
  planState.timer = {
    blockId: null,
    remainingSec: 0,
    totalSec: 0,
    running: false,
    milestonesFired: {},
  };
  clearInterval(timerInterval);
  timerInterval = null;
  updateTimerPill();
  renderStudyPlan();
}

function syncTimerLoop() {
  clearInterval(timerInterval);
  if (!planState.timer.running) return;
  timerInterval = setInterval(() => {
    if (!planState.timer.running) return;
    planState.timer.remainingSec -= 1;

    const currentBlock = allTimerBlocks().find((b) => b.id === planState.timer.blockId);
    const totalSec = planState.timer.totalSec || (currentBlock ? currentBlock.minutes * 60 : 5400);
    const remainingSec = planState.timer.remainingSec;
    const elapsedSec = totalSec - remainingSec;
    const fired = planState.timer.milestonesFired || (planState.timer.milestonesFired = {});

    if (currentBlock && totalSec >= 4200 && elapsedSec >= 2100 && remainingSec > 1200 && !fired.hydration) {
      fired.hydration = true;
      hooks.onBlockEvent?.({ type: 'hydration', block: currentBlock, remainingSec });
    }

    const recallThreshold = totalSec >= 2700 ? 900 : 600;
    if (currentBlock && totalSec >= recallThreshold + 600 && remainingSec <= recallThreshold && remainingSec > 0 && !fired.blankSheet) {
      fired.blankSheet = true;
      hooks.showToast('📝 Final stretch — pause lecture & do Blank-Sheet Recall on canvas!');
      hooks.onBlockEvent?.({ type: 'blankSheet', block: currentBlock, remainingSec });
    }

    if (remainingSec <= 0) {
      const nextBlock = currentBlock ? findNextPendingBlock(currentBlock.id) : null;
      if (currentBlock) {
        planState.dailyDone[currentBlock.id] = true;
        saveStudyPlan();
        hooks.showToast(`${currentBlock.title} (${currentBlock.minutes}m) complete — take a 10m phone-free break.`);
      }
      resetBlockTimer();
      if (currentBlock) {
        hooks.onBlockEvent?.({ type: 'blockComplete', block: currentBlock, nextBlock });
      }
      return;
    }
    updateTimerPill();
    const readout = dom.body.querySelector(`[data-timer-id="${planState.timer.blockId}"]`);
    if (readout) readout.textContent = formatTimer(planState.timer.remainingSec);
  }, 1000);
}

function updateWeeklyMini() {
  const count = planState.weeklyDone.filter(Boolean).length;
  dom.weeklyMiniCount.textContent = `${count}/${WEEKLY_CHECKLIST_ITEMS.length}`;
}

const SUBJECT_ART = {
  Physics: '/assets/card-physics.jpg',
  Chemistry: '/assets/card-chemistry.jpg',
  Maths: '/assets/card-maths.jpg',
  Mathematics: '/assets/card-maths.jpg',
  Biology: '/assets/card-chemistry.jpg',
  DSA: '/assets/card-maths.jpg',
  'Core CS': '/assets/card-physics.jpg',
  'Core 1': '/assets/card-physics.jpg',
  'Core 2': '/assets/card-chemistry.jpg',
};

function ytThumbFromUrl(rawUrl) {
  const m = String(rawUrl || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg` : '';
}

function makeStudyBanner(imgSrc, pillText, title, subtitle) {
  const banner = document.createElement('div');
  banner.className = 'study-banner';
  banner.innerHTML = `
    <img src="${imgSrc}" alt="" loading="lazy" />
    <div class="study-banner-overlay">
      <span class="study-banner-pill">${pillText}</span>
      <div>
        <strong>${title}</strong><br />
        <small>${subtitle}</small>
      </div>
    </div>
  `;
  return banner;
}

function makeBreakRow(lb) {
  const br = document.createElement('div');
  br.className = `block-row break-row-card${lb.isNow ? ' is-now' : ''}`;
  br.innerHTML = `
    <div class="block-info">
      <span class="break-ico" aria-hidden="true">☕</span>
      <div>
        <strong>Dinner &amp; Rest Break — ${lb.minutes} min</strong>
        <small>Protected evening break — no study blocks scheduled here</small>
        <div class="block-timing-row">
          <span class="slot-time-pill${lb.isNow ? ' is-now' : ''}">${lb.isNow ? `🟢 Break Now • ${lb.range}` : `🕒 ${lb.range}`}</span>
        </div>
      </div>
    </div>
  `;
  return br;
}

function getDynamicDayLabel() {
  const d = new Date();
  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
  const shortDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const modeTag =
    planState.dayMode === 'dayoff'
      ? 'Day Off • 11:00 AM Start'
      : planState.dayMode === 'weekend'
        ? 'Weekend Mode'
        : '4.5h Evening Focus';
  return `${dayName} • ${shortDate} (${modeTag})`;
}

function renderTodayTab(root) {
  const track = activeTrack();
  const blocks = track.blocks;
  const doneCount = blocks.filter((b) => planState.dailyDone[b.id]).length;

  const banner = makeStudyBanner(
    '/assets/plan-banner.jpg',
    `${track.label} • ${doneCount}/${blocks.length} done`,
    getDynamicDayLabel(),
    planState.dayMode === 'dayoff'
      ? 'Full-day spaced rhythm with Lunch/NSDR rest & early wrap'
      : planState.dayMode === 'weekend'
        ? 'Classes / Coaching Sync + Mistake Audit'
        : 'Focused Self-Study System • Hardest First + Blank-Sheet Recall',
  );
  banner.classList.add('study-span-full');
  root.appendChild(banner);

  const modeCard = document.createElement('div');
  modeCard.className = 'study-card study-span-full';

  const header = document.createElement('h3');
  header.innerHTML = `<span>Daily Timetable • ${track.badge}</span>`;
  const seg = document.createElement('div');
  seg.className = 'segmented';

  [
    { id: 'weekday', label: 'School Day (4:30 PM)' },
    { id: 'dayoff', label: 'Day Off (11:00 AM)' },
    { id: 'weekend', label: 'Weekend' },
  ].forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `seg-btn${planState.dayMode === m.id ? ' active' : ''}`;
    btn.textContent = m.label;
    btn.onclick = () => {
      planState.dayMode = m.id;
      saveStudyPlan();
      renderStudyPlan();
    };
    seg.appendChild(btn);
  });

  const customizeBtn = document.createElement('button');
  customizeBtn.type = 'button';
  customizeBtn.className = 'btn btn-ghost btn-sm';
  customizeBtn.textContent = '⚙ Profile & Track';
  customizeBtn.onclick = () => hooks.onOpenOnboarding?.();

  header.append(seg, customizeBtn);
  modeCard.appendChild(header);

  if (planState.dayMode !== 'weekend') {
    const timingBar = document.createElement('div');
    timingBar.className = 'timetable-toolbar';

    const startLbl = document.createElement('label');
    startLbl.className = 'timing-field';
    startLbl.innerHTML = '<span>Start</span>';
    const startInput = document.createElement('input');
    startInput.type = 'time';
    startInput.className = 'timing-input';
    startInput.value = planState.dayMode === 'dayoff' && planState.timings.startTime === '16:30'
      ? '11:00'
      : (planState.timings.startTime || '16:30');
    startInput.onchange = () => {
      if (!startInput.value) return;
      planState.timings.startTime = startInput.value;
      saveStudyPlan();
      renderStudyPlan();
    };
    startLbl.appendChild(startInput);

    const breakLbl = document.createElement('label');
    breakLbl.className = 'timing-field';
    breakLbl.innerHTML = '<span>Gap</span>';
    const breakSelect = document.createElement('select');
    breakSelect.className = 'timing-select';
    [0, 5, 10, 15, 20].forEach((m) => {
      const opt = document.createElement('option');
      opt.value = String(m);
      opt.textContent = m === 0 ? 'None' : `${m} min`;
      if (Number(planState.timings.breakMinutes ?? 10) === m) opt.selected = true;
      breakSelect.appendChild(opt);
    });
    breakSelect.onchange = () => {
      planState.timings.breakMinutes = Number(breakSelect.value);
      saveStudyPlan();
      renderStudyPlan();
    };
    breakLbl.appendChild(breakSelect);

    const lbToggle = document.createElement('label');
    lbToggle.className = 'timing-field timing-check';
    const lbCb = document.createElement('input');
    lbCb.type = 'checkbox';
    lbCb.checked = planState.timings.longBreakEnabled !== false;
    lbCb.onchange = () => {
      planState.timings.longBreakEnabled = lbCb.checked;
      saveStudyPlan();
      renderStudyPlan();
    };
    const lbText = document.createElement('span');
    lbText.textContent = 'Break';
    lbToggle.append(lbCb, lbText);

    const lbFrom = document.createElement('input');
    lbFrom.type = 'time';
    lbFrom.className = 'timing-input';
    lbFrom.value = planState.timings.longBreakStart || '20:00';
    lbFrom.disabled = planState.timings.longBreakEnabled === false;
    lbFrom.onchange = () => {
      if (!lbFrom.value) return;
      planState.timings.longBreakStart = lbFrom.value;
      saveStudyPlan();
      renderStudyPlan();
    };

    const lbDash = document.createElement('span');
    lbDash.className = 'timing-dash';
    lbDash.textContent = '–';

    const lbTo = document.createElement('input');
    lbTo.type = 'time';
    lbTo.className = 'timing-input';
    lbTo.value = planState.timings.longBreakEnd || '21:00';
    lbTo.disabled = planState.timings.longBreakEnabled === false;
    lbTo.onchange = () => {
      if (!lbTo.value) return;
      planState.timings.longBreakEnd = lbTo.value;
      saveStudyPlan();
      renderStudyPlan();
    };

    timingBar.append(startLbl, breakLbl, lbToggle, lbFrom, lbDash, lbTo);
    if (Object.keys(planState.timings.blockStarts || {}).length > 0 || planState.timings.startTime !== '16:30') {
      const resetSlotsBtn = document.createElement('button');
      resetSlotsBtn.type = 'button';
      resetSlotsBtn.className = 'btn btn-ghost btn-sm';
      resetSlotsBtn.textContent = 'Auto-Flow';
      resetSlotsBtn.onclick = () => {
        planState.timings.startTime = '16:30';
        planState.timings.blockStarts = {};
        saveStudyPlan();
        renderStudyPlan();
      };
      timingBar.appendChild(resetSlotsBtn);
    }
    modeCard.appendChild(timingBar);

    const slots = computeTimedSlots(blocks);
    const lb = getLongBreakWindow();
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    let lunchInserted = false;
    let breakInserted = false;

    blocks.forEach((block, idx) => {
      const slot = slots[idx];
      if (planState.dayMode === 'dayoff' && !lunchInserted && slot.startMin >= 15 * 60) {
        const mbNow = nowMin >= 14 * 60 && nowMin < 15 * 60 + 30;
        const mbRow = document.createElement('div');
        mbRow.className = `block-row break-row-card${mbNow ? ' is-now' : ''}`;
        mbRow.innerHTML = `
          <div class="block-info">
            <span class="break-ico" aria-hidden="true">🍱</span>
            <div>
              <strong>Lunch &amp; Afternoon NSDR Rest — 90 min</strong>
              <small>Step away from screens, eat lunch &amp; recharge before afternoon focus</small>
              <div class="block-timing-row">
                <span class="slot-time-pill${mbNow ? ' is-now' : ''}">${mbNow ? '🟢 Break Now • 2:00 PM – 3:30 PM' : '🕒 2:00 PM – 3:30 PM'}</span>
              </div>
            </div>
          </div>
        `;
        modeCard.appendChild(mbRow);
        lunchInserted = true;
      }
      if (lb.enabled && !breakInserted && slot.startMin >= lb.endMin) {
        modeCard.appendChild(makeBreakRow(lb));
        breakInserted = true;
      }
      const done = Boolean(planState.dailyDone[block.id]);
      const isCurrentTimer = planState.timer.blockId === block.id;

      const row = document.createElement('div');
      row.className = `block-row${done ? ' done' : ''}${slot.isNow ? ' is-now' : ''}`;

      const info = document.createElement('div');
      info.className = 'block-info';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = done;
      cb.onchange = () => {
        planState.dailyDone[block.id] = cb.checked;
        saveStudyPlan();
        renderStudyPlan();
      };
      const blockArt = document.createElement('img');
      blockArt.className = 'block-art-thumb';
      blockArt.src = SUBJECT_ART[block.subjectTag] || '/assets/hero-study.jpg';
      blockArt.alt = block.subjectTag;
      blockArt.loading = 'lazy';

      const textWrap = document.createElement('div');
      textWrap.style.minWidth = '0';
      textWrap.innerHTML = `<strong>${block.title} — ${block.minutes} min</strong><small>${block.desc}</small>`;
      textWrap.appendChild(makeSlotTimeControls(slot, true));
      info.append(cb, blockArt, textWrap);

      const ctrl = document.createElement('div');
      ctrl.className = 'block-timer-controls';

      const readout = document.createElement('span');
      readout.className = 'timer-readout';
      readout.dataset.timerId = block.id;
      readout.textContent = isCurrentTimer
        ? formatTimer(planState.timer.remainingSec)
        : `${block.minutes}:00`;

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'btn btn-ghost btn-sm';
      startBtn.textContent = isCurrentTimer && planState.timer.running ? '❚❚' : '▶';
      startBtn.onclick = () => startOrToggleBlockTimer(block);

      ctrl.append(readout, startBtn);
      if (isCurrentTimer) {
        const rst = document.createElement('button');
        rst.type = 'button';
        rst.className = 'icon-btn';
        rst.textContent = '↺';
        rst.onclick = resetBlockTimer;
        ctrl.appendChild(rst);
      }

      row.append(info, ctrl);
      modeCard.appendChild(row);
    });
    if (lb.enabled && !breakInserted) {
      modeCard.appendChild(makeBreakRow(lb));
    }
  } else {
    WEEKEND_ITEMS.forEach((item, idx) => {
      const lbl = document.createElement('label');
      lbl.className = `checklist-item${planState.weekendDone[idx] ? ' checked' : ''}`;
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(planState.weekendDone[idx]);
      cb.onchange = () => {
        planState.weekendDone[idx] = cb.checked;
        saveStudyPlan();
        renderStudyPlan();
      };
      const span = document.createElement('span');
      span.textContent = item;
      lbl.append(cb, span);
      modeCard.appendChild(lbl);
    });
  }

  root.appendChild(modeCard);

  const strat = document.createElement('div');
  strat.className = 'study-card study-span-full';
  const protoDoneCount = PROTOCOL_CHECKLIST_ITEMS.filter((p) => planState.protocolDone[p.id]).length;
  strat.innerHTML = `
    <h3>Science-Backed Study Protocol <span>${protoDoneCount}/${PROTOCOL_CHECKLIST_ITEMS.length} habits today</span></h3>
    <p class="study-note">
      Combines <strong>Stickify Dopamine Loading</strong>, <strong>7-Step Study Endurance</strong>, <strong>Huberman Ultradian Cycles</strong>, and <strong>Cal Newport Blank-Sheet Recall</strong>.
    </p>
  `;

  const refGrid = document.createElement('div');
  refGrid.className = 'study-pill-row';
  const watchStickBtn = document.createElement('button');
  watchStickBtn.type = 'button';
  watchStickBtn.className = 'btn btn-primary btn-sm';
  watchStickBtn.textContent = '▶ Dopamine Loading (BMRDJi8lTnc)';
  watchStickBtn.onclick = () =>
    hooks.openVideoUrl('https://www.youtube.com/watch?v=BMRDJi8lTnc', 'Stickify — Get Addicted To Studying');

  const watchMethodBtn = document.createElement('button');
  watchMethodBtn.type = 'button';
  watchMethodBtn.className = 'btn btn-ghost btn-sm';
  watchMethodBtn.textContent = '▶ 7-Step Stamina (Op0W5cyIklY)';
  watchMethodBtn.onclick = () =>
    hooks.openVideoUrl('https://www.youtube.com/watch?v=Op0W5cyIklY', '7-Step Topper Study System');

  const pinProtoBtn = document.createElement('button');
  pinProtoBtn.type = 'button';
  pinProtoBtn.className = 'btn btn-ghost btn-sm';
  pinProtoBtn.textContent = '📌 Pin Rules to Canvas';
  pinProtoBtn.onclick = () =>
    hooks.pinNoteToCanvas([
      '**Daily Study Science Rules:**',
      '1. **2m Phone Reset:** Step away from feeds before starting so focus triggers effortless dopamine.',
      '2. **Hardest First:** Tackle Block 1 while fresh; keep blocks ≤90m with 10m screen-free breaks.',
      '3. **Last-15m Blank-Sheet Recall:** Close notes & write everything you remember on canvas.',
      '4. **Sleep Before Heavy Revision:** Keep night review light; recall 15m next morning.',
    ].join('\n'));
  refGrid.append(watchStickBtn, watchMethodBtn, pinProtoBtn);
  strat.appendChild(refGrid);

  PROTOCOL_CHECKLIST_ITEMS.forEach((p) => {
    const lbl = document.createElement('label');
    lbl.className = `checklist-item${planState.protocolDone[p.id] ? ' checked' : ''}`;
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(planState.protocolDone[p.id]);
    cb.onchange = () => {
      planState.protocolDone[p.id] = cb.checked;
      saveStudyPlan();
      renderStudyPlan();
    };
    const span = document.createElement('span');
    span.textContent = p.label;
    lbl.append(cb, span);
    strat.appendChild(lbl);
  });

  const ladderTable = document.createElement('table');
  ladderTable.className = 'week-table';
  ladderTable.innerHTML = '<thead><tr><th>Stamina Phase</th><th>Weekday Target</th><th>Weekend Target</th><th>Why (Progressive Build)</th></tr></thead>';
  const ladderBody = document.createElement('tbody');
  STAMINA_LADDER.forEach((row, idx) => {
    const tr = document.createElement('tr');
    if (idx === 0) tr.className = 'active-week';
    tr.innerHTML = `<td><strong>${row.phase}</strong></td><td>${row.weekday}</td><td>${row.weekend}</td><td>${row.note}</td>`;
    ladderBody.appendChild(tr);
  });
  ladderTable.appendChild(ladderBody);
  strat.appendChild(ladderTable);

  const refsNote = document.createElement('div');
  refsNote.className = 'study-note';
  refsNote.style.marginTop = '8px';
  refsNote.innerHTML = SCHEDULE_REFERENCES.map((r) => `• <strong>${r.name}:</strong> ${r.rule}`).join('<br/>');
  strat.appendChild(refsNote);

  root.appendChild(strat);
}

function getChapterEntry(subject, idx) {
  const key = `${planState.profile.trackId}:${subject}:${idx}`;
  const defaults = activeTrack().chapterUrls || {};
  if (!planState.chapterProgress[key]) {
    planState.chapterProgress[key] = {
      steps: {},
      coachingNow: false,
      url: defaults[`${subject}:${idx}`] || '',
    };
  }
  return planState.chapterProgress[key];
}

function renderChaptersTab(root) {
  const track = activeTrack();
  const subjects = Object.keys(track.chapters);
  if (!subjects.includes(planState.activeSubject)) {
    planState.activeSubject = subjects[0];
  }

  const subjCard = document.createElement('div');
  subjCard.className = 'study-card study-span-full';

  const seg = document.createElement('div');
  seg.className = 'segmented';
  subjects.forEach((subj) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `seg-btn${planState.activeSubject === subj ? ' active' : ''}`;
    btn.textContent = subj;
    btn.onclick = () => {
      planState.activeSubject = subj;
      saveStudyPlan();
      renderStudyPlan();
    };
    seg.appendChild(btn);
  });
  subjCard.appendChild(seg);

  const note = document.createElement('p');
  note.className = 'study-note';
  note.textContent = 'Save any YouTube lecture URL per chapter, mark progress steps, and flag topics currently taught in class.';
  subjCard.appendChild(note);
  root.appendChild(subjCard);

  const chapters = track.chapters[planState.activeSubject] || [];
  const startedCount = chapters.filter((_, i) => {
    const e = planState.chapterProgress[`${track.id}:${planState.activeSubject}:${i}`];
    return e && Object.values(e.steps || {}).some(Boolean);
  }).length;
  const subjBanner = makeStudyBanner(
    SUBJECT_ART[planState.activeSubject] || '/assets/hero-study.jpg',
    `${planState.activeSubject} • ${startedCount}/${chapters.length} active`,
    `${track.label} — ${planState.activeSubject}`,
    'Ordered chapter tracker with saved lecture links',
  );
  subjBanner.classList.add('study-span-full');
  root.appendChild(subjBanner);

  const chapterGrid = document.createElement('div');
  chapterGrid.className = 'chapter-grid study-span-full';
  root.appendChild(chapterGrid);

  chapters.forEach((title, idx) => {
    const entry = getChapterEntry(planState.activeSubject, idx);

    const card = document.createElement('div');
    card.className = 'chapter-card';

    const top = document.createElement('div');
    top.className = 'chapter-top';

    const name = document.createElement('span');
    name.className = 'chapter-title';
    name.textContent = `${idx + 1}. ${title}`;

    const tagBtn = document.createElement('button');
    tagBtn.type = 'button';
    tagBtn.className = `coaching-tag${entry.coachingNow ? ' active' : ''}`;
    tagBtn.textContent = entry.coachingNow ? '★ Active Class' : '+ Active Class';
    tagBtn.onclick = () => {
      entry.coachingNow = !entry.coachingNow;
      saveStudyPlan();
      renderStudyPlan();
    };
    top.append(name, tagBtn);

    const stepsRow = document.createElement('div');
    stepsRow.className = 'step-pills';
    CHAPTER_STEPS.forEach((st) => {
      const done = Boolean(entry.steps[st.id]);
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `step-pill${done ? ' done' : ''}`;
      pill.textContent = `${done ? '✓ ' : ''}${st.label}`;
      pill.onclick = () => {
        entry.steps[st.id] = !done;
        saveStudyPlan();
        renderStudyPlan();
      };
      stepsRow.appendChild(pill);
    });

    const linkRow = document.createElement('div');
    linkRow.className = 'chapter-link-row';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'Paste YouTube lecture URL...';
    inp.value = entry.url || '';
    inp.onchange = () => {
      entry.url = inp.value.trim();
      saveStudyPlan();
    };

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn btn-ghost btn-sm';
    openBtn.textContent = '▶ Open';
    openBtn.onclick = () => {
      const val = inp.value.trim();
      if (!val) {
        hooks.showToast('Paste a YouTube lecture URL for this chapter first');
        inp.focus();
        return;
      }
      entry.url = val;
      saveStudyPlan();
      hooks.openVideoUrl(val, `${planState.activeSubject}: ${title}`);
    };

    const thumbSrc = ytThumbFromUrl(entry.url);
    const thumb = document.createElement('img');
    thumb.className = 'chapter-thumb';
    thumb.src = thumbSrc || SUBJECT_ART[planState.activeSubject] || '/assets/hero-study.jpg';
    thumb.alt = title;
    thumb.loading = 'lazy';
    if (thumbSrc) thumb.onclick = () => hooks.openVideoUrl(entry.url, `${planState.activeSubject}: ${title}`);
    linkRow.append(thumb, inp, openBtn);

    card.append(top, stepsRow, linkRow);
    chapterGrid.appendChild(card);
  });
}

function renderRoadmapTab(root) {
  const track = activeTrack();
  const roadBanner = makeStudyBanner(
    '/assets/roadmap-horizon.jpg',
    `Active Focus • Week ${planState.activeWeek} of 6`,
    `6-Week ${track.label} Roadmap`,
    'Progressive week-by-week targets paired with active class alignment',
  );
  roadBanner.classList.add('study-span-full');
  root.appendChild(roadBanner);

  const profCard = document.createElement('div');
  profCard.className = 'study-card';
  profCard.innerHTML = `<h3>Your Study Profile <small>Synced with Voice &amp; AI</small></h3>`;

  const nameLbl = document.createElement('label');
  nameLbl.className = 'study-field';
  nameLbl.textContent = 'Your Name';
  const nameInp = document.createElement('input');
  nameInp.type = 'text';
  nameInp.placeholder = 'Optional (e.g., Alex)';
  nameInp.value = planState.profile.studentName || '';
  nameInp.onchange = () => {
    planState.profile.studentName = nameInp.value.trim();
    saveStudyPlan();
    hooks.showToast('Profile saved');
  };
  nameLbl.appendChild(nameInp);
  profCard.appendChild(nameLbl);

  const trackLbl = document.createElement('label');
  trackLbl.className = 'study-field';
  trackLbl.textContent = 'Study Track Preset';
  const trackSel = document.createElement('select');
  Object.values(TRACK_PRESETS).forEach((p) => {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = `${p.label} (${p.badge})`;
    trackSel.appendChild(o);
  });
  trackSel.value = planState.profile.trackId;
  trackSel.onchange = () => {
    saveUserOnboarding({
      studentName: planState.profile.studentName,
      trackId: trackSel.value,
      dayMode: planState.dayMode,
      targetAttempt: TRACK_PRESETS[trackSel.value].defaultTarget,
      longBreakStart: planState.timings.longBreakStart,
      longBreakEnd: planState.timings.longBreakEnd,
    });
    hooks.showToast(`Switched track to ${TRACK_PRESETS[trackSel.value].label}`);
  };
  trackLbl.appendChild(trackSel);
  profCard.appendChild(trackLbl);

  const tgtLbl = document.createElement('label');
  tgtLbl.className = 'study-field';
  tgtLbl.textContent = 'Target Goal / Exam';
  const tgtInp = document.createElement('input');
  tgtInp.type = 'text';
  tgtInp.value = planState.profile.targetAttempt || track.defaultTarget;
  tgtInp.onchange = () => {
    planState.profile.targetAttempt = tgtInp.value.trim();
    saveStudyPlan();
  };
  tgtLbl.appendChild(tgtInp);
  profCard.appendChild(tgtLbl);

  root.appendChild(profCard);

  const weeksCard = document.createElement('div');
  weeksCard.className = 'study-card';
  weeksCard.innerHTML = '<h3>6-Week Sprint Schedule <small>Click active week</small></h3>';
  const tbl = document.createElement('table');
  tbl.className = 'week-table';
  const subjects = Object.keys(track.chapters);
  tbl.innerHTML = `<thead><tr><th>Wk</th><th>${subjects[0]}</th><th>${subjects[1]}</th><th>${subjects[2] || 'Sprint 3'}</th></tr></thead>`;
  const tbody = document.createElement('tbody');
  track.weeks.forEach((w) => {
    const tr = document.createElement('tr');
    if (w.week === planState.activeWeek) tr.className = 'active-week';
    tr.style.cursor = 'pointer';
    tr.innerHTML = `<td><strong>W${w.week}</strong></td><td>${w.s1}</td><td>${w.s2}</td><td>${w.s3}</td>`;
    tr.onclick = () => {
      planState.activeWeek = w.week;
      saveStudyPlan();
      renderStudyPlan();
    };
    tbody.appendChild(tr);
  });
  tbl.appendChild(tbody);
  weeksCard.appendChild(tbl);
  root.appendChild(weeksCard);

  const teachCard = document.createElement('div');
  teachCard.className = 'study-card study-span-full';
  teachCard.innerHTML = '<h3>Recommended Study Focus <span>Direct Lecture Finder</span></h3>';
  track.teachers.forEach((t) => {
    const row = document.createElement('div');
    row.className = 'block-row';
    const info = document.createElement('div');
    info.className = 'block-info';
    info.innerHTML = `<div><strong>${t.subject}</strong><small>${t.teacher}</small></div>`;
    const link = document.createElement('a');
    link.className = 'btn btn-ghost btn-sm';
    link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(t.searchQuery)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Find ↗';
    row.append(info, link);
    teachCard.appendChild(row);
  });
  root.appendChild(teachCard);
}

function renderWeeklyTab(root) {
  const track = activeTrack();
  const doneCount = planState.weeklyDone.filter(Boolean).length;
  const pct = Math.round((doneCount / WEEKLY_CHECKLIST_ITEMS.length) * 100);

  const wkBanner = makeStudyBanner(
    '/assets/roadmap-horizon.jpg',
    `Weekly Progress • ${doneCount}/${WEEKLY_CHECKLIST_ITEMS.length} (${pct}%)`,
    'Weekly Consistency Tracker',
    'Consistent small wins every week beat overnight panic cramming',
  );
  wkBanner.classList.add('study-span-full');
  root.appendChild(wkBanner);

  const card = document.createElement('div');
  card.className = 'study-card';
  card.innerHTML = `<h3><span>Weekly Checklist</span><span>${doneCount} / ${WEEKLY_CHECKLIST_ITEMS.length}</span></h3><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;

  WEEKLY_CHECKLIST_ITEMS.forEach((item, idx) => {
    const lbl = document.createElement('label');
    lbl.className = `checklist-item${planState.weeklyDone[idx] ? ' checked' : ''}`;
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(planState.weeklyDone[idx]);
    cb.onchange = () => {
      planState.weeklyDone[idx] = cb.checked;
      saveStudyPlan();
      renderStudyPlan();
    };
    const span = document.createElement('span');
    span.textContent = item;
    lbl.append(cb, span);
    card.appendChild(lbl);
  });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'btn btn-ghost btn-sm';
  resetBtn.textContent = 'Reset for next week';
  resetBtn.onclick = () => {
    planState.weeklyDone = Array(WEEKLY_CHECKLIST_ITEMS.length).fill(false);
    saveStudyPlan();
    renderStudyPlan();
    hooks.showToast('Weekly checklist reset');
  };
  card.appendChild(resetBtn);
  root.appendChild(card);

  const methodCard = document.createElement('div');
  methodCard.className = 'study-card';
  const stats = getPracticeStats();
  const goal = track.weeklyGoal || 75;
  const qPct = Math.min(100, Math.round((stats.solvedWeek / goal) * 100));
  methodCard.innerHTML = `
    <h3>Weekly Practice &amp; Mistake Log <span>${stats.solvedWeek} / ${goal} (${stats.solvedToday} today)</span></h3>
    <div class="progress-track"><div class="progress-fill" style="width:${qPct}%"></div></div>
    <p class="study-note">Log every solved problem and tricky mistake to clear on weekends.</p>
  `;
  const qActions = document.createElement('div');
  qActions.className = 'study-pill-row';
  [1, 5, 10].forEach((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-primary btn-sm';
    b.textContent = `+${n} Solved`;
    b.onclick = () => {
      recordSolvedQuestion(n);
      hooks.showToast(`Logged +${n} solved (${getPracticeStats().solvedWeek} this week)`);
    };
    qActions.appendChild(b);
  });
  methodCard.appendChild(qActions);

  const mForm = document.createElement('form');
  mForm.className = 'chapter-link-row';
  const mInp = document.createElement('input');
  mInp.type = 'text';
  mInp.placeholder = 'Log a tricky mistake or concept to revisit...';
  const mBtn = document.createElement('button');
  mBtn.type = 'submit';
  mBtn.className = 'btn btn-ghost btn-sm';
  mBtn.textContent = '+ Log Mistake';
  mForm.append(mInp, mBtn);
  mForm.onsubmit = (e) => {
    e.preventDefault();
    if (!mInp.value.trim()) return;
    recordSolvedQuestion(0, mInp.value.trim());
    mInp.value = '';
    hooks.showToast('Added to Mistake Log');
  };
  methodCard.appendChild(mForm);

  stats.mistakes.slice(0, 6).forEach((m) => {
    const mr = document.createElement('div');
    mr.className = 'block-row';
    mr.innerHTML = `<div class="block-info"><div><strong>${m.date}</strong><small>${m.text}</small></div></div>`;
    const delM = document.createElement('button');
    delM.type = 'button';
    delM.className = 'icon-btn';
    delM.textContent = '✓';
    delM.onclick = () => {
      planState.practiceStats.mistakes = planState.practiceStats.mistakes.filter((x) => x.id !== m.id);
      saveStudyPlan();
      renderStudyPlan();
    };
    mr.appendChild(delM);
    methodCard.appendChild(mr);
  });
  root.appendChild(methodCard);
}

function renderLibraryTab(root) {
  const vaultBanner = makeStudyBanner(
    '/assets/backlog-vault.jpg',
    'Study Library',
    'Your Personal Workbooks, Notes & Study Links',
    'Import .md / .txt guides or save PDF & workbook links to annotate right inside LectureCanvas',
  );
  vaultBanner.classList.add('study-span-full');
  root.appendChild(vaultBanner);

  const importCard = document.createElement('div');
  importCard.className = 'study-card';
  importCard.innerHTML = '<h3>Import Notes &amp; Workbooks <small>Saved locally in browser</small></h3>';

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.md,.txt,.html';
  fileInput.className = 'hidden';
  fileInput.onchange = () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'html') {
        const blobUrl = URL.createObjectURL(new Blob([content], { type: 'text/html' }));
        planState.library.links.unshift({ id: Date.now().toString(36), label: file.name, url: blobUrl });
        hooks.showToast(`Loaded HTML workbook: ${file.name}`);
      } else {
        const doc = {
          id: Date.now().toString(36),
          name: file.name,
          label: file.name.replace(/\.(md|txt)$/i, ''),
          kind: 'Note',
          content: content.slice(0, 80000),
        };
        planState.library.docs.unshift(doc);
        planState.library.selectedDocId = doc.id;
        hooks.showToast(`Imported ${file.name} to Study Library`);
      }
      saveStudyPlan();
      renderStudyPlan();
    };
    reader.readAsText(file);
  };

  const uploadBtn = document.createElement('button');
  uploadBtn.type = 'button';
  uploadBtn.className = 'btn btn-primary btn-sm';
  uploadBtn.textContent = '+ Import .md / .txt / .html File';
  uploadBtn.onclick = () => fileInput.click();
  importCard.append(fileInput, uploadBtn);

  const linkForm = document.createElement('form');
  linkForm.className = 'chapter-link-row';
  linkForm.style.marginTop = '10px';
  const lName = document.createElement('input');
  lName.type = 'text';
  lName.placeholder = 'Sheet / Playlist label...';
  const lUrl = document.createElement('input');
  lUrl.type = 'url';
  lUrl.placeholder = 'https://...';
  const lBtn = document.createElement('button');
  lBtn.type = 'submit';
  lBtn.className = 'btn btn-ghost btn-sm';
  lBtn.textContent = '+ Add Link';
  linkForm.append(lName, lUrl, lBtn);
  linkForm.onsubmit = (e) => {
    e.preventDefault();
    if (!lUrl.value.trim()) return;
    planState.library.links.unshift({
      id: Date.now().toString(36),
      label: lName.value.trim() || lUrl.value.trim(),
      url: lUrl.value.trim(),
    });
    lName.value = '';
    lUrl.value = '';
    saveStudyPlan();
    renderStudyPlan();
  };
  importCard.appendChild(linkForm);

  planState.library.links.forEach((lk) => {
    const row = document.createElement('div');
    row.className = 'block-row';
    row.innerHTML = `<div class="block-info"><div><strong>${lk.label}</strong><small>${lk.url}</small></div></div>`;
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn btn-ghost btn-sm';
    openBtn.textContent = '✎ Open';
    openBtn.onclick = () => hooks.openLocalMaterial(lk.url, lk.label);
    row.appendChild(openBtn);
    importCard.appendChild(row);
  });
  root.appendChild(importCard);

  const docsCard = document.createElement('div');
  docsCard.className = 'study-card';
  docsCard.innerHTML = `<h3>Study Guides &amp; Notes <small>${planState.library.docs.length} docs</small></h3>`;

  const pills = document.createElement('div');
  pills.className = 'study-pill-row';
  planState.library.docs.forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-chip${planState.library.selectedDocId === d.id ? ' active' : ''}`;
    btn.textContent = d.label;
    btn.onclick = () => {
      planState.library.selectedDocId = d.id;
      saveStudyPlan();
      renderStudyPlan();
    };
    pills.appendChild(btn);
  });
  docsCard.appendChild(pills);

  const selected = planState.library.docs.find((d) => d.id === planState.library.selectedDocId) || planState.library.docs[0];
  if (selected) {
    const pre = document.createElement('pre');
    pre.className = 'doc-preview-box';
    pre.textContent = selected.content;
    docsCard.appendChild(pre);

    const pinDocBtn = document.createElement('button');
    pinDocBtn.type = 'button';
    pinDocBtn.className = 'btn btn-ghost btn-sm';
    pinDocBtn.textContent = '📌 Pin Summary to Canvas';
    pinDocBtn.onclick = () => hooks.pinNoteToCanvas(selected.content.slice(0, 600));
    docsCard.appendChild(pinDocBtn);
  }
  root.appendChild(docsCard);
}

export function setStudyPlanTab(tabId) {
  planState.activeTab = tabId;
  renderStudyPlan();
}

export function renderStudyPlan() {
  updateWeeklyMini();
  document.querySelectorAll('.study-tab[data-study-tab]').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.studyTab === planState.activeTab);
  });

  if (!dom.body) return;
  dom.body.innerHTML = '';

  if (planState.activeTab === 'today') renderTodayTab(dom.body);
  else if (planState.activeTab === 'chapters') renderChaptersTab(dom.body);
  else if (planState.activeTab === 'roadmap') renderRoadmapTab(dom.body);
  else if (planState.activeTab === 'weekly') renderWeeklyTab(dom.body);
  else if (planState.activeTab === 'library' || planState.activeTab === 'backlog') renderLibraryTab(dom.body);
}

export function getStudyPlanContextSummary() {
  const track = activeTrack();
  const startedChapters = [];
  for (const [subj, list] of Object.entries(track.chapters)) {
    list.forEach((name, idx) => {
      const entry = planState.chapterProgress[`${track.id}:${subj}:${idx}`];
      if (!entry) return;
      const doneSteps = CHAPTER_STEPS.filter((s) => entry.steps?.[s.id]).map((s) => s.label);
      if (doneSteps.length) startedChapters.push(`${subj} — ${name} (${doneSteps.join(', ')})`);
    });
  }
  const weeklyDoneCount = planState.weeklyDone.filter(Boolean).length;
  const weekdayDone = track.blocks.filter((b) => planState.dailyDone[b.id]).map((b) => b.title);
  return {
    studentName: planState.profile.studentName || 'Student',
    trackLabel: track.label,
    goal: `Master ${track.label} consistently using blocks, real breaks, and Blank-Sheet Recall`,
    targetAttempt: planState.profile.targetAttempt || track.defaultTarget,
    activeWeek: planState.activeWeek,
    activeWeekTargets: track.weeks.find((w) => w.week === planState.activeWeek) || track.weeks[0],
    todayMode: planState.dayMode,
    dailyBreak: getLongBreakWindow().enabled ? getLongBreakWindow().range : null,
    todayScheduleSlots: computeTimedSlots(track.blocks).map((slot, idx) => {
      const b = track.blocks[idx];
      return `${slot.range}: ${b.title} (${b.minutes}m)`;
    }),
    todayCompletedBlocks: weekdayDone,
    weeklyProgress: `${weeklyDoneCount}/${WEEKLY_CHECKLIST_ITEMS.length} tasks completed`,
    chapterProgress: startedChapters.slice(0, 15),
  };
}

function extractYouTubeId(rawUrl) {
  const m = String(rawUrl || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

function inferSubjectClass(subjectTag = '') {
  const s = String(subjectTag).toLowerCase();
  if (s.includes('phy') || s.includes('core 1') || s.includes('cs')) return 'sq-phy';
  if (s.includes('chem') || s.includes('bio') || s.includes('core 2')) return 'sq-chem';
  if (s.includes('math') || s.includes('dsa')) return 'sq-math';
  return 'sq-rev';
}

export function getTodayScheduleOverview() {
  const track = activeTrack();
  const breakWindow = getLongBreakWindow();
  const slots = computeTimedSlots(track.blocks);
  const cards = track.blocks.map((block, idx) => {
    const slot = slots[idx];
    const videoId = extractYouTubeId(block.videoUrl);
    return {
      id: block.id,
      subjectTag: block.subjectTag,
      subjectClass: inferSubjectClass(block.subjectTag),
      title: block.videoLabel || block.title,
      subtitle: block.title,
      desc: block.desc,
      minutes: block.minutes,
      startMin: slot.startMin,
      timeRange: slot.range,
      startClock: slot.startStr,
      endClock: slot.endStr,
      isNow: slot.isNow,
      done: Boolean(planState.dailyDone[block.id]),
      videoUrl: block.videoUrl || '',
      videoId,
      thumbUrl: ytThumbFromUrl(block.videoUrl) || SUBJECT_ART[block.subjectTag] || '/assets/hero-study.jpg',
    };
  });

  const doneCount = cards.filter((c) => c.done).length;
  const breakSuffix = breakWindow.enabled ? ` • Break: ${breakWindow.range}` : '';
  return {
    dayLabel: getDynamicDayLabel(),
    badge: `${track.label} • ${doneCount}/${cards.length} done`,
    summary:
      planState.dayMode === 'dayoff'
        ? `Day-Off rhythm starting 11:00 AM with 2:00–3:30 PM Lunch/NSDR rest${breakSuffix}.`
        : planState.dayMode === 'weekend'
          ? 'Stay synced with live classes, clear tricky mistakes, and keep backlog light.'
          : `${track.label} • Tackle Block 1 hardest-first, rotate subjects & end with 15m Blank-Sheet Recall${breakSuffix}.`,
    breakWindow,
    cards,
  };
}

export function getScheduleDropdownGroups() {
  const overview = getTodayScheduleOverview();
  return [
    {
      heading: `Today • ${overview.dayLabel}`,
      items: overview.cards,
    },
    {
      heading: 'Science Study System Videos',
      items: SCHEDULE_REFERENCES.filter((r) => r.videoUrl).map((r) => ({
        subjectTag: 'Method',
        title: r.name,
        subtitle: r.rule.slice(0, 72),
        videoUrl: r.videoUrl,
        videoId: extractYouTubeId(r.videoUrl),
        thumbUrl: ytThumbFromUrl(r.videoUrl) || '/assets/hero-study.jpg',
      })),
    },
  ];
}

const FORMULA_SHEETS = [
  { id: 'phy_vectors', subject: 'Physics', title: 'Vectors & Basic Calculus', body: '$$R = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta}, \\quad \\vec{A}\\cdot\\vec{B} = AB\\cos\\theta$$\n$$\\frac{d}{dx}(x^n) = nx^{n-1}, \\quad \\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$$' },
  { id: 'phy_kinematics', subject: 'Physics', title: 'Kinematics & Projectile Motion', body: '$$v = u + at, \\quad s = ut + \\frac{1}{2}at^2, \\quad T = \\frac{2u\\sin\\theta}{g}, \\quad R = \\frac{u^2\\sin 2\\theta}{g}$$' },
  { id: 'chem_mole', subject: 'Chemistry', title: 'Mole Concept & Molarity', body: '$$n = \\frac{w}{M} = \\frac{N}{N_A} = \\frac{V_{\\text{STP}}}{22.4\\text{ L}}, \\quad M_1V_1 = M_2V_2$$' },
  { id: 'math_basic', subject: 'Maths', title: 'Logs, Modulus & Quadratic', body: '$$\\log_b a = \\frac{\\ln a}{\\ln b}, \\quad x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$' },
  { id: 'math_straight', subject: 'Maths', title: 'Straight Lines Distance & Slope', body: '$$d = \\frac{|Ax_1 + By_1 + C|}{\\sqrt{A^2 + B^2}}, \\quad \\tan\\alpha = \\left|\\frac{m_1 - m_2}{1 + m_1 m_2}\\right|$$' },
];

export function getFormulaSheets() {
  return FORMULA_SHEETS;
}

export function getCommandPaletteData() {
  const track = activeTrack();
  const chapters = [];
  Object.entries(track.chapters).forEach(([subject, list]) => {
    list.forEach((title, idx) => {
      const entry = getChapterEntry(subject, idx);
      chapters.push({ subject, idx, title, url: entry.url || '' });
    });
  });
  const docs = (planState.library.docs || []).map((d) => ({ name: d.label, id: d.id, kind: 'Guide' }));
  const links = (planState.library.links || []).map((l) => ({ name: l.label, url: l.url, kind: 'Workbook' }));
  return { chapters, backlogHtml: links, backlogMd: docs, formulas: FORMULA_SHEETS };
}

export function initStudyPlan({
  openVideoUrl,
  openLocalMaterial,
  pinNoteToCanvas,
  showToast,
  onChange,
  onTimerTick,
  onBlockEvent,
  onOpenOnboarding,
}) {
  hooks = {
    openVideoUrl,
    openLocalMaterial,
    pinNoteToCanvas,
    showToast,
    onChange: onChange || (() => {}),
    onTimerTick: onTimerTick || (() => {}),
    onBlockEvent: onBlockEvent || (() => {}),
    onOpenOnboarding: onOpenOnboarding || (() => {}),
  };
  loadStudyPlan();

  document.querySelectorAll('.study-tab[data-study-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      planState.activeTab = tab.dataset.studyTab;
      renderStudyPlan();
    });
  });

  renderStudyPlan();
}
