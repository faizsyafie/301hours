import { store, save, subscribe } from './store.js';
import { setTopic } from './timer.js';
import { stats, currentLevel, tickerOf } from './model.js';
import { PATHWAYS, moduleMeta } from './curriculum.js';
import { analystRatings } from './ratings.js';
import { revOf, onDoneChange, STAGE_LABEL, act as reviewAct } from './reviews.js';
import { cardsFor, openCardManager } from './cards.js';
import { esc, uid, hours, shortDate } from './util.js';
import { ask, confirmBox, panel } from './dialog.js';
import { studyOrder, setOrderMode, moveInOrder, setPlanStart, GUIDES, MODES } from './order.js';

const OPEN_KEY = '301hours:openTopics';
const ORDER_KEY = '301hours:orderOpen';
const ROMAN = { 1: 'I', 2: 'II', 3: 'III' };

function openSet() {
  try { return new Set(JSON.parse(localStorage.getItem(OPEN_KEY)) || []); } catch { return new Set(); }
}

function rememberOpen(set) {
  try { localStorage.setItem(OPEN_KEY, JSON.stringify([...set])); } catch { /* ignore */ }
}

function findTopic(id) {
  return store.doc.topics.find((t) => t.id === id);
}

function touch(obj) {
  obj.u = Date.now();
}

// Wrap-up notes saved on study sessions, newest first.
function notesFor(topicId, itemId) {
  return store.doc.sessions
    .filter((s) => !s.deleted && s.topicId === topicId && (itemId === undefined || s.itemId === itemId) && (s.note || s.focus))
    .sort((a, b) => b.start - a.start);
}

function showNotes(title, list) {
  const items = store.doc.topics.flatMap((t) => t.items);
  panel(title, `<ul class="notes-list">${list.map((s) => `
    <li><div class="muted small">${shortDate(s.start).toUpperCase()} · ${Math.round(s.sec / 60)} MIN${s.focus ? ` · FOCUS ${'●'.repeat(s.focus)}${'○'.repeat(5 - s.focus)}` : ''}${s.itemId && title.startsWith('NOTES ·') ? ` · ${esc(items.find((i) => i.id === s.itemId)?.name || '')}` : ''}</div>
    <div>${esc(s.note || '—')}</div></li>`).join('')}</ul>`);
}

// Module items done (from the learning platform's "x / y Module Items").
function partsDone(item, meta) {
  return item.done ? meta.parts : Math.min(item.parts || 0, meta.parts - 1);
}

// Practice questions answered, from Earnings reports and block wrap-ups.
function answered(filter) {
  return (store.doc.scores || []).filter((r) => !r.deleted && filter(r)).reduce((a, r) => a + (r.total || 0), 0);
}

function topicMeta(topic) {
  const items = topic.items.filter((i) => !i.deleted).map((i) => [i, moduleMeta(i.id)]).filter(([, m]) => m);
  if (!items.length) return '';
  const parts = items.reduce((a, [, m]) => a + m.parts, 0);
  const done = items.reduce((a, [i, m]) => a + partsDone(i, m), 0);
  const qs = items.reduce((a, [, m]) => a + m.questions, 0);
  const qa = answered((r) => r.topicId === topic.id);
  return `<p class="topic-meta muted small">MODULE ITEMS <b>${done}/${parts}</b> · QUESTIONS ANSWERED <b>${qa}/${qs}</b></p>`;
}

function moduleProgress(topic, item) {
  const meta = moduleMeta(item.id);
  if (!meta) return '';
  const pd = partsDone(item, meta);
  const qa = answered((r) => r.itemId === item.id);
  return `<span class="parts" title="Module items done">
      <button type="button" class="icon" data-act="part-dec" title="One item less" ${pd <= 0 ? 'disabled' : ''}>−</button><span class="num">${pd}/${meta.parts}</span><button type="button" class="icon" data-act="part-inc" title="One more item done" ${pd >= meta.parts ? 'disabled' : ''}>+</button>
    </span>
    <span class="qs num" title="Practice questions answered for this module (log them in Earnings or the block wrap-up)">${meta.questions ? `Q ${qa}/${meta.questions}` : ''}</span>`;
}

function revBadge(topic, item) {
  const rev = revOf(item);
  if (!rev) return '';
  if (rev.due === null) return '<span class="rev matured" title="Reviewed after 1, 7 and 30 days">✓ MATURED</span>';
  if (rev.due < Date.now() + 0) {
    return `<button type="button" class="rev due" data-review="${esc(topic.id)}|${esc(item.id)}" title="Mark the ${STAGE_LABEL[rev.stage]} review as done">● ${STAGE_LABEL[rev.stage]} REVIEW DUE · DONE?</button>`;
  }
  return `<span class="rev" title="Next review">${STAGE_LABEL[rev.stage]} REVIEW ${shortDate(rev.due).toUpperCase()}</span>`;
}

const fmtDay = (ts) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }).toUpperCase();
const range = ([a, b]) => (a === b ? `${a}` : `${a}–${b}`);
const iso = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function orderOpen() {
  try { return localStorage.getItem(ORDER_KEY) !== '0'; } catch { return true; }
}

// The study order roadmap at the top of the Topics page.
function orderPanel(level, order) {
  const modes = Object.entries(MODES).filter(([k]) => k !== 'guide' || GUIDES[level]);
  const seg = `<div class="seg order-modes" role="group" aria-label="Study order">${modes.map(([k, v]) => `<button type="button" data-order-mode="${k}" aria-selected="${(order?.mode || 'off') === k}">${k === 'guide' ? `${v} · ${GUIDES[level].name}` : v}</button>`).join('')}</div>`;
  if (!order) {
    return `<details class="panel order" ${orderOpen() ? 'open' : ''}><summary class="phead"><span>STUDY ORDER</span><span class="muted">OFF</span></summary>
      ${seg}<p class="note">No study order. The dashboard and Study page suggest the most underweight topic instead.</p></details>`;
  }
  const { rows, guide, timeline, mocks, mode } = order;
  const done = rows.filter((r) => r.status === 'done').length;
  const when = (r, step) => {
    if (!step) return '';
    const wk = `WK ${range(step.weeks)}`;
    if (!timeline) return wk;
    return `${fmtDay(r.from)} → ${fmtDay(r.due)}`;
  };
  const badge = (r) => (r.status === 'done' ? '<span class="ob done">✓ DONE</span>'
    : r.late ? `<span class="ob late">${r.status === 'now' ? 'NOW · ' : ''}LATE</span>`
    : r.status === 'now' ? '<span class="ob now">● NOW</span>'
    : r.status === 'next' ? '<span class="ob next">NEXT</span>' : '<span class="ob none"></span>');
  const list = rows.map((r, i) => `
    <li class="${r.status}${r.late ? ' late' : ''}" data-topic="${esc(r.id)}">
      <span class="on">${String(r.n).padStart(2, '0')}</span>
      <span class="tk">${esc(r.ticker)}</span>
      <span class="oname"><span class="ot">${esc(r.topic.name)}</span>${r.step ? `<span class="owhy">${esc(r.step.why)}</span>` : ''}</span>
      <span class="ohrs num" title="Hours logged${r.step ? ' / suggested' : ''}">${hours(r.sec, 1)}${r.step ? `<span class="muted">/${range(r.step.hours)}H</span>` : 'H'}</span>
      <span class="omods num" title="Modules ticked">${r.done}/${r.total}</span>
      <span class="owhen muted">${when(r, r.step)}</span>
      ${badge(r)}
      <span class="oact">
        ${mode === 'custom' ? `<button type="button" class="icon" data-order-move="-1" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="icon" data-order-move="1" title="Move down" ${i === rows.length - 1 ? 'disabled' : ''}>↓</button>` : ''}
        <button type="button" class="icon" data-order-study title="Study this">▶</button>
      </span>
    </li>`).join('');
  const mockRow = mocks ? `
    <li class="mocks">
      <span class="on">+</span><span class="tk">MOCK</span>
      <span class="oname"><span class="ot">Mock exams &amp; review</span><span class="owhy">${esc(mocks.why)}</span></span>
      <span class="ohrs num"><span class="muted">${range(mocks.hours)}H</span></span><span class="omods"></span>
      <span class="owhen muted">${timeline ? `${fmtDay(mocks.from)} → EXAM` : `WK ${range(mocks.weeks)}`}</span>
      <a class="ob link" href="#/earnings">LOG MOCKS</a><span class="oact"></span>
    </li>` : '';
  const foot = guide
    ? `<p class="note small">Order, hours and timeline from <a href="${guide.url}" target="_blank" rel="noopener">${esc(guide.source)} ↗</a>. ${timeline
      ? `The ${guide.weeks}-week plan is fitted to your ${timeline.weeks} weeks to the exam, starting <label class="inline">PLAN START <input type="date" name="orderStart" value="${iso(timeline.start)}"></label>`
      : 'Set your <a href="#/settings">exam date</a> to put dates on each step.'}</p>`
    : `<p class="note small">${mode === 'custom' ? 'Use ↑ ↓ to set your own order.' : 'The curriculum\'s topic order. Pick CUSTOM to rearrange it.'}</p>`;
  return `<details class="panel order" ${orderOpen() ? 'open' : ''}>
    <summary class="phead"><span>STUDY ORDER</span><span class="muted">${done}/${rows.length} TOPICS DONE${order.now ? ` · NOW ${esc(order.now.ticker)}` : ''}</span></summary>
    ${seg}
    <ol class="order-list">${list}${mockRow}</ol>
    ${foot}
  </details>`;
}

export function renderTopics(root, params) {
  const open = openSet();
  if (params.get('open')) { open.add(params.get('open')); rememberOpen(open); }

  function draw() {
    const st = stats();
    const level = currentLevel();
    const done = st.topics.reduce((a, t) => a + t.done, 0);
    const total = st.topics.reduce((a, t) => a + t.total, 0);
    const pathway = store.doc.settings.pathway;
    const ratings = analystRatings(st.topics);
    const order = studyOrder(level);
    const pos = new Map(order ? order.rows.map((r) => [r.id, r.n]) : []);
    const rowsInOrder = order ? st.topics.slice().sort((a, b) => pos.get(a.topic.id) - pos.get(b.topic.id)) : st.topics;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>POSITIONS · LEVEL ${ROMAN[level]}</h1>
          <p class="note">${done}/${total} modules closed out. Tick a module when it's done; it stays ticked on every device.</p>
        </div>
        <div class="row">
          ${level === 3 ? `<label class="inline">PATHWAY <select name="pathway">${Object.entries(PATHWAYS).map(([k, v]) => `<option value="${k}" ${k === pathway ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
          <button type="button" class="btn" data-act="expand">EXPAND ALL</button>
          <button type="button" class="btn" data-act="collapse">COLLAPSE ALL</button>
        </div>
      </div>
      ${orderPanel(level, order)}
      <div class="topics">
        ${rowsInOrder.map(({ topic, ticker, sec, done: d, total: n }) => `
          <details class="topic panel" data-id="${esc(topic.id)}" ${open.has(topic.id) ? 'open' : ''}>
            <summary>
              <span class="tk">${esc(ticker)}</span>
              <span class="name">${pos.size ? `<span class="tnum" title="Step in your study order">${String(pos.get(topic.id)).padStart(2, '0')}</span>` : ''}${esc(topic.name)}</span>
              <span class="muted wgt">${esc(topic.weight || '')} <span class="rating ${ratings.get(topic.id).cls}">${ratings.get(topic.id).icon} ${ratings.get(topic.id).short}</span></span>
              <span class="num hrs">${hours(sec, 2)}H</span>
              <span class="meter"><span style="width:${n ? (d / n) * 100 : 0}%"></span></span>
              <span class="num cnt">${d}/${n}</span>
            </summary>
            ${topicMeta(topic)}
            <ul class="modules">
              ${topic.items.filter((i) => !i.deleted).map((i, idx) => `
                <li data-item="${esc(i.id)}" class="${i.done ? 'done' : ''}">
                  <label class="check"><input type="checkbox" ${i.done ? 'checked' : ''}><span class="idx">${String(idx + 1).padStart(2, '0')}</span><span>${esc(i.name)}</span></label>
                  <span class="muted small">${i.done && i.doneAt ? `CLOSED ${shortDate(i.doneAt).toUpperCase()}` : ''}</span>
                  ${revBadge(topic, i)}
                  ${notesFor(topic.id, i.id).length ? `<button type="button" class="rev" data-act="notes-item" title="Your wrap-up notes for this module">✎ ${notesFor(topic.id, i.id).length}</button>` : ''}
                  ${moduleProgress(topic, i)}
                  <span class="actions">
                    <button type="button" class="icon" data-act="study-item" title="Study this module">▶</button>
                    <button type="button" class="icon" data-act="rename-item" title="Rename">✎</button>
                    <button type="button" class="icon" data-act="delete-item" title="Delete">✕</button>
                  </span>
                </li>`).join('')}
            </ul>
            <form class="add-item row">
              <input name="name" placeholder="+ add a module, reading or practice set" required>
              <button class="btn" type="submit">ADD</button>
            </form>
            <div class="topic-actions row">
              <button type="button" class="btn small" data-act="study-topic">▶ STUDY THIS</button>
              ${notesFor(topic.id).length ? `<button type="button" class="btn small" data-act="notes-topic">✎ NOTES (${notesFor(topic.id).length})</button>` : ''}
              <button type="button" class="btn small" data-act="cards-topic">▤ FLASHCARDS (${cardsFor(topic.id).length})</button>
              <button type="button" class="btn small" data-act="rename-topic">RENAME</button>
              <button type="button" class="btn small" data-act="ticker-topic">TICKER</button>
              <button type="button" class="btn small" data-act="weight-topic">WEIGHT</button>
              <button type="button" class="btn small danger" data-act="delete-topic">DELIST</button>
            </div>
          </details>`).join('')}
      </div>
      <section class="panel gen-card">
        <span class="tk">GEN</span>
        <span class="name">General study <span class="muted small">no topic · mixed revision, formula sheets, mocks</span></span>
        <span class="num hrs">${hours(st.general.sec, 2)}H</span>
        <span class="muted small">7D ${hours(st.general.week, 2)}H</span>
        <span class="rating nr" title="General study has no exam weight, so it isn't rated">· NR</span>
        <button type="button" class="btn small" data-act="study-gen">▶ STUDY THIS</button>
      </section>
      <form class="add-topic panel row">
        <input name="name" placeholder="+ new topic, e.g. Mock exams" required>
        <button class="btn" type="submit">LIST IT</button>
      </form>`;
  }

  draw();
  // Redraw when synced data arrives, unless you're typing in one of the fields.
  let stamp = store.doc.updatedAt;
  const offSync = subscribe(() => {
    if (store.doc.updatedAt === stamp) return;
    stamp = store.doc.updatedAt;
    if (!root.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') draw();
  });

  root.addEventListener('toggle', (e) => {
    if (e.target.matches?.('details.order')) {
      try { localStorage.setItem(ORDER_KEY, e.target.open ? '1' : '0'); } catch { /* ignore */ }
      return;
    }
    const det = e.target.closest?.('details.topic');
    if (!det) return;
    if (det.open) open.add(det.dataset.id); else open.delete(det.dataset.id);
    rememberOpen(open);
  }, true);

  root.addEventListener('change', (e) => {
    if (e.target.name === 'orderStart') {
      setPlanStart(e.target.value);
      return draw();
    }
    if (e.target.name === 'pathway') {
      store.doc.settings.pathway = e.target.value;
      touch(store.doc.settings);
      save();
      return draw();
    }
    if (e.target.type !== 'checkbox') return;
    const li = e.target.closest('li[data-item]');
    const topic = findTopic(e.target.closest('details').dataset.id);
    const item = topic.items.find((i) => i.id === li.dataset.item);
    item.done = e.target.checked;
    item.doneAt = item.done ? Date.now() : null;
    const meta = moduleMeta(item.id);
    if (meta && item.done) item.parts = meta.parts;
    onDoneChange(item);
    touch(item);
    save();
    draw();
  });

  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    if (!name) return;
    if (e.target.classList.contains('add-topic')) {
      const o = Math.max(0, ...store.doc.topics.map((t) => t.o ?? 0)) + 1;
      const id = uid();
      const level = currentLevel();
      store.doc.topics.push({ id, name, weight: '', level, pathway: '', o, u: Date.now(), items: [] });
      open.add(id);
      rememberOpen(open);
    } else {
      const topic = findTopic(e.target.closest('details').dataset.id);
      const o = Math.max(0, ...topic.items.map((i) => i.o ?? 0)) + 1;
      topic.items.push({ id: uid(), name, o, done: false, doneAt: null, u: Date.now() });
    }
    save();
    draw();
  });

  root.addEventListener('click', async (e) => {
    const rv = e.target.closest('[data-review]');
    if (rv) {
      e.preventDefault();
      const [topicId, itemId] = rv.dataset.review.split('|');
      reviewAct('reviewed', topicId, itemId);
      return draw();
    }
    const om = e.target.closest('[data-order-mode]');
    if (om) { setOrderMode(om.dataset.orderMode); return draw(); }
    const mv = e.target.closest('[data-order-move]');
    if (mv) { moveInOrder(mv.closest('li').dataset.topic, Number(mv.dataset.orderMove)); return draw(); }
    if (e.target.closest('[data-order-study]')) {
      setTopic(e.target.closest('li').dataset.topic, '');
      location.hash = '#/study';
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'expand' || act === 'collapse') {
      for (const t of store.doc.topics) act === 'expand' ? open.add(t.id) : open.delete(t.id);
      rememberOpen(open);
      return draw();
    }
    if (act === 'study-gen') {
      setTopic('', '');
      location.hash = '#/study';
      return;
    }
    const det = btn.closest('details');
    const topic = det && findTopic(det.dataset.id);
    const li = btn.closest('li[data-item]');
    const item = li && topic.items.find((i) => i.id === li.dataset.item);

    if (act === 'part-inc' || act === 'part-dec') {
      const meta = moduleMeta(item.id);
      const n = Math.max(0, Math.min(meta.parts, partsDone(item, meta) + (act === 'part-inc' ? 1 : -1)));
      item.parts = n;
      const done = n === meta.parts;
      if (done !== !!item.done) {
        item.done = done;
        item.doneAt = done ? Date.now() : null;
        onDoneChange(item);
      }
      touch(item);
      save();
      return draw();
    }
    if (act === 'cards-topic') return openCardManager(topic, ask);
    if (act === 'notes-item') return showNotes(`NOTES · ${item.name.toUpperCase()}`.slice(0, 60), notesFor(topic.id, item.id));
    if (act === 'notes-topic') return showNotes(`NOTES · ${topic.name.toUpperCase()}`, notesFor(topic.id));
    if (act === 'study-item' || act === 'study-topic') {
      setTopic(topic.id, item ? item.id : '');
      location.hash = '#/study';
      return;
    }
    // Ask first, then look the topic/module up again: a sync may have replaced
    // the data while the dialog was open.
    const topicId = topic.id;
    const itemId = item?.id;
    const fresh = () => {
      const t = findTopic(topicId);
      return { t, i: itemId ? t?.items.find((x) => x.id === itemId) : null };
    };
    let apply;
    if (act === 'rename-item' || act === 'rename-topic') {
      const name = (await ask(item ? 'RENAME MODULE' : 'RENAME TOPIC', { value: (item || topic).name }))?.trim();
      if (!name) return;
      apply = ({ t, i }) => { (i || t).name = name; touch(i || t); };
    } else if (act === 'ticker-topic') {
      const tk = (await ask(`SET TICKER · ${topic.name.toUpperCase()}`, { value: tickerOf(topic), hint: 'Up to 5 letters or digits, e.g. FI or QM.', maxLength: 5 }))?.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
      if (!tk) return;
      apply = ({ t }) => { t.ticker = tk; touch(t); };
    } else if (act === 'weight-topic') {
      const w = await ask(`EXAM WEIGHT · ${topic.name.toUpperCase()}`, { value: topic.weight || '', hint: 'Shown next to the topic, e.g. 10–15%.', placeholder: '10–15%' });
      if (w === null) return;
      apply = ({ t }) => { t.weight = w.trim(); touch(t); };
    } else if (act === 'delete-item') {
      if (!(await confirmBox('DELETE MODULE', `Delete "${item.name}"? Hours already logged are kept.`, { okLabel: 'DELETE', danger: true }))) return;
      apply = ({ i }) => { i.deleted = true; touch(i); };
    } else if (act === 'delete-topic') {
      if (!(await confirmBox('DELIST TOPIC', `Delist "${topic.name}" and all its modules? Hours already logged are kept.`, { okLabel: 'DELIST', danger: true }))) return;
      apply = ({ t }) => { t.deleted = true; touch(t); };
    } else {
      return;
    }
    const target = fresh();
    if (!target.t || (itemId && !target.i)) return;
    apply(target);
    save();
    draw();
  });
  return offSync;
}
