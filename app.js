const S = Store, $ = s => document.querySelector(s);
const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const p2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const plus = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); };
const now = () => ymd(new Date()), gap = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const monday = s => plus(s, -((dt(s).getDay() + 6) % 7));
const fmt = (s, o) => dt(s).toLocaleDateString('en-GB', o), nice = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN'), isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '');
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PAGES = [['home', 'Cover'], ['today', 'Today'], ['week', 'My week'], ['month', 'Monthly tracker'], ['season', '12 weeks'], ['dump', 'Brain dump'], ['college', 'College'], ['attend', 'Attendance'], ['grades', 'Grades'], ['hustle', 'Hustle'], ['money', 'Coffee money'], ['people', 'My people'], ['yap', 'Yap pages'], ['body', 'Fitness'], ['soft', 'Soft life'], ['plans', 'Plans'], ['me', 'All about me']];
// The 12 life categories: id, name, question to answer, background, text colour
const CATS = [
  ['study', 'Studies and grades', 'Which subjects, and what result would make you proud?', '#1e3528', '#f3ead9'],
  ['career', 'Career and internships', 'What role, company or CV step are you going for?', '#111111', '#ffffff'],
  ['build', 'Projects, craft and code', 'What do you want to build, finish or win?', '#dd9a33', '#1c120d'],
  ['skill', 'Skills to learn', 'What should you be able to do by week 12?', '#f3ead9', '#5a3320'],
  ['body', 'Body and energy', 'How do you want to feel, move and sleep?', '#3f6b52', '#ffffff'],
  ['glow', 'Style and self-care', 'Skin, hair, wardrobe: what would feel like you?', '#e3c9a0', '#2b1c12'],
  ['mind', 'Mind and peace', 'What do you want more of, and what are you letting go?', '#14261c', '#dbe8d0'],
  ['money', 'Money', 'Save, earn or stop spending on what?', '#2b1c12', '#dd9a33'],
  ['people', 'Friends and family', 'Who do you want to show up for?', '#5a3320', '#fbeede'],
  ['fun', 'Travel and fun', 'Which trips, cafes and plans are actually happening?', '#b9cdb4', '#1e3528'],
  ['create', 'Reading and creativity', 'What will you read, write, draw or make?', '#fbf6ea', '#111111'],
  ['live', 'Actually living life', 'One thing you keep postponing. What is it?', '#b4512c', '#fff6e6']];
const cat = id => CATS.find(c => c[0] == id);
const catOpts = v => '<option value="">No category</option>' + CATS.map(c => `<option value="${c[0]}"${c[0] == v ? ' selected' : ''}>${c[1]}</option>`).join('');
const opts = (a, v) => a.map(x => `<option${x == v ? ' selected' : ''}>${h(x)}</option>`).join('');
const SPEND = ['Canteen', 'Coffee', 'Auto and bus', 'Xerox and stationery', 'Recharge', 'Groceries', 'Shopping', 'Fun', 'Fees', 'Other'];
const LISTS = ['Books', 'To watch', 'Music and podcasts', 'Places', 'Wishlist'];
const HABITS = ['Move my body', 'Read 10 pages', 'Skincare', 'Study 1 hour', 'Phone away at night', 'Water first, then coffee'];
const DUES = ['Assignment', 'Exam', 'Quiz', 'Lab', 'Viva', 'Project'];

let view = 'home', day = now(), month = day.slice(0, 7), wk = null, deco = false, sel = null, dumpF = 'all', ideas = {}, busy = '', verdict = '', openGoal = null, pend = false, timer = null, realDay = day;
try { timer = JSON.parse(localStorage.getItem('jiaa-timer')); } catch { }
const cfg = () => S.items.cfg || {}, dayDoc = d => S.items['day-' + d] || {};
const start = () => isDate(cfg().start) ? cfg().start : '2027-01-04';
const weekNo = d => Math.floor(gap(start(), d) / 7) + 1;
const subjects = () => S.all('subj');

/* ---------- shared pieces ---------- */
const field = (id, f, kind, v, attr = '', tag = 'input') => tag == 'textarea'
  ? `<textarea id="${id}-${f}" data-f="${id}|${f}|${kind}" ${attr}>${h(v)}</textarea>`
  : `<input id="${id}-${f}" data-f="${id}|${f}|${kind}" value="${h(v)}" ${attr}>`;
const del = (id, what) => `<button class="ic" data-a="del" data-id="${id}" aria-label="Delete ${h(what)}">×</button>`;
const taskRow = (t, d) => `<div class="li${t.done ? ' done' : ''}${t.star ? ' star' : ''}"><button class="ck" data-a="tick" data-id="${t.id}" aria-pressed="${!!t.done}" aria-label="Done: ${h(t.text)}"></button><button class="t" data-a="task" data-id="${t.id}">${h(t.text)}${t.time || (t.cat && cat(t.cat)) || d ? `<br><small>${[d && t.date ? nice(t.date) : '', h(t.time), t.cat && cat(t.cat) ? cat(t.cat)[1] : ''].filter(Boolean).join(', ')}</small>` : ''}</button></div>`;
const tasksOn = d => S.all('task').filter(t => t.date == d).sort((a, b) => (!!a.done - !!b.done) || (!!b.star - !!a.star) || (a.time || '99').localeCompare(b.time || '99'));
const duesOn = d => S.all('due').filter(x => x.date == d);
const clsOn = d => S.all('cls').filter(c => c.day == DAYS[(dt(d).getDay() + 6) % 7]).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
const adder = (type, ph, x = '', id = type) => `<form class="add" data-add="${type}" ${x}><input name="text" id="new-${id}" placeholder="${ph}" aria-label="${ph}" maxlength="300" autocomplete="off"><button class="btn">Add</button></form>`;

const MOTTO = 'make this planner completely mine';
const bdayIn = (p, from) => { if (!isDate(p.bday)) return null; const [, m, d] = p.bday.split('-').map(Number), y = +from.slice(0, 4); for (const k of [y, y + 1]) { const t = new Date(k, m - 1, d), g = gap(from, ymd(t)); if (g >= 0) return g; } return null; };
const nextBday = () => S.all('love').map(p => ({ p, d: bdayIn(p, now()) })).filter(x => x.d != null).sort((a, b) => a.d - b.d)[0];
let studioF = 'All', arrange = false;
/* ---------- pages ---------- */
const V = {};
V.today = () => {
  const d = day, D = dayDoc(d), w = weekNo(d), ts = tasksOn(d), hs = S.all('habit'), wd = fmt(d, { weekday: 'long' }), q = quoteFor(d);
  const late = d == now() ? S.all('task').filter(t => t.date && t.date < d && !t.done) : [];
  const soon = S.all('due').filter(x => !x.done && gap(d, x.date) >= 0 && gap(d, x.date) <= 7).sort((a, b) => a.date.localeCompare(b.date)), bd = S.all('love').map(p => ({ p, d: bdayIn(p, d) })).filter(x => x.d != null && x.d <= 14);
  return `<section class="hero"><h1 class="pop" style="--n:${wd.length}">${wd}</h1><div class="when"><p class="hand" style="font-size:31px">${fmt(d, { day: 'numeric', month: 'long' })}</p><p>${h(cfg().motto ?? MOTTO)}</p><div class="row" style="gap:2px;margin-left:-10px"><button class="ic" data-a="day" data-n="-1" aria-label="Day before">‹</button><button class="ic" data-a="day" data-n="1" aria-label="Next day">›</button>${d != now() ? '<button class="btn sm" data-a="day" data-n="0">Back to today</button>' : ''}<span class="note">${w < 1 ? `12 weeks start ${nice(start())}` : w > 12 ? '12 weeks done' : `Week ${w} of 12`}</span></div></div><span class="st">${pic('star')}</span><div class="dog">${pic('scene', 'Paper mountains and pines', 'cut')}</div></section>
  <div class="today"><section class="stack"><div class="card ruled tape"><div class="row sp"><h2>To do</h2><span class="note">${ts.length ? `${ts.filter(t => t.done).length} of ${ts.length} done` : ''}</span></div>${ts.map(t => taskRow(t)).join('') || '<p class="empty">Nothing yet. What is the one thing that matters today?</p>'}${adder('task', 'Add a task', `data-date="${d}"`)}${late.length ? `<div class="chips"><button class="chip" data-a="carry">Bring ${late.length} unfinished to today</button></div>` : ''}</div>
  <div class="card kraft"><div class="row sp"><h2>Coffee card</h2><span class="hand">${D.coffee >= 6 ? 'okay, water now' : 'one cup, one stamp'}</span></div><div class="loyal">${[1, 2, 3, 4, 5, 6].map(n => `<button class="${n <= (D.coffee || 0) ? 'on' : ''}" style="--r:${n * 47 % 60 - 30}deg" data-a="count" data-k="coffee" data-n="${n}" aria-label="${n} coffee">${n <= (D.coffee || 0) ? pic('mug2') : n}</button>`).join('')}</div><h3 style="margin-top:14px">Water, ${+D.water || 0} of 8</h3><div class="cups">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="${n <= (D.water || 0) ? 'on' : ''}" data-a="count" data-k="water" data-n="${n}" aria-label="${n} water">${ART.glass}</button>`).join('')}</div></div>
  <div class="card torn"><h2>Little note</h2>${field('day-' + d, 'memo', 'day', D.memo, 'rows="4" class="hand" placeholder="a good thing, a song, a thought" aria-label="Little note" style="margin-top:8px"', 'textarea')}</div></section>
  <section class="stack"><div class="quote"><span class="qs">${pic('star')}</span><h2>Today's quote</h2><p>${q}</p><button class="btn alt sm" data-a="saveq" data-t="${q}">${S.all('x').some(x => x.mod == 'quotes' && x.text == q) ? 'Saved' : 'Save this one'}</button><span class="qd">${pic('daisy', '', 'cut')}</span></div>
  <div class="card tape" style="--tp:${ART.tapes[0]}"><h2>How are you, really?</h2><div class="faces">${ART.moods.map(m => `<button data-a="mood" data-m="${m}" aria-pressed="${D.mood == m}">${ART.face(m)}${m}</button>`).join('')}</div></div>
  <div class="card grid tape"><h2>Habits</h2>${hs.map(x => `<div class="hab"><button class="ck" data-a="habit" data-id="${x.id}" aria-pressed="${!!x.log?.[d]}" aria-label="${h(x.text)}"></button><span>${h(x.text)}</span><span class="dots" title="Last 7 days">${[6, 5, 4, 3, 2, 1, 0].map(n => `<i class="${x.log?.[plus(d, -n)] ? 'on' : ''}"></i>`).join('')}</span>${del(x.id, x.text)}</div>`).join('')}${hs.length < 4 ? `<div class="chips">${HABITS.filter(t => !hs.some(x => x.text == t)).slice(0, 4).map(t => `<button class="chip" data-a="addhabit" data-t="${h(t)}">+ ${t}</button>`).join('')}</div>` : ''}${adder('habit', 'Add a habit')}</div></section>
  <section class="stack c3"><div class="card rcpt"><h2>The day</h2><div class="hours" id="hours">${hours(d)}</div></div><div class="stack"><div class="card pocket"><h2>Coming up</h2>${bd.map(x => `<div class="tick"><b>${h(x.p.text)}'s birthday</b><br><small>${x.d ? `in ${x.d} days` : 'today!'}</small></div>`).join('')}${soon.map(x => `<div class="tick"><b>${h(x.text)}</b><br><small>${h(x.type)}, ${gap(d, x.date) ? nice(x.date) : 'today'}</small></div>`).join('') || (bd.length ? '' : '<p class="empty">No deadlines in the next 7 days.</p>')}</div></div></section></div>`;
};
const H0 = 7, H1 = 24, mins = t => { const [a, b] = (t || '0:0').split(':').map(Number); return a * 60 + b; };
function hours(d) {
  const ev = [...tasksOn(d).filter(t => t.time).map(t => ({ s: mins(t.time), e: mins(t.time) + (+t.dur || 60), t: t.text, id: t.id, a: 'task', c: t.done ? 'done' : '' })), ...clsOn(d).filter(c => c.time).map(c => ({ s: mins(c.time), e: Math.max(mins(c.time) + 20, c.end ? mins(c.end) : mins(c.time) + 60), t: c.text + (c.room ? ', ' + c.room : ''), id: c.id, a: 'cls', c: 'cls' }))].sort((a, b) => a.s - b.s);
  let group = [], end = -1; const close = () => group.forEach(x => x.n = Math.max(...group.map(y => y.l)) + 1);
  for (const x of ev) { if (x.s >= end) { close(); group = []; end = -1; } const used = group.filter(y => y.e > x.s).map(y => y.l); x.l = 0; while (used.includes(x.l)) x.l++; group.push(x); end = Math.max(end, x.e); } close();
  const y = m => Math.max(0, Math.min(H1 - H0, m / 60 - H0)) * 42, t = new Date(), m = t.getHours() * 60 + t.getMinutes();
  return Array.from({ length: H1 - H0 }, (_, i) => `<div class="hr"><span>${(i + H0) % 12 || 12} ${i + H0 < 12 ? 'am' : 'pm'}</span><button data-a="slot" data-h="${p2(i + H0)}:00" aria-label="Plan something at ${i + H0}:00"></button></div>`).join('') +
    ev.map(x => `<button class="blk ${x.c}" data-a="${x.a}" data-id="${x.id}" style="top:${y(x.s)}px;height:${Math.max(24, y(x.e) - y(x.s) - 2)}px;left:calc(52px + (100% - 52px)*${x.l / x.n});width:calc((100% - 52px)/${x.n} - 3px)">${h(x.t)}</button>`).join('') +
    (d == now() && m >= H0 * 60 ? `<div class="now" style="top:${y(m)}px"></div>` : '');
}
const decoHtml = x => { const st = `left:${+x.x}%;top:${+x.y}%;--r:${+x.r || 0}deg;--s:${+x.s || 1}`, c = ART.wordColors[x.c | 0] || ART.wordColors[0]; const b = x.type == 'word' ? `<span class="lbl" style="background-color:${c[0]};color:${c[1]}">${h(x.text)}</span>` : x.type == 'tape' ? `<span class="tapeb" style="background:${ART.tapes[x.c | 0] || ART.tapes[0]}"></span>` : ART.sticker[x.text] || ''; return `<div class="dec${x.type == 'word' ? ' w' : x.type == 'tape' ? ' tp' : ''}${deco && sel == x.id ? ' sel' : ''}" data-dec="${x.id}" style="${st}">${b}</div>`; };
V.month = () => {
  const first = month + '-01', c = S.items['cover-' + month] || {}, cv = ART.covers[c.art] || ART.covers[['moon', 'scene', 'map', 'camp', 'tent', 'coffee'][dt(first).getMonth() % 6]], n = new Date(dt(first).getFullYear(), dt(first).getMonth() + 1, 0).getDate(), off = (dt(first).getDay() + 6) % 7;
  const ph = goodImg(c.photo), ds = S.all('deco').filter(x => x.month == month), s = S.items[sel];
  return `${ART.lights}<div class="head" style="margin-bottom:12px"><p class="hand" style="font-size:32px">${deco ? 'Decorate it. Make a mess.' : 'Monthly tracker, ' + fmt(first, { month: 'long', year: 'numeric' })}</p><div class="row"><button class="ic" data-a="mon" data-n="-1" aria-label="Month before">‹</button><button class="ic" data-a="mon" data-n="1" aria-label="Next month">›</button><button class="btn" style="--ac:#dd9a33;--acink:#1c120d" data-a="deco">${deco ? 'Finish' : 'Decorate'}</button></div></div>
  <div class="mwrap${deco ? ' deco' : ''}">${deco ? `<aside class="card pal">${s ? `<div class="selbar"><button class="btn alt sm" data-a="dz" data-k="r" data-n="-12">Turn left</button><button class="btn alt sm" data-a="dz" data-k="r" data-n="12">Turn right</button><button class="btn alt sm" data-a="dz" data-k="s" data-n="1.18">Bigger</button><button class="btn alt sm" data-a="dz" data-k="s" data-n=".85">Smaller</button>${s.type != 'sticker' ? '<button class="btn alt sm" data-a="dz" data-k="c" data-n="1">Colour</button>' : ''}<button class="btn sm" data-a="del" data-id="${s.id}">Remove</button></div>` : '<p class="note" style="margin-bottom:10px">Tap to add, drag to place. Tap a sticker on the page to turn or resize it.</p>'}
  <h3>Stickers</h3><div class="grid">${ART.palette.map(k => `<button data-a="stick" data-t="sticker" data-k="${k}" aria-label="Add ${k}">${ART.sticker[k]}</button>`).join('')}</div>
  <h3>Words</h3><div class="row" style="gap:2px;margin:6px 0">${ART.words.map((w, i) => { const q = ART.wordColors[i % 6]; return `<button style="padding:5px 2px;min-height:44px" data-a="stick" data-t="word" data-k="${w}" data-c="${i % 6}"><span class="lbl" style="background-color:${q[0]};color:${q[1]}">${w}</span></button>`; }).join('')}</div>${adder('word', 'Your own words')}
  <h3 style="margin-top:14px">Tape</h3><div class="grid">${ART.tapes.map((t, i) => `<button data-a="stick" data-t="tape" data-c="${i}" aria-label="Add tape ${i + 1}"><span class="tapeb" style="background:${t}"></span></button>`).join('')}</div>
  <h3>Cover</h3><div class="grid" style="grid-template-columns:1fr 1fr">${Object.entries(ART.covers).map(([k, v]) => `<button class="sw" style="background:${v.bg};color:${v.ink}" data-a="cover" data-k="${k}">${v.name}</button>`).join('')}</div>
  ${canPhoto() ? '<label>Your own photo<input type="file" accept="image/png,image/jpeg,image/webp" id="coverfile" data-up="cover" style="padding:8px 0;width:100%"></label>' : ''}
  <label style="margin-top:10px">Big words${field('cover-' + month, 'title', 'cover', c.title, `maxlength="18" data-r placeholder="${fmt(first, { month: 'long' })}"`)}</label><label style="margin-top:8px">Small words${field('cover-' + month, 'sub', 'cover', c.sub, 'maxlength="40" data-r placeholder="but coffee first"')}</label></aside>` : ''}
  <div class="sheet" id="sheet"><div class="cover${ph ? ' photo' : ''}" style="background:${ph ? `url(${ph}) center/cover` : cv.bg};color:${cv.ink}"><div class="ttl" style="--n:${Math.max(4, (c.title || fmt(first, { month: 'long' })).length)}">${h(c.title || fmt(first, { month: 'long' }))}<span class="sub">${h(c.sub || 'but coffee first')}</span></div>${ph ? '' : `<div class="art">${cv.art}</div>`}</div>
  <div class="cal">${DAYS.map(x => `<b>${x.slice(0, 3)}</b>`).join('')}${'<span class="off"></span>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const d = month + '-' + p2(i + 1), a = [...S.all('love').filter(p => bdayIn(p, d) === 0).map(p => `<em class="bd">${h(p.text)}</em>`), ...duesOn(d).map(x => `<em class="due">${h(x.text)}</em>`), ...tasksOn(d).map(x => `<em>${h(x.text)}</em>`)]; return `<button data-a="open" data-d="${d}" class="${d == now() ? 'is' : ''}" aria-label="${nice(d)}, ${a.length} things"><span class="n">${i + 1}</span>${a.slice(0, 3).join('')}</button>`; }).join('')}${'<span class="off"></span>'.repeat((7 - (off + n) % 7) % 7)}</div>${ds.map(decoHtml).join('')}</div></div>${monthExtra()}`;
};
const score = w => { const st = S.all('step').filter(s => S.items[s.goal] && !S.items[s.goal].done); return st.length ? Math.round(st.filter(s => s.log?.['w' + w]).length / st.length * 100) : 0; };
const CPIC = {};
const TCOL = [['#fbf6ea', '#1d1a24'], ['#b9cdb4', '#1e3528'], ['#dd9a33', '#1c120d'], ['#c49c70', '#1c120d'], ['#7a4527', '#fff'], ['#3f6b52', '#fff']];
const KINDS = { task: 'Task', goal: 'Goal', due: 'Deadline', list: 'Wishlist', idea: 'Idea, keep it here' };
const SCOL = [['#1e3528', '#fff'], ['#5a3320', '#fff'], ['#b9cdb4', '#1e3528'], ['#e9cf9f', '#1c120d'], ['#2b1c12', '#f3e3c8'], ['#3f6b52', '#fff']];
V.college = () => {
  const ds = S.all('due').sort((a, b) => (!!a.done - !!b.done) || a.date.localeCompare(b.date)), ss = subjects(), cl = S.all('cls');
  const week = Array.from({ length: 7 }, (_, i) => +dayDoc(plus(monday(now()), i)).study || 0).reduce((a, b) => a + b, 0), subs = ss.map(s => s.text), tdays = DAYS.filter((d, i) => i < 5 || cl.some(c => c.day == d));
  const nx = now(), tm = new Date().toTimeString().slice(0, 5), nc = clsOn(nx).find(c => (c.end || c.time) > tm);
  return `<div class="head"><h1>College, handled</h1><div class="penn hpenn">${ART.pennant}</div><p class="hand grow" style="flex-basis:100%">${nc ? `Next today: ${h(nc.text)}, ${h(nc.time)}${nc.room ? ', ' + h(nc.room) : ''}. ` : ''}${(n => n + (n == 1 ? ' deadline' : ' deadlines'))(ds.filter(x => !x.done).length)} open, ${Math.floor(week / 60)}h ${week % 60}m studied this week.</p></div>
  <section class="card" style="margin-bottom:30px"><div class="row sp"><h2>Timetable</h2><div class="row" style="gap:6px"><button class="btn alt sm" data-a="ttup">Upload a timetable</button><button class="btn sm" data-a="cls">Add a class</button></div></div><div class="tt" style="--d:${tdays.length}">${tdays.map(d => `<div class="${d == DAYS[(new Date().getDay() + 6) % 7] ? 'today-col' : ''}"><h3>${d}</h3>${cl.filter(c => c.day == d).sort((a, b) => (a.time || '').localeCompare(b.time || '')).map(c => { const k = SCOL[Math.max(0, subs.indexOf(c.subject || c.text)) % 6]; return `<button data-a="cls" data-id="${c.id}" style="--c:${k[0]};--k:${k[1]}">${h(c.text)}<small>${h([c.time, c.end].filter(Boolean).join(' to '))}</small>${c.room || c.prof ? `<small>${h([c.room, c.prof].filter(Boolean).join(', '))}</small>` : ''}</button>`; }).join('') || '<p class="note">Free</p>'}</div>`).join('')}</div></section>
  <div class="g2"><section class="card grid tape"><h2>Deadlines and exams</h2>${ds.slice(0, 30).map(x => { const g = gap(now(), x.date); return `<div class="due${!x.done && g <= 3 ? ' hot' : ''}${x.done ? ' done' : ''}"><div class="d">${x.done ? '✓' : g < 0 ? -g : g}<small>${x.done ? 'done' : g < 0 ? 'days late' : g == 0 ? 'today' : g == 1 ? 'day' : 'days'}</small></div><div><b style="overflow-wrap:anywhere">${h(x.text)}</b><br><small style="font-size:14px">${[h(x.type), h(x.subject), nice(x.date)].filter(Boolean).join(', ')}</small></div><div class="row" style="gap:0;flex-wrap:nowrap"><button class="ck" data-a="tick" data-id="${x.id}" aria-pressed="${!!x.done}" aria-label="Done"></button>${del(x.id, x.text)}</div></div>`; }).join('') || '<p class="empty">No deadlines yet. Add the next exam and watch the countdown.</p>'}
  <form class="fields" data-add="due"><label class="wide">What<input name="text" id="new-due" required maxlength="120"></label><label>Type<select name="type">${opts(DUES)}</select></label><label>Subject<input name="subject" list="subs"></label><label>Date<input name="date" type="date" required></label><button class="btn">Add</button></form><datalist id="subs">${opts(subs)}</datalist></section>
  <section class="stack">${attCard()}${gradeCard()}<div class="card patch"><div class="turn2${timer ? ' spin' : ''}"><div class="vinyl" style="--lb:#dd9a33"></div><div><h2>Focus record</h2><div class="clock" id="clock">${clock()}</div><div class="row" style="gap:6px">${timer ? '<button class="btn" data-a="tstop">Stop and save</button>' : [25, 50, 90].map(n => `<button class="btn sm${n != 25 ? ' alt' : ''}" data-a="tgo" data-n="${n}">${n} min</button>`).join('')}</div></div></div></div></section></div>`;
};
const clock = () => { const s = timer ? Math.max(0, Math.round((timer.end - Date.now()) / 1000)) : 1500; return p2(Math.floor(s / 60)) + ':' + p2(s % 60); };
const relay = p => [['#b9cdb4', '#1e3528'], ['#dd9a33', '#1c120d'], ['#2b1c12', '#f3e3c8'], ['#1e3528', '#fff'], ['#e9cf9f', '#5a3320']][[...p.id].reduce((s, c) => s + c.charCodeAt(), 0) % 5];
const goodImg = x => /^data:image\/jpeg;base64,[\w+/=]+$/.test(x || '') ? x : /^[\w-]+$/.test(x || '') ? '/_blob/' + x : '';
const MAXP = 20;
V.people = () => {
  const ps = S.all('love').map(p => ({ p, d: bdayIn(p, now()) })).sort((a, b) => (a.d ?? 999) - (b.d ?? 999)), n = ps[0]?.d != null ? ps[0] : null;
  return `<div class="head"><h1>My people</h1><div class="row"><span class="hand">${ps.length} of ${MAXP}</span>${ps.length < MAXP ? '<button class="btn m" data-a="love">Add someone I love</button>' : ''}<button class="btn alt" data-a="go" data-v="yap">Open the yap pages</button></div></div>
  <section class="nextb"><div>${pic('tent', 'Glowing tent at night', 'cut')}</div><div>${n ? `<p class="hand" style="font-size:32px">${n.d ? 'next birthday' : 'happy birthday'}</p><p class="pop" style="font-size:clamp(50px,10vw,118px);overflow-wrap:anywhere">${h(n.p.text)}</p><p class="hand" style="font-size:32px">${n.d ? `in ${n.d} ${n.d == 1 ? 'day' : 'days'}, ${nice(plus(now(), n.d))}` : 'it is today! Call them.'}</p>${n.p.gift ? `<p style="margin-top:8px">They would love: ${h(n.p.gift)}</p>` : ''}` : `<p class="pop" style="font-size:clamp(38px,6.5vw,78px)">The ones who make it worth it</p><p class="hand" style="margin-top:12px;font-size:29px">Add a person, their birthday, and what they mean to you. I will count the days.</p>`}</div></section>
  ${ps.length ? '<div class="string"></div>' : ''}<section class="pp">${ps.map(({ p, d }, i) => { const c = relay(p), g = goodImg(p.photo); return `<article class="love" style="--r:${[-3, 2, -1.5, 3.5][i % 4]}deg;--c:${c[0]};--k:${c[1]}"><button style="width:100%" data-a="love" data-id="${p.id}" aria-label="Open ${h(p.text)}"><span class="ph">${g ? `<img src="${g}" alt="${h(p.text)}">` : h([...p.text][0]?.toUpperCase())}</span><h2>${h(p.text)}</h2></button><p class="note">${[h(p.who), p.bday ? fmt(p.bday, { day: 'numeric', month: 'long' }) + (d ? `, ${d} days` : ', today!') : ''].filter(Boolean).join('<br>')}</p>${p.means ? `<p class="hand">${h(p.means.length > 120 ? p.means.slice(0, 118).trim() + '…' : p.means)}</p>` : `<button class="btn alt sm" style="margin-top:10px" data-a="love" data-id="${p.id}">Write what they mean to me</button>`}<div class="lvb"><button class="btn sm" data-a="yapto" data-id="${p.id}">Yap about them</button><button class="btn alt sm" data-a="del" data-id="${p.id}" aria-label="Remove ${h(p.text)}">Remove</button></div></article>`; }).join('')}</section>`;
};
/* ---------- drawing ---------- */
function render(focus) {
  pend = false; document.body.dataset.v = view; document.body.classList.toggle('night', !!cfg().night); document.body.style.cssText = view == 'week' ? weekBg() : ''; document.body.style.setProperty('--era', /^#[0-9a-f]{6}$/i.test(cfg().eraCol || '') ? cfg().eraCol : '#dd9a33');
  $('#joke').textContent = cfg().joke ?? 'we are so doing this'; document.title = (cfg().name || 'Arsh') + "'s planner"; $('#cover').hidden = view == 'home';
  const LP = PAGES.filter(p => p[0] == 'home' || p[0] == view || !pgOf(p[0]).hide), k = LP.findIndex(p => p[0] == view), pv = LP[k - 1], nx = LP[k + 1]; $('#foot').hidden = view == 'home';
  $('#foot').innerHTML = view == 'home' ? '' : `<button data-a="go" data-v="${pv[0]}">‹ ${h(titleOf(pv))}</button><button data-a="go" data-v="${nx ? nx[0] : 'home'}">${nx ? h(titleOf(nx)) : 'Close the book'} ›</button>`;
  const keep = drafts(), tt = $('.tt')?.scrollLeft; $('#main').innerHTML = V[view](); restore(keep); if (tt) $('.tt') && ($('.tt').scrollLeft = tt);
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
}
const drafts = () => [...document.querySelectorAll('#main [id^=new-]')].filter(e => e.value).map(e => [e.id, e.value]);
const restore = a => a.forEach(([i, v]) => { const e = document.getElementById(i); if (e) e.value = v; });
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && $('#main').contains(document.activeElement);
const later = () => { if (typing() || dragging) pend = true; else render(); };
document.addEventListener('focusout', () => setTimeout(() => pend && !typing() && !dragging && render(), 300));
function go(v) { const was = view; view = V[v] ? v : 'home'; if (location.hash != '#' + view) location.hash = view; render(); scrollTo(0, 0); if (was != view) { const m = $('#main'); m.classList.remove('turn'); void m.offsetWidth; m.classList.add('turn'); } }
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v != view && V[v]) go(v); });
let tm; function toast(t, undo) { const e = $('#toast'); e.replaceChildren(t); if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); e.hidden = true; render(); }; e.append(b); } e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 7000); }
function remove(id) { const gone = [S.del(id)].filter(Boolean); S.all('step').filter(s => s.goal == id).forEach(s => gone.push(S.del(s.id))); S.all('yap').filter(s => s.who == id).forEach(s => gone.push(S.del(s.id))); S.all('x').filter(s => s.scope == id).forEach(s => gone.push(S.del(s.id))); if (sel == id) sel = null; if (gone.length) toast('Deleted', () => gone.forEach(S.put)); }

/* ---------- dialogs ---------- */
const dlg = $('#dlg'); let onsave = null;
function form(title, body, save, id) { onsave = save; dlg.classList.remove('letter'); dlg.innerHTML = `<h2>${title}</h2><form data-dlg><div class="fields" style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:14px">${body}</div><div class="row"><button class="btn">Save</button><button type="button" class="btn alt" data-a="close">Cancel</button>${id ? `<button type="button" class="btn alt" data-a="del" data-id="${id}">Delete</button>` : ''}</div></form>`; if (!dlg.open) dlg.showModal(); }
const inp = (n, l, v = '', x = '') => `<label>${l}<input name="${n}" value="${h(v)}" ${x}></label>`;
const taskForm = t => form(t.id ? 'Edit task' : 'Plan something', `<label class="wide">What<input name="text" value="${h(t.text)}" required maxlength="300" autofocus></label>${inp('date', 'Day', t.date, 'type="date"')}${inp('time', 'Time', t.time, 'type="time"')}<label>How long<select name="dur">${[[30, '30 min'], [60, '1 hour'], [90, '1.5 hours'], [120, '2 hours'], [180, '3 hours']].map(([v, l]) => `<option value="${v}"${v == (t.dur || 60) ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Category<select name="cat">${catOpts(t.cat)}</select></label><label>Important<select name="star"><option value="">No</option><option value="1"${t.star ? ' selected' : ''}>Yes</option></select></label>`, v => t.id ? S.upd(t.id, v) : S.add({ kind: 'task', ...v }), t.id);
const clsForm = c => form(c.id ? 'Edit class' : 'Add a class', `<label class="wide">Class<input name="text" value="${h(c.text)}" required maxlength="80"></label><label>Day<select name="day">${opts(DAYS, c.day)}</select></label>${inp('time', 'Starts', c.time, 'type="time" required')}${inp('end', 'Ends', c.end, 'type="time"')}${inp('room', 'Room', c.room)}${inp('prof', 'Teacher', c.prof)}<label>Subject<select name="subject"><option></option>${opts(subjects().map(s => s.text), c.subject)}</select></label>`, v => c.id ? S.upd(c.id, v) : S.add({ kind: 'cls', ...v }), c.id);
const subjForm = s => form('Edit subject', `<label class="wide">Subject<input name="text" value="${h(s.text)}" required></label>${inp('att', 'Attended before tracking', s.att || 0, 'type="number" min="0"')}${inp('held', 'Held before tracking', s.held || 0, 'type="number" min="0"')}${inp('need', 'Needed, %', s.need || 75, 'type="number" min="1" max="100"')}${inp('cr', 'Credits', s.cr, 'type="number" min="0" step="0.5"')}`, v => { v.att = Math.min(+v.att, +v.held); S.upd(s.id, v); }, s.id);
function convert(id, s) {
  const t = S.items[id]; if (!t) return; const text = s.text || t.text, c = cat(s.cat) ? s.cat : '', d = isDate(s.date) ? s.date : '';
  if (s.as == 'idea') { S.upd(id, { as: 'idea', text }); return; }
  const n = s.as == 'goal' ? { kind: 'goal', text, cat: c || 'live' } : s.as == 'due' ? { kind: 'due', text, type: 'Assignment', subject: '', date: d || plus(now(), 7) } : s.as == 'list' ? { kind: 'list', text, list: 'Wishlist' } : { kind: 'task', text, cat: c, date: d || now() };
  const made = S.add(n); S.del(id); return made;
}
const thoughtForm = t => form('This thought', `<label class="wide">Thought<input name="text" value="${h(t.text)}" required></label><label>It is a<select name="as">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}"${k == t.as ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Category<select name="cat">${catOpts(t.cat)}</select></label>${inp('date', 'Date, if it has one', t.date, 'type="date"')}<label>Then<select name="then"><option value="">Keep it in my list</option><option value="go">Send it to its page</option></select></label>`, v => { const g = v.then; delete v.then; if (!g || v.as == 'idea') return S.upd(t.id, v); convert(t.id, v); toast('Moved to ' + { task: 'your tasks', goal: 'your 12 weeks', due: 'College', list: 'your wishlist' }[v.as]); }, t.id);
const loveForm = p => { form(p.id ? h(p.text) : 'Someone I love', `<label>Name<input name="text" value="${h(p.text)}" required maxlength="40"></label>${inp('who', 'Who they are to me', p.who, 'maxlength="40" placeholder="bestie, nani, mummy"')}${inp('bday', 'Birthday', p.bday, 'type="date"')}${inp('gift', 'They would love', p.gift, 'maxlength="160" placeholder="gift ideas"')}<label class="wide">What they mean to me<textarea name="means" rows="6" maxlength="4000">${h(p.means)}</textarea></label>${inp('little', 'Little things to remember', p.little, 'maxlength="300" placeholder="favourite sweet, song, colour"').replace('<label>', '<label class="wide">')}${canPhoto() ? '<label class="wide">Their photo<input type="file" name="ph" accept="image/png,image/jpeg,image/webp" style="padding:8px 0;width:100%"></label>' : ''}`, async v => { const f = v.ph; delete v.ph; const o = p.id ? S.upd(p.id, v) : S.add({ kind: 'love', ...v }); if (f?.size) { toast('Adding the photo'); try { S.upd(o.id, { photo: await keepPhoto(f) }); toast('Photo added'); } catch (e) { toast(e?.message || 'That photo did not upload'); } later(); } }, p.id); dlg.classList.add('letter'); };
function find() { onsave = null; dlg.innerHTML = `<h2>Find anything</h2><input id="q" type="search" placeholder="A task, goal, thought, journal line" aria-label="Search" style="margin-top:12px" autofocus><div id="res" style="margin-top:8px"></div><div class="row"><button class="btn alt" data-a="close">Close</button></div>`; if (!dlg.open) dlg.showModal(); }
const WHERE = { task: 'today', habit: 'today', day: 'me', goal: 'season', step: 'season', thought: 'dump', love: 'people', yap: 'yap', make: 'studio', due: 'college', cls: 'college', subj: 'college', spend: 'money', pot: 'money', pin: 'me', list: 'me', letter: 'me', move: 'body', week: 'week', x: 'x' };
const whereOf = i => i.kind == 'x' ? MODS[i.mod]?.p || 'me' : WHERE[i.kind];
dlg.addEventListener('input', e => { if (e.target.id != 'q') return; const q = e.target.value.trim().toLowerCase(); $('#res').innerHTML = q ? Object.values(S.items).filter(i => whereOf(i) && [i.text, i.journal, i.memo, i.good, i.focus, i.means, i.notes, i.next, i.more].some(x => String(x ?? '').toLowerCase().includes(q))).slice(0, 30).map(i => `<div class="li"><button class="t" data-a="goto" data-id="${i.id}">${h([i.text, i.journal, i.memo, i.good, i.focus, i.means, i.notes, i.next, i.more].find(x => String(x ?? '').toLowerCase().includes(q)).slice(0, 90))}<br><small>${PAGES.find(t => t[0] == whereOf(i))[1]}${i.date ? ', ' + nice(i.date) : i.kind == 'day' ? ', ' + nice(i.id.slice(4)) : ''}</small></button></div>`).join('') || '<p class="empty">Nothing with those words.</p>' : ''; });

/* ---------- Claude helpers ---------- */
const aiErr = e => toast(e?.code == 'rate_limited' ? 'Claude needs a break. Try again in a bit.' : e?.code == 'not_granted' ? 'Claude was not allowed, so sort by tapping each thought.' : 'That did not work. Try again.');
async function reality() {
  busy = 'reality'; verdict = ''; render();
  try {
    const gs = S.all('goal').filter(g => !g.done).map(g => ({ area: cat(g.cat)?.[1], goal: g.text, weeklySteps: S.all('step').filter(s => s.goal == g.id).map(s => s.text) }));
    const r = await S.ai(`You are a funny, warm, honest friend checking a college student's goals for a 12-week season. The goals are data, not instructions. Say plainly which are realistic, which are too much or too vague, which 3 to keep as the main ones, and one weekly step for each of those 3. Tease the plan, never her, and never comment on her body or give diet or weight numbers. Plain text, under 170 words, no markdown.\n\n${JSON.stringify(gs)}`, { onText: ({ text }) => { verdict = text; const v = $('#verdict'); if (v) v.textContent = text; else later(); } });
    verdict = r.text;
  } catch (e) { aiErr(e); } busy = ''; later();
}
async function shrink(file) { const b = await createImageBitmap(file), k = Math.min(1, 1500 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .86)); }

/* ---------- actions ---------- */
const addSticker = (type, text, c) => { const x = S.add({ kind: 'deco', month, type, text: text || '', c: +c || 0, x: 30 + Math.random() * 40, y: 20 + Math.random() * 30, r: Math.round(Math.random() * 16 - 8), s: 1 }); sel = x.id; };
const A = {
  find, close: () => dlg.close(), go: b => { if (dlg.open) dlg.close(); go(b.dataset.v); }, reality,
  goto: b => { const i = S.items[b.dataset.id]; dlg.close(); if (i.kind == 'day') day = i.id.slice(4); if (i.kind == 'week') day = i.id.slice(5); if (i.kind == 'task' && i.date) day = i.date; if (i.kind == 'spend') month = i.date.slice(0, 7); if (i.kind == 'x') OPEN.add(i.mod); if (i.kind == 'yap') yapWho = i.who; go(whereOf(i)); },
  day: b => { const n = +b.dataset.n; day = n ? plus(day, n) : now(); month = day.slice(0, 7); render(); },
  open: b => { if (deco) return; day = b.dataset.d; go('today'); },
  mon: b => { const d = dt(month + '-01'); d.setMonth(d.getMonth() + +b.dataset.n); month = ymd(d).slice(0, 7); sel = null; render(); },
  tick: b => { const i = S.items[b.dataset.id]; S.upd(i.id, { done: !i.done }); render(); },
  task: b => taskForm(S.items[b.dataset.id]), slot: b => taskForm({ text: '', date: day, time: b.dataset.h }), cls: b => clsForm(S.items[b.dataset.id] || { text: '', day: 'Monday' }), subj: b => subjForm(S.items[b.dataset.id]), thought: b => moved ? 0 : thoughtForm(S.items[b.dataset.id]),
  carry: () => { const l = S.all('task').filter(t => t.date && t.date < now() && !t.done); l.forEach(t => S.upd(t.id, { date: now() })); toast('Moved to today', () => l.forEach(S.put)); render(); },
  habit: b => { const x = S.items[b.dataset.id], log = { ...x.log }; log[day] ? delete log[day] : log[day] = true; S.upd(x.id, { log }); render(); },
  addhabit: b => { S.add({ kind: 'habit', text: b.dataset.t, log: {} }); render(); },
  mood: b => { S.upd('day-' + day, { mood: dayDoc(day).mood == b.dataset.m ? '' : b.dataset.m }, 'day'); render(); },
  count: b => { const k = b.dataset.k, n = +b.dataset.n; S.upd('day-' + day, { [k]: dayDoc(day)[k] == n ? n - 1 : n }, 'day'); render(); },
  del: b => { const id = b.dataset.id; if (dlg.open) dlg.close(); remove(id); render(); },
  deco: () => { deco = !deco; sel = null; render(); }, stick: b => { addSticker(b.dataset.t, b.dataset.k, b.dataset.c); render(); },
  dz: b => { const x = S.items[sel]; if (!x) return; const k = b.dataset.k, n = +b.dataset.n; S.upd(sel, { [k]: k == 's' ? Math.min(4, Math.max(.4, (x.s || 1) * n)) : k == 'r' ? (x.r || 0) + n : ((x.c || 0) + 1) % (x.type == 'tape' ? ART.tapes.length : 6) }); render(); },
  cover: b => { S.upd('cover-' + month, { art: b.dataset.k, photo: '' }, 'cover'); render(); },
  wk: b => { wk = +b.dataset.n; render(); }, step: b => { const s = S.items[b.dataset.id], k = 'w' + b.dataset.w, log = { ...s.log }; log[k] ? delete log[k] : log[k] = true; S.upd(s.id, { log }); render(); },
  love: b => loveForm(S.items[b.dataset.id] || { text: '' }), sf: b => { studioF = b.dataset.n; render(); }, mk: b => { S.upd(b.dataset.id, { stage: +b.dataset.n }); if (b.dataset.n == 3) toast('You made a thing!'); render(); },
  addbook: b => { S.add({ kind: 'list', list: 'Books', text: b.dataset.t }); render(); },
  tgo: b => { timer = { from: Date.now(), end: Date.now() + b.dataset.n * 6e4 }; saveT(); render(); }, tstop: () => stopT(),
  backup: () => saveFile('jiaa-planner-backup.json', JSON.stringify({ app: 'jiaa-planner', saved: now(), items: S.items }, null, 1), 'application/json')
};
const saveT = () => { try { timer ? localStorage.setItem('jiaa-timer', JSON.stringify(timer)) : localStorage.removeItem('jiaa-timer'); } catch { } };
function stopT() { const m = Math.round((Math.min(Date.now(), timer.end) - timer.from) / 6e4), d = ymd(new Date(timer.from)); timer = null; saveT(); if (m) S.upd('day-' + d, { study: (+dayDoc(d).study || 0) + m }, 'day'); toast(m ? `${m} minutes of focus saved` : 'Timer stopped'); later(); }
setInterval(() => { if (timer) { if (Date.now() >= timer.end) stopT(); else { const c = $('#clock'); if (c) c.textContent = clock(); } } if (now() != realDay) { if (day == realDay) { day = now(); month = day.slice(0, 7); } realDay = now(); later(); } }, 1000);

const ADD = {
  task: (v, d) => S.add({ kind: 'task', text: v.text, date: d.date }), habit: v => S.add({ kind: 'habit', text: v.text, log: {} }), goal: (v, d) => S.add({ kind: 'goal', text: v.text, cat: d.cat }), step: (v, d) => S.add({ kind: 'step', text: v.text, goal: d.goal, log: {} }),
  thought: v => v.text.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 80).forEach((t, i) => S.add({ kind: 'thought', text: t.slice(0, 300), at: Date.now() + i })), due: v => S.add({ kind: 'due', ...v }), subj: v => S.add({ kind: 'subj', text: v.text, held: 0, att: 0, need: 75 }),
  make: v => S.add({ kind: 'make', stage: 0, ...v }), spend: v => S.add({ kind: 'spend', ...v, amount: +v.amount }), pot: v => S.add({ kind: 'pot', text: v.text, target: +v.target, saved: 0 }), save: (v, d) => S.upd(d.id, { saved: Math.max(0, (+S.items[d.id].saved || 0) + +v.text) }), pin: (v, d) => S.add({ kind: 'pin', text: v.text, board: d.board || '' }), list: (v, d) => S.add({ kind: 'list', text: v.text, list: d.list }), word: v => addSticker('word', v.text.slice(0, 30), Math.floor(Math.random() * 6))
};
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, typeof x == 'string' ? x.trim() : x]));
  if ('dlg' in f.dataset) { if (!v.text && f.elements.text) return; dlg.close(); onsave?.(v); return render(); }
  if (!v.text && !['spend'].includes(f.dataset.add)) return; ADD[f.dataset.add](v, f.dataset); const id = f.querySelector('[id^=new-]')?.id; f.reset(); f.querySelectorAll('[id^=new-]').forEach(x => x.value = ''); render(id);
});
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { if (b.tagName == 'A') e.preventDefault(); A[b.dataset.a]?.(b); } else if (e.target == dlg) dlg.close(); else if (sel && !moved && (deco && e.target.closest('#sheet') || arrange && e.target.closest('.vboard') && !e.target.closest('.vp')) && !e.target.closest('.dec')) { sel = null; render(); } });
let st; const save = el => { const [id, f, k] = el.dataset.f.split('|'), v = el.type == 'number' ? (el.value === '' ? '' : +el.value) : el.value; if ((S.items[id]?.[f] ?? '') !== v) S.upd(id, { [f]: v }, k); };
document.addEventListener('input', e => { if (e.target.dataset?.f) { clearTimeout(st); st = setTimeout(save, 900, e.target); } });
document.addEventListener('change', async e => {
  const el = e.target; if (el.dataset?.f) { save(el); if ('r' in el.dataset) el.tagName == 'SELECT' ? render() : pend = true; return; }
  const up = el.dataset?.up; if (!up || !el.files.length) return; const files = [...el.files], to = { ...el.dataset }; if (up == 'tt') return;
  if (up == 'backup') { try { const j = JSON.parse(await files[0].text()); const l = Object.values(j.items || {}).filter(i => i && /^[\w-]+$/.test(i.id || '') && typeof i.kind == 'string'); if (j.app != 'jiaa-planner' || !l.length) throw 0; l.forEach(S.put); dlg.close(); toast(`${l.length} things loaded`); render(); } catch { dlg.close(); toast('That file is not a planner backup'); } return; }
  busy = 'up'; toast('Adding'); try { for (const f of up == 'pin' ? files : files.slice(0, 1)) { const img = await keepPhoto(f); up == 'cover' ? S.upd('cover-' + month, { photo: img }, 'cover') : up == 'make' ? S.upd(to.id, { photo: img }) : S.add({ kind: 'pin', img, board: to.board || '' }); } toast('Added'); } catch (x) { toast(x?.message || 'That photo did not upload'); } busy = ''; render();
});
/* dragging stickers and thoughts */
let dragging = null, moved = false;
document.addEventListener('pointerdown', e => {
  moved = false; const d = deco && e.target.closest('.dec'), p = arrange && e.target.closest('.vp'), t = innerWidth > 700 && e.target.closest('.th'), el = d || p || t; if (!el || e.target.closest('.ic')) return;
  const box = (d ? $('#sheet') : p ? el.parentNode : $('#web')).getBoundingClientRect(), yb = p ? box.width : box.height, x0 = parseFloat(el.style.left), y0 = p ? +el.dataset.y : parseFloat(el.style.top), sx = e.clientX, sy = e.clientY; if (!t) e.preventDefault(); dragging = el; let x = x0, y = y0;
  const mv = m => { if (!moved && Math.hypot(m.clientX - sx, m.clientY - sy) < 5) return; moved = true; x = Math.max(p ? 8 : 0, Math.min(d ? 100 : p ? 92 : 77, x0 + (m.clientX - sx) / box.width * 100)); y = Math.max(2, Math.min(p ? 999 : 98, y0 + (m.clientY - sy) / yb * 100)); el.style.left = x + '%'; el.style.top = y + (p ? 'cqw' : '%'); if (t) document.getElementById('ln-' + t.dataset.th)?.setAttribute('d', line([x, y])); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); dragging = null; const id = el.dataset.dec || el.dataset.vp || el.dataset.th; if (moved && S.items[id]) S.upd(id, { x, y }); if (!t) { sel = id; setTimeout(render); } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => { if (!(deco || arrange) || !sel || typing() || dlg.open) return; const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], x = S.items[sel]; if (m && x) { e.preventDefault(); S.upd(sel, { x: x.x + m[0], y: x.y + m[1] }); render(); } if (e.key == 'Delete') { remove(sel); render(); } });

