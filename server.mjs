import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PORT = Number(process.env.PORT) || 4174;
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const videoContextCache = new Map();
const rateLimitBuckets = new Map();

function checkRateLimit(req, bucket, limitPerMin = 30) {
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = rateLimitBuckets.get(key);
  if (!entry || now - entry.windowStart >= 60_000) {
    rateLimitBuckets.set(key, { windowStart: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limitPerMin;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, limitBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/\u00a0/g, ' ');
}

function extractBalancedJson(source, marker) {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf('{', idx + marker.length);
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function parseJson3Transcript(json) {
  const events = Array.isArray(json?.events) ? json.events : [];
  const items = [];
  for (const ev of events) {
    if (!Array.isArray(ev.segs)) continue;
    const text = decodeHtmlEntities(ev.segs.map((s) => s.utf8 || '').join(''))
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) continue;
    items.push({
      time: Math.floor((ev.tStartMs || 0) / 1000),
      text,
    });
  }
  return items;
}

function parseXmlTranscript(xml) {
  const items = [];
  const re = /<text start="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const time = Math.floor(parseFloat(m[1]) || 0);
    const text = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
    if (text) items.push({ time, text });
  }
  return items;
}

function parseVttTranscript(vtt) {
  const items = [];
  const blocks = vtt.replace(/\r/g, '').split('\n\n');
  for (const block of blocks) {
    const lines = block.split('\n').filter(Boolean);
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;
    const m = lines[timeLineIdx].match(/(\d+:)?(\d{2}):(\d{2})/);
    if (!m) continue;
    const hrs = m[1] ? parseInt(m[1], 10) : 0;
    const mins = parseInt(m[2], 10);
    const secs = parseInt(m[3], 10);
    const time = hrs * 3600 + mins * 60 + secs;
    const text = decodeHtmlEntities(lines.slice(timeLineIdx + 1).join(' ').replace(/<[^>]+>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
    if (text) items.push({ time, text });
  }
  return items;
}

async function fetchTranscriptFromTracks(tracks, headers) {
  if (!Array.isArray(tracks) || !tracks.length) return [];
  const ordered = [...tracks].sort((a, b) => {
    const aEn = (a.languageCode || '').startsWith('en') ? 0 : 1;
    const bEn = (b.languageCode || '').startsWith('en') ? 0 : 1;
    if (aEn !== bEn) return aEn - bEn;
    const aManual = a.kind === 'asr' ? 1 : 0;
    const bManual = b.kind === 'asr' ? 1 : 0;
    return aManual - bManual;
  });

  for (const track of ordered.slice(0, 3)) {
    try {
      const base = track.baseUrl;
      if (!base) continue;
      const json3Res = await fetch(`${base}&fmt=json3`, { headers });
      if (json3Res.ok) {
        const body = await json3Res.text();
        if (body.trim().startsWith('{')) {
          const parsed = parseJson3Transcript(JSON.parse(body));
          if (parsed.length) return parsed;
        }
      }
      const vttRes = await fetch(`${base}&fmt=vtt`, { headers });
      if (vttRes.ok) {
        const vttText = await vttRes.text();
        const parsed = parseVttTranscript(vttText);
        if (parsed.length) return parsed;
      }
      const xmlRes = await fetch(base, { headers });
      if (xmlRes.ok) {
        const xmlText = await xmlRes.text();
        const parsed = parseXmlTranscript(xmlText);
        if (parsed.length) return parsed;
      }
    } catch {
      // try next caption track
    }
  }
  return [];
}

async function fetchYouTubeContext(videoId) {
  if (videoContextCache.has(videoId)) {
    return videoContextCache.get(videoId);
  }

  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
  };

  let title = '';
  let author = '';
  let description = '';
  let durationSeconds = 0;
  let transcript = [];

  try {
    const watchRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, { headers });
    if (watchRes.ok) {
      const html = await watchRes.text();
      const playerResp =
        extractBalancedJson(html, 'var ytInitialPlayerResponse =') ||
        extractBalancedJson(html, 'ytInitialPlayerResponse =');
      if (playerResp) {
        const vd = playerResp.videoDetails || {};
        title = vd.title || '';
        author = vd.author || '';
        description = vd.shortDescription || '';
        durationSeconds = Number(vd.lengthSeconds) || 0;
        const tracks = playerResp.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        transcript = await fetchTranscriptFromTracks(tracks, headers);
      }
    }
  } catch {
    // fallback to oEmbed
  }

  if (!transcript.length) {
    try {
      const innertubeRes = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': headers['User-Agent'] },
        body: JSON.stringify({
          videoId,
          context: {
            client: {
              clientName: 'ANDROID',
              clientVersion: '19.09.37',
              androidSdkVersion: 30,
              hl: 'en',
              gl: 'US',
            },
          },
        }),
      });
      if (innertubeRes.ok) {
        const playerJson = await innertubeRes.json();
        const vd = playerJson?.videoDetails || {};
        if (!title && vd.title) title = vd.title;
        if (!author && vd.author) author = vd.author;
        if (!description && vd.shortDescription) description = vd.shortDescription;
        if (!durationSeconds && vd.lengthSeconds) durationSeconds = Number(vd.lengthSeconds) || 0;
        const tracks = playerJson?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        transcript = await fetchTranscriptFromTracks(tracks, headers);
      }
    } catch {
      // ignore
    }
  }

  if (!title) {
    try {
      const oe = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      );
      if (oe.ok) {
        const data = await oe.json();
        title = data.title || '';
        author = data.author_name || '';
      }
    } catch {
      // ignore
    }
  }

  const result = {
    videoId,
    title: title || `YouTube Lecture (${videoId})`,
    author,
    description: description.slice(0, 2000),
    durationSeconds,
    transcript: transcript.slice(0, 1500),
  };
  videoContextCache.set(videoId, result);
  return result;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function selectTranscriptWindow(transcript, currentTime) {
  if (!Array.isArray(transcript) || !transcript.length) return '';
  if (transcript.length <= 160) {
    return transcript.map((t) => `[${formatTime(t.time)}] ${t.text}`).join('\n');
  }

  const t = Number(currentTime) || 0;
  const start = Math.max(0, t - 420);
  const end = t + 180;
  const nearby = transcript.filter((x) => x.time >= start && x.time <= end);
  const sampled = [];
  const step = Math.max(1, Math.floor(transcript.length / 80));
  for (let i = 0; i < transcript.length; i += step) {
    sampled.push(transcript[i]);
  }
  const merged = new Map();
  for (const item of [...sampled, ...nearby]) {
    merged.set(`${item.time}:${item.text}`, item);
  }
  return [...merged.values()]
    .sort((a, b) => a.time - b.time)
    .slice(0, 220)
    .map((x) => `[${formatTime(x.time)}] ${x.text}`)
    .join('\n');
}

function buildSystemPrompt(ctx) {
  const currentTime = Number(ctx.currentTime) || 0;
  const questions = Array.isArray(ctx.questions) ? ctx.questions : [];
  const textBoxes = Array.isArray(ctx.textBoxes) ? ctx.textBoxes : [];
  const sp = ctx.studyPlan || null;
  const studentName = (sp?.studentName || 'Student').trim();
  const trackLabel = sp?.trackLabel || 'Self-Study Track';

  const qLines = questions.length
    ? questions
        .map((q) => `- [${q.resolved ? 'Resolved' : 'Open'}] [${formatTime(q.time)}] ${q.text}`)
        .join('\n')
    : '(None recorded yet)';

  const boxLines = textBoxes.length
    ? textBoxes
        .filter((b) => b.text && b.text.trim())
        .map((b) => {
          const ts = b.time !== null && b.time !== undefined ? `[${formatTime(b.time)}] ` : '';
          return `- (Page ${b.page || 1}) ${ts}${b.text.trim()}`;
        })
        .join('\n') || '(None)'
    : '(None)';

  const transcriptText = selectTranscriptWindow(ctx.transcript || [], currentTime);
  const studyPlanText = sp
    ? [
        `=== STUDENT STUDY PLAN (${trackLabel}) ===`,
        `Student: ${studentName} | Target: ${sp.targetAttempt || 'Exam Readiness'}`,
        `Goal: ${sp.goal || 'Stay consistent with daily study blocks & active recall'}`,
        sp.activeWeekTargets
          ? `Active Week ${sp.activeWeek} Focus: ${Object.values(sp.activeWeekTargets).filter(Boolean).join(' • ')}`
          : '',
        `Today (${sp.todayMode}): completed = ${sp.todayCompletedBlocks?.length ? sp.todayCompletedBlocks.join(', ') : 'None yet'}`,
        `Weekly Checklist: ${sp.weeklyProgress || 'Not started'}`,
        sp.chapterProgress?.length
          ? `Chapters Started:\n${sp.chapterProgress.map((c) => `- ${c}`).join('\n')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return [
    `You are an engaging, practical English AI Study Tutor and Schedule Mentor inside LectureCanvas.`,
    `The current student's name is "${studentName}" (${trackLabel}). Keep your tone warm, natural, and conversational — avoid stiff greetings ("Good morning/evening") and do NOT repeat their name in every sentence.`,
    `Link what they're studying now to upcoming exams, apply evidence-backed study habits (hardest-first, subject rotation, blank-sheet recall, hydration, 10m real breaks, light pre-sleep review + morning recall), and reference timestamps like [02:14] whenever helpful.`,
    `Your replies may be read aloud by the Voice Coach, so write crisp spoken English alongside clean LaTeX (\`$$...$$\` / \`$...$\`) for formulas.`,
    '',
    studyPlanText,
    '=== CURRENT VIDEO ===',
    `Title: ${ctx.videoTitle || 'Untitled Lecture'}`,
    ctx.author ? `Channel / Author: ${ctx.author}` : '',
    ctx.videoId ? `YouTube URL: https://www.youtube.com/watch?v=${ctx.videoId}` : 'No video loaded yet',
    `Current Playback Position: [${formatTime(currentTime)}]`,
    ctx.duration ? `Duration: ${formatTime(ctx.duration)}` : '',
    ctx.description ? `Description: ${ctx.description.slice(0, 800)}` : '',
    '',
    "=== STUDENT'S SAVED QUESTIONS & DOUBTS ===",
    qLines,
    '',
    "=== STUDENT'S ON-SCREEN CANVAS NOTES ===",
    boxLines,
    '',
    '=== VIDEO TRANSCRIPT / CAPTIONS ===',
    transcriptText || '(Transcript unavailable for this video — rely on title, description, questions, and notes.)',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildLocalFallbackReply(userMessage, ctx) {
  const msg = (userMessage || '').toLowerCase();
  const currentTime = Number(ctx.currentTime) || 0;
  const questions = Array.isArray(ctx.questions) ? ctx.questions : [];
  const textBoxes = (Array.isArray(ctx.textBoxes) ? ctx.textBoxes : []).filter((b) => b.text?.trim());
  const transcript = Array.isArray(ctx.transcript) ? ctx.transcript : [];
  const sp = ctx.studyPlan || null;

  const parts = [];
  if (/(today|plan|schedule|tip|prep|future|what should i do|study|roadmap)/i.test(msg) && sp) {
    const slots = Array.isArray(sp.todayScheduleSlots) ? sp.todayScheduleSlots : [];
    const pending = slots.filter((s) => (typeof s === 'string' ? true : !s.done));
    parts.push(`Here's your lineup for today (${sp.todayMode || 'Daily Plan'}):`);
    if (pending.length) {
      parts.push(
        pending
          .map((s) => (typeof s === 'string' ? `- ${s}` : `- **${s.title}** (${s.timeRange}): ${s.desc}`))
          .join('\n'),
      );
    } else {
      parts.push('- All scheduled blocks for today are marked complete!');
    }
    if (sp.dailyBreak) parts.push(`- **Protected Break:** ${sp.dailyBreak}`);
    parts.push(
      `\n**Smart Study Tip:** Tackle your hardest block first while fresh, keep water at your desk, end each block with 15 minutes of Blank-Sheet Recall on the canvas, and review mistakes on Day 1, Day 7, and Day 15.`,
    );
  } else {
    parts.push(`**Session:** ${ctx.videoTitle || 'Study Canvas'}${ctx.videoId ? ` (at [${formatTime(currentTime)}])` : ''}`);
  }

  if (questions.length) {
    const openQs = questions.filter((q) => !q.resolved);
    parts.push(
      `\n**Your Saved Questions (${openQs.length} open / ${questions.length} total):**\n` +
        questions
          .slice(0, 8)
          .map((q) => `- [${formatTime(q.time)}] (${q.resolved ? 'Resolved' : 'Open'}) ${q.text}`)
          .join('\n'),
    );
  } else {
    parts.push('\n**Your Saved Questions:** None added yet.');
  }

  if (textBoxes.length) {
    parts.push(
      `\n**On-Screen Notes (${textBoxes.length}):**\n` +
        textBoxes
          .slice(0, 6)
          .map((b) => `- (Page ${b.page || 1}${b.time != null ? `, [${formatTime(b.time)}]` : ''}) ${b.text.trim()}`)
          .join('\n'),
    );
  }

  if (transcript.length) {
    const keywords = msg
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !['what', 'this', 'that', 'with', 'about', 'from', 'explain', 'video', 'questions', 'question', 'lecture'].includes(w));

    let matches = [];
    if (keywords.length) {
      matches = transcript
        .filter((item) => keywords.some((kw) => item.text.toLowerCase().includes(kw)))
        .slice(0, 5);
    }
    if (!matches.length) {
      matches = transcript.filter((x) => Math.abs(x.time - currentTime) <= 90).slice(0, 6);
    }
    if (matches.length) {
      parts.push(
        '\n**Relevant Lecture Excerpts:**\n' +
          matches.map((m) => `- [${formatTime(m.time)}] "${m.text}"`).join('\n'),
      );
    }
  } else {
    parts.push('\n*(Note: Captions were not available for this video, so summary uses your saved notes & plan.)*');
  }

  parts.push('\n*(Local Mode active — add your own Gemini/OpenAI/Groq API key or switch to Pro Hosted AI in ⚙️ Settings for live tutoring.)*');
  return parts.join('\n');
}

async function callGeminiSingle({ apiKey, model, systemPrompt, messages }) {
  const chosenModel = (model || 'gemini-3.5-flash-lite').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4 },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error?.message || `Gemini API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text) throw new Error('Empty response from Gemini API.');
  return text;
}

async function callGemini({ apiKey, model, systemPrompt, messages }) {
  const primary = (model || 'gemini-3.5-flash-lite').trim();
  const candidates = Array.from(
    new Set([
      primary === 'gemini-2.5-flash' || primary === 'gemini-2.0-flash' ? 'gemini-3.5-flash-lite' : primary,
      'gemini-3.5-flash-lite',
      'gemma-4-26b-a4b-it',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
    ]),
  );

  let lastErr;
  for (const candidate of candidates) {
    try {
      return await callGeminiSingle({ apiKey, model: candidate, systemPrompt, messages });
    } catch (err) {
      lastErr = err;
      const isTransientOrModel =
        err.status === 429 ||
        err.status === 503 ||
        err.status === 404 ||
        /high demand|overloaded|try again|unavailable|quota|rate|not found|no longer available/i.test(
          err.message || '',
        );
      if (!isTransientOrModel) throw err;
    }
  }
  throw lastErr;
}

async function callOpenAICompatibleSingle({ apiKey, model, baseUrl, systemPrompt, messages }) {
  const root = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const url = `${root}/chat/completions`;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: (model || 'gpt-4o-mini').trim(),
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error?.message || `Chat API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const text = data?.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Empty response from chat API.');
  return text;
}

async function callOpenAICompatible({ apiKey, model, baseUrl, systemPrompt, messages }) {
  const root = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const primary = (model || 'gpt-4o-mini').trim();
  const isOpenRouter = root.includes('openrouter.ai');
  const candidates = isOpenRouter
    ? Array.from(new Set([primary, 'openrouter/free', 'google/gemma-4-26b-a4b-it:free']))
    : [primary];

  let lastErr;
  for (const candidate of candidates) {
    try {
      return await callOpenAICompatibleSingle({
        apiKey,
        model: candidate,
        baseUrl: root,
        systemPrompt,
        messages,
      });
    } catch (err) {
      lastErr = err;
      const isTransient =
        err.status === 429 ||
        err.status === 503 ||
        /high demand|overloaded|rate|quota|temporarily/i.test(err.message || '');
      if (!isTransient) throw err;
    }
  }
  throw lastErr;
}

async function handleApi(req, res, reqUrl) {
  if (reqUrl.pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, edition: 'public', version: '1.0.0' });
    return true;
  }

  if (reqUrl.pathname === '/api/chat/capabilities' && req.method === 'GET') {
    sendJson(res, 200, {
      hasGeminiEnvKey: Boolean(process.env.GEMINI_API_KEY),
      hasOpenAIEnvKey: Boolean(process.env.OPENAI_API_KEY),
      edition: 'public',
    });
    return true;
  }

  if (reqUrl.pathname === '/api/video-context' && req.method === 'GET') {
    if (!checkRateLimit(req, 'video', 45)) {
      sendJson(res, 429, { error: 'Rate limit reached — please wait a moment.' });
      return true;
    }
    const videoId = reqUrl.searchParams.get('videoId') || '';
    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      sendJson(res, 400, { error: 'Invalid videoId' });
      return true;
    }
    const ctx = await fetchYouTubeContext(videoId);
    sendJson(res, 200, ctx);
    return true;
  }

  if (reqUrl.pathname === '/api/chat' && req.method === 'POST') {
    if (!checkRateLimit(req, 'chat', 25)) {
      sendJson(res, 429, { error: 'Too many chat requests — please wait a minute.' });
      return true;
    }
    try {
      const body = await readJsonBody(req);
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const context = body.context || {};
      const provider = body.provider || 'auto';
      const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

      const rawKey = (body.apiKey || '').trim();
      const geminiKey =
        (rawKey && (provider === 'gemini' || (provider === 'auto' && rawKey.startsWith('AIza')))
          ? rawKey
          : '') ||
        process.env.GEMINI_API_KEY ||
        '';
      const openaiKey =
        (rawKey &&
        (provider === 'openai' ||
          (provider === 'auto' && !rawKey.startsWith('AIza')))
          ? rawKey
          : '') ||
        process.env.OPENAI_API_KEY ||
        '';

      const systemPrompt = buildSystemPrompt(context);

      if (provider === 'local') {
        sendJson(res, 200, { reply: buildLocalFallbackReply(lastUser, context), mode: 'local' });
        return true;
      }

      if (provider === 'ollama') {
        const reply = await callOpenAICompatible({
          apiKey: '',
          model: body.model || 'llama3.2',
          baseUrl: body.baseUrl || 'http://127.0.0.1:11434/v1',
          systemPrompt,
          messages,
        });
        sendJson(res, 200, { reply, mode: 'ollama' });
        return true;
      }

      if (provider === 'gemini' || (provider === 'auto' && geminiKey && !openaiKey)) {
        if (!geminiKey) {
          sendJson(res, 200, { reply: buildLocalFallbackReply(lastUser, context), mode: 'local' });
          return true;
        }
        const reply = await callGemini({
          apiKey: geminiKey,
          model: body.model || 'gemini-3.5-flash-lite',
          systemPrompt,
          messages,
        });
        sendJson(res, 200, { reply, mode: 'gemini' });
        return true;
      }

      if (provider === 'openai' || (provider === 'auto' && openaiKey)) {
        if (!openaiKey && !body.baseUrl) {
          sendJson(res, 200, { reply: buildLocalFallbackReply(lastUser, context), mode: 'local' });
          return true;
        }
        let resolvedBase = (body.baseUrl || '').trim();
        let resolvedModel = (body.model || '').trim();
        if (!resolvedBase) {
          if (openaiKey.startsWith('sk-or-v1-')) {
            resolvedBase = 'https://openrouter.ai/api/v1';
            if (!resolvedModel || resolvedModel === 'gpt-4o-mini') {
              resolvedModel = 'openrouter/free';
            }
          } else if (openaiKey.startsWith('gsk_')) {
            resolvedBase = 'https://api.groq.com/openai/v1';
            if (!resolvedModel || resolvedModel === 'gpt-4o-mini') {
              resolvedModel = 'llama-3.3-70b-versatile';
            }
          } else {
            resolvedBase = 'https://api.openai.com/v1';
          }
        }
        const reply = await callOpenAICompatible({
          apiKey: openaiKey,
          model: resolvedModel || 'gpt-4o-mini',
          baseUrl: resolvedBase,
          systemPrompt,
          messages,
        });
        sendJson(res, 200, { reply, mode: 'openai' });
        return true;
      }

      sendJson(res, 200, { reply: buildLocalFallbackReply(lastUser, context), mode: 'local' });
      return true;
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Chat request failed' });
      return true;
    }
  }

  return false;
}

const PUBLIC_ROOT_FILES = new Set([
  'index.html',
  'app.js',
  'studyPlan.js',
  'voiceCoach.js',
  'scheduleVisualizer.js',
  'styles.css',
]);

const PUBLIC_DIR_PREFIXES = ['assets/', 'node_modules/katex/dist/'];

function isPublicStaticPath(relPath) {
  const clean = relPath.replace(/^\/+/, '');
  if (!clean || clean.includes('..')) return false;
  if (clean.split('/').some((seg) => seg.startsWith('.'))) return false;
  if (PUBLIC_ROOT_FILES.has(clean)) return true;
  return PUBLIC_DIR_PREFIXES.some((prefix) => clean.startsWith(prefix));
}

function resolvePublicBaseUrl(req, port) {
  const envUrl = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  const protoHeader = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const proto = protoHeader || 'http';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${port}`)
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

const FAVICON_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">` +
  `<rect width="24" height="24" rx="6" fill="#0b0d14"/>` +
  `<path d="M12 3L4.5 13.5H11L9.5 21L19.5 10.5H13L12 3Z" fill="#f59e0b"/>` +
  `<circle cx="18.5" cy="5.5" r="2" fill="#2dd4bf"/></svg>`;

function startServer(port) {
  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    if (reqUrl.pathname === '/robots.txt') {
      const base = resolvePublicBaseUrl(req, port);
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
      return;
    }

    if (reqUrl.pathname === '/sitemap.xml') {
      const base = resolvePublicBaseUrl(req, port);
      const today = new Date().toISOString().slice(0, 10);
      res.writeHead(200, {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url>\n    <loc>${base}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n` +
          `</urlset>\n`,
      );
      return;
    }

    if (reqUrl.pathname === '/favicon.ico') {
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(FAVICON_SVG);
      return;
    }

    if (reqUrl.pathname.startsWith('/api/')) {
      const handled = await handleApi(req, res, reqUrl);
      if (handled) return;
      sendJson(res, 404, { error: 'Unknown API route' });
      return;
    }

    let relPath = '/';
    try {
      relPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      res.writeHead(400);
      res.end('Bad request');
      return;
    }
    if (relPath === '/') relPath = '/index.html';

    const cleanPosix = path.posix.normalize(relPath).replace(/^\/+/, '');
    if (!isPublicStaticPath(cleanPosix)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const filePath = path.resolve(__dirname, cleanPosix);
    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(err.code === 'ENOENT' ? 404 : 500);
        res.end(err.code === 'ENOENT' ? 'Not found' : 'Internal server error');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const cacheControl =
        cleanPosix.startsWith('assets/') || cleanPosix.startsWith('node_modules/')
          ? 'public, max-age=86400'
          : 'no-cache';
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': cacheControl,
      });
      res.end(data);
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      startServer(port + 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });

  server.listen(port, HOST, () => {
    console.log(`LectureCanvas Public Studio running at http://localhost:${port}`);
  });
}

startServer(DEFAULT_PORT);
