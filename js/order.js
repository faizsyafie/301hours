// Study order: which topic to study first, second, ... for a level.
//
// Modes, stored per level in settings.studyOrder[level] = { mode, ids, start }:
//   guide       a published order (Level II: 300hours.com), with suggested
//               hours, a 26-week timeline and the reason for each step
//   curriculum  the curriculum's topic order
//   custom      your own order (ids)
//   off         no order; the app falls back to analyst picks
// A topic counts as finished once all its modules are ticked. The first
// unfinished topic is "now"; the dashboard, Study page and auto-plan follow it.
import { store, save } from './store.js';
import { currentLevel, levelTopics, levelSessions, stats, DAY } from './model.js';
import { startOfDay } from './util.js';

export const GUIDES = {
  2: {
    name: '300HOURS',
    source: '300hours.com · Best CFA Level 2 Study Order',
    url: 'https://300hours.com/cfa-level-2-study-order/',
    weeks: 26,
    steps: [
      { id: 'l2-fsa', hours: [40, 50], weeks: [1, 4], why: 'High weight, highly technical (pensions, intercorporate). Builds the base for Equity.' },
      { id: 'l2-fi', hours: [40, 50], weeks: [5, 8], why: 'High weight. Introduces the binomial trees you need for Derivatives.' },
      { id: 'l2-quant', hours: [20, 25], weeks: [9, 10], why: 'Regression and time series support Equity and Portfolio Management.' },
      { id: 'l2-equity', hours: [45, 55], weeks: [11, 15], why: 'Largest topic by content. Applies your FSA knowledge.' },
      { id: 'l2-pm', hours: [30, 40], weeks: [16, 18], why: 'High weight. Uses the multiple regression from Quant.' },
      { id: 'l2-deriv', hours: [20, 25], weeks: [19, 20], why: 'Builds on the binomial trees from Fixed Income. Go for the low-hanging fruit.' },
      { id: 'l2-alts', hours: [20, 25], weeks: [21, 21], why: 'Often overlooked, but not very technical: real estate and private equity.' },
      { id: 'l2-corp', hours: [20, 25], weeks: [22, 22], why: 'Overlaps with Level I, so it moves quickly.' },
      { id: 'l2-econ', hours: [15, 20], weeks: [23, 23], why: 'Mostly FX, and overlaps with Level I.' },
      { id: 'l2-ethics', hours: [35, 45], weeks: [20, 26], why: 'Best retention last: light review weeks 20–23, intensive 24–26. Little and often (20–30 min a day) works best.' },
    ],
    // Not a topic: the last weeks also go on full mock exams.
    mocks: { hours: [25, 35], weeks: [24, 26], why: '4–6 full mocks under exam conditions to find weak spots.' },
  },
};

export const MODES = {
  guide: 'GUIDE',
  curriculum: 'CURRICULUM',
  custom: 'CUSTOM',
  off: 'OFF',
};

function conf(level) {
  return (store.doc.settings.studyOrder || {})[level] || {};
}

export function orderMode(level = currentLevel()) {
  const mode = conf(level).mode || (GUIDES[level] ? 'guide' : 'off');
  return mode === 'guide' && !GUIDES[level] ? 'curriculum' : mode;
}

function setConf(level, patch) {
  const s = store.doc.settings;
  s.studyOrder = { ...(s.studyOrder || {}), [level]: { ...conf(level), ...patch } };
  s.u = Date.now();
  save();
}

export function setOrderMode(mode, level = currentLevel()) {
  // Switching to custom starts from whatever order is showing now.
  const patch = { mode };
  if (mode === 'custom' && !(conf(level).ids || []).length) patch.ids = orderedIds(level);
  setConf(level, patch);
}

export function moveInOrder(id, dir, level = currentLevel()) {
  const ids = orderedIds(level);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  setConf(level, { mode: 'custom', ids });
}

// Topic ids in study order. Topics the order doesn't know (added by you, or a
// different pathway) go at the end in curriculum order.
function orderedIds(level, mode = orderMode(level)) {
  const topics = levelTopics(level).slice().sort((a, b) => (a.o ?? 0) - (b.o ?? 0));
  const known = new Set(topics.map((t) => t.id));
  let head = [];
  if (mode === 'guide') head = GUIDES[level].steps.map((s) => s.id);
  else if (mode === 'custom') head = conf(level).ids || [];
  head = head.filter((id) => known.has(id));
  const seen = new Set(head);
  return [...head, ...topics.filter((t) => !seen.has(t.id)).map((t) => t.id)];
}

// When the plan starts: the date you set, else your first session at this
// level, else today.
function planStart(level) {
  if (conf(level).start) return startOfDay(new Date(conf(level).start + 'T00:00').getTime());
  const first = levelSessions(level).reduce((m, s) => Math.min(m, s.start), Infinity);
  return startOfDay(Number.isFinite(first) ? first : Date.now());
}

// The full order for a level: one row per topic, plus the guide's timeline
// squeezed or stretched to fit between the plan start and exam day.
export function studyOrder(level = currentLevel()) {
  const mode = orderMode(level);
  if (mode === 'off') return null;
  const guide = mode === 'guide' ? GUIDES[level] : null;
  const st = stats(level);
  const byId = new Map(st.topics.map((t) => [t.topic.id, t]));
  const today = startOfDay(Date.now());

  let timeline = null;
  const { examDate } = store.doc.settings;
  if (guide && examDate) {
    const exam = startOfDay(new Date(examDate + 'T00:00').getTime());
    const start = Math.min(planStart(level), exam - 7 * DAY);
    const weekMs = (exam - start) / guide.weeks;
    const at = (week) => startOfDay(start + week * weekMs);
    timeline = { start, exam, weekMs, at, weeks: Math.round((exam - start) / (7 * DAY)) };
  }

  let nowFound = false;
  const rows = orderedIds(level, mode).map((id, i) => {
    const t = byId.get(id);
    const step = guide?.steps.find((s) => s.id === id) || null;
    const finished = t.total > 0 && t.done === t.total;
    let status = finished ? 'done' : 'later';
    if (!finished && !nowFound) { status = 'now'; nowFound = true; }
    const from = timeline && step ? timeline.at(step.weeks[0] - 1) : null;
    const due = timeline && step ? timeline.at(step.weeks[1]) : null;
    return { n: i + 1, id, topic: t.topic, ticker: t.ticker, sec: t.sec, done: t.done, total: t.total, step, status, from, due, late: !finished && due !== null && today > due };
  });
  const next = rows.find((r) => r.status === 'later');
  if (next) next.status = 'next';
  const mocks = guide?.mocks ? { ...guide.mocks, from: timeline ? timeline.at(guide.mocks.weeks[0] - 1) : null, due: timeline?.exam ?? null } : null;
  return { mode, guide, rows, now: rows.find((r) => r.status === 'now') || null, timeline, mocks };
}

// The topic to study now, or null (order off, or everything finished).
export function nowInOrder(level = currentLevel()) {
  const o = studyOrder(level);
  return o?.now ? { ...o.now, of: o.rows.length } : null;
}

export function setPlanStart(date, level = currentLevel()) {
  setConf(level, { start: date || '' });
}
