// Pictures, doodles, stickers and covers. Photo pieces live in pics/.
const ART = {}, pic = (n, a = '', c = '') => `<img src="pics/${n}.webp" alt="${a}" class="${c}" draggable="false">`;
const svg = (b, v = '0 0 64 64', c = '') => `<svg viewBox="${v}" class="${c}" aria-hidden="true">${b}</svg>`;
const ink = (d, v = '0 0 64 64', c = '') => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, v, 'doodle ' + c);
ART.doodle = {
  heart: ink('M33 55C12 40 5 27 10 16c6-10 19-6 22 8C36 9 50 5 55 17c4 12-8 26-23 39'),
  star: ink('M13 57L31 5l15 51L5 24l54-3L12 57'),
  shine: ink('M12 50l6-20M28 54l16-22M36 60l20-6'),
  swirl: ink('M4 40c10-22 26-24 26-10S14 42 20 28 46 8 60 20'),
  arrow: ink('M6 12c18-4 40 6 46 38M40 42l13 10 6-16'),
  underline: ink('M3 10c40-7 90-8 150-4-50 0-90 3-120 8 40-4 80-4 112-1', '0 0 156 18')
};
ART.sticker = {
  golden: pic('scene'), puppy: pic('campfire'), face: pic('mushroom'), roses: pic('tent'), coffee: pic('mug2'), latte: pic('mug2'), iced: pic('mug'), bow: pic('leaf'),
  star: pic('star'), heart: pic('heart'), flower: pic('daisy'), daisy: pic('daisy'), sunflower: pic('leaf'), moon: pic('moon'), fit1: pic('compass'), fit2: pic('pack'), fit3: pic('fern'),
  paw: svg('<g fill="#2b1c12" stroke="#fcf8ee" stroke-width="5" paint-order="stroke"><ellipse cx="14" cy="28" rx="6" ry="8"/><ellipse cx="26" cy="15" rx="6" ry="9"/><ellipse cx="41" cy="15" rx="6" ry="9"/><ellipse cx="53" cy="28" rx="6" ry="8"/><path d="M33 31c11 0 18 12 17 19-2 8-11 4-17 4s-15 4-17-4c-1-7 6-19 17-19z"/></g>'),
  bone: svg('<path d="M16 24c-8-10-18 2-9 8-9 6 1 18 9 8h32c8 10 18-2 9-8 9-6-1-18-9-8z" fill="#e9cf9f" stroke="#fcf8ee" stroke-width="4"/>'),
  croissant: svg('<path d="M6 44C4 24 18 10 34 10s28 14 24 34c-5 3-9 0-10-5-3-9-8-13-16-13s-13 4-15 13c-2 5-7 8-11 5z" fill="#c98440" stroke="#fcf8ee" stroke-width="4" paint-order="stroke"/><path d="M19 17l5 11M33 10v16M47 16l-6 12" stroke="#7a431a" stroke-width="2.500" stroke-linecap="round"/>'),
  book: svg('<path d="M12 6h38v52H12z" fill="#5a3320" stroke="#fcf8ee" stroke-width="4" paint-order="stroke"/><path d="M12 6h7v52h-7z" fill="#3c0b13"/><path d="M26 18h18v9H26z" fill="#f3ead9"/>'),
  plane: svg('<path d="M4 32L60 6 46 58 30 41z" fill="#f3ead9" stroke="#fff" stroke-width="2"/><path d="M60 6L30 41l-3 15-7-20z" fill="#b9a98b"/>'),
  disco: svg('<circle cx="32" cy="34" r="26" fill="#8fa3bb" stroke="#fcf8ee" stroke-width="4"/><path d="M8 24h48M6 34h52M8 45h48M32 8v52M32 8c-18 14-18 38 0 52M32 8c18 14 18 38 0 52" stroke="#e8eef6" stroke-width="2" fill="none"/>')
};
ART.palette = ['golden', 'puppy', 'face', 'roses', 'coffee', 'latte', 'iced', 'bow', 'star', 'heart', 'daisy', 'flower', 'sunflower', 'moon', 'fit1', 'fit2', 'fit3', 'paw', 'bone', 'book', 'croissant', 'plane', 'disco'];
ART.words = ['Exam', 'Killed it', 'Payday', 'Day off', 'Due', 'Big day', 'Birthday', 'Coffee date', 'Rest', 'Trip', 'Craft day', 'Shipped it'];
ART.wordColors = [['#1e3528', '#fff'], ['#5a3320', '#fff'], ['#dd9a33', '#1c120d'], ['#2b1c12', '#f3ead9'], ['#f3ead9', '#1e3528'], ['#111', '#fff']];
ART.tapes = ['repeating-linear-gradient(90deg,#5a3320 0 9px,#f3ead9 9px 18px)', 'linear-gradient(90deg,#3f6b5288 50%,transparent 50%) 0 0/16px 16px,linear-gradient(#3f6b5288 50%,transparent 50%) 0 0/16px 16px,#eef3f8', 'radial-gradient(circle,#fff 0 2.500px,transparent 3px) 0 0/14px 14px,#dd9a33', 'repeating-linear-gradient(45deg,#2b1c12 0 6px,#b98d5f 6px 12px)', 'linear-gradient(#e9d9b3dd,#dfcb9cdd)'];
ART.covers = {
  moon: { name: 'Moon', bg: 'radial-gradient(circle at 76% 50%,#3f6b52 0,#1e3528 46%,#0d1a13)', ink: '#f3ead9', art: pic('moon') + `<span class="s1">${pic('star')}</span><span class="s2">${pic('star')}</span>` },
  golden: { name: 'Golden', bg: 'url(pics/denim.webp)', ink: '#fcf8ee', art: pic('scene') },
  coffee: { name: 'Coffee', bg: 'repeating-linear-gradient(90deg,#2b1c12 0 60px,#341e16 60px 120px)', ink: '#ecd3a8', art: pic('mug2') },
  roses: { name: 'Roses', bg: '#5a3320', ink: '#f3ead9', art: pic('tent') },
  sun: { name: 'Sunflower', bg: '#dd9a33', ink: '#2b1c12', art: pic('leaf') },
  daisies: { name: 'Daisies', bg: 'url(pics/topo.webp) center 30%/cover', ink: '#fcf8ee', art: pic('campfire') }
};
const faces = { Glowing: ['#dd9a33', 'M20 36c6 12 18 12 24 0z'], Good: ['#a3bf9f', 'M21 38c6 7 16 7 22 0'], Meh: ['#e3cda4', 'M22 41h20'], Tired: ['#9a7458', 'M26 43c4-4 8-4 12 0'], Stressed: ['#b4512c', 'M20 42l5-5 5 5 5-5 5 5 4-4'], Low: ['#4f6b57', 'M22 44c6-8 14-8 20 0'] };
ART.moods = Object.keys(faces); ART.moodColor = m => (faces[m] || [])[0];
ART.face = m => { const [c, d] = faces[m], k = /Low|Stressed|Tired/.test(m) ? '#fff' : '#1c120d'; return svg(`<path d="M32 4c17-1 29 11 28 27 1 17-10 29-28 29S3 49 4 32C4 15 16 4 32 4z" fill="${c}" stroke="#fffdf6" stroke-width="4"/>${m == 'Tired' ? `<path d="M18 27h8M38 27h8" stroke="${k}" stroke-width="3.500" stroke-linecap="round"/>` : `<circle cx="23" cy="26" r="3.500" fill="${k}"/><circle cx="41" cy="26" r="3.500" fill="${k}"/>`}<path d="${d}" fill="${m == 'Glowing' ? k : 'none'}" stroke="${k}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`); };
ART.glass = svg('<path class="fill" d="M16 24h32l-3 32H19z"/><path d="M14 8h36l-5 48H19z" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/>');
ART.lights = `<div class="lights" aria-hidden="true">${svg(`<path d="M0 8Q150 60 300 20T600 24T900 16T1200 10" fill="none" stroke="#241610" stroke-width="2.500"/>` + Array.from({ length: 17 }, (_, i) => { const x = 35 + i * 70, y = [22, 31, 35, 31, 24, 19, 19, 22, 26, 26, 22, 18, 17, 18, 17, 14, 11][i]; return `<g class="b${i % 3}"><circle cx="${x}" cy="${y + 13}" r="20" fill="#ffcf70" opacity=".3"/><path d="M${x - 3} ${y}h6v5h-6z" fill="#241610"/><path d="M${x} ${y + 4}c7 5 7 17 0 20-7-3-7-15 0-20z" fill="#ffeab8"/></g>`; }).join(''), '0 0 1200 62')}</div>`;
ART.scissors = svg('<g stroke="#fcf8ee" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><path d="M70 78L190 22c8-3 12 4 6 9L82 96zM70 74l120 56c8 3 12-4 6-9L82 56z" fill="#c9d3df"/><path d="M58 30a26 20 0 1 0-4 36l26 14 8-16-12-10c4-10-6-22-18-24zm-8 14c8 2 10 10 4 14s-18 0-20-6 6-10 16-8zM58 122a26 20 0 1 1-4-36l26-14 8 16-12 10c4 10-6 22-18 24zm-8-14c8-2 10-10 4-14s-18 0-20 6 6 10 16 8z" fill="#dd9a33" fill-rule="evenodd"/></g><circle cx="86" cy="76" r="4" fill="#33415a"/>', '0 0 210 152');
ART.pennant = svg('<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#23422f"/><stop offset=".25" stop-color="#3f6b52"/><stop offset=".55" stop-color="#335a45"/><stop offset="1" stop-color="#3f6b52"/></linearGradient></defs><path d="M18 8L334 74 18 146z" fill="#fcf8ee" stroke="#fcf8ee" stroke-width="10" stroke-linejoin="round"/><path d="M18 8L334 74 18 146z" fill="url(#pg)"/><path d="M14 4h22v146H14z" fill="#dd9a33"/><path d="M42 24L302 74 42 130z" fill="none" stroke="#dd9a33" stroke-width="2.5" stroke-dasharray="8 6"/><path d="M14 30l-12-5M14 62l-12-5M14 94l-12 5M14 126l-12 5" stroke="#f3ead9" stroke-width="5" stroke-linecap="round"/><text x="52" y="94" font-family="Anton,Impact,sans-serif" font-size="50" fill="#fbf6ea" textLength="160" lengthAdjust="spacingAndGlyphs">COLLEGE</text>', '0 0 342 154');
ART.sticker = { ...Object.fromEntries(['scene', 'campfire', 'tent', 'pack', 'compass', 'mug', 'mug2', 'mushroom', 'leaf', 'fern', 'daisy', 'moon', 'star', 'heart', 'crescent', 'bolt', 'dumbbell', 'pencil'].map(k => [k, pic(k)])), plane2: pic('plane'), paw: ART.sticker.paw, book: ART.sticker.book, disco: ART.sticker.disco };
ART.palette = Object.keys(ART.sticker);
ART.covers = {
  moon: ART.covers.moon, scene: { name: 'Mountains', bg: 'url(pics/denim-dark.webp)', ink: '#f3ead9', art: pic('scene') }, camp: { name: 'Campfire', bg: '#5a3320', ink: '#f6e0b0', art: pic('campfire') }, tent: { name: 'Under the stars', bg: 'url(pics/topo.webp) center/cover', ink: '#f3ead9', art: pic('tent') },
  coffee: { name: 'Coffee', bg: 'url(pics/wood.webp) center/cover', ink: '#f6e3c0', art: pic('mug') }, map: { name: 'Map', bg: 'url(pics/topo2.webp) center/cover', ink: '#1e3528', art: pic('compass') }
};
