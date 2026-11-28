/* Drift — a slow feed of the real world.
   Sources: Pixabay and Pexels (cinematic stock footage, each needs a free key), Wikimedia Commons (freely licensed footage, no key),
   and Instagram picks you paste in (played through Instagram's own embed). */
'use strict';

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const PEXELS = 'https://api.pexels.com/videos/search';
const PIXABAY = 'https://pixabay.com/api/videos/';
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

/* ---------------- channels ----------------
   px: Pexels search phrases (polished, mostly vertical).  q: Commons search phrases (real places, mixed quality). */
const TOPICS = [
  { id: 'all',   name: 'Everything', dot: '#efe9dd', blurb: 'A little of everywhere. Every channel, shuffled.' },
  { id: 'wild',  name: 'Wild',  dot: '#c8a26b', blurb: 'Animals going about their business.',
    px: ['wildlife', 'deer in forest', 'birds flying slow motion', 'whale ocean aerial', 'fox in snow', 'elephants walking', 'wild horses running',
         'bear river', 'sea turtle underwater', 'flamingos', 'owl', 'butterfly flower macro', 'penguins', 'lion savanna', 'bison', 'jellyfish'],
    q: ['birds nest', 'deer forest', 'elephants herd', 'whales', 'bison herd', 'wildlife refuge', 'sea lions', 'penguins colony', 'butterfly flowers',
        'salmon run', 'flock of birds flying', 'fox', 'otters', 'owl', 'turtles beach', 'wild horses', 'monkeys forest', 'eagle', 'hummingbird', 'seals', 'aquarium fish'] },
  { id: 'land',  name: 'Land',  dot: '#7fa36a', blurb: 'Mountains, valleys and the long view.',
    px: ['mountain aerial drone', 'waterfall forest', 'misty forest', 'canyon drone', 'lavender field', 'autumn forest aerial', 'desert dunes aerial',
         'coastline cliffs drone', 'alpine lake', 'glacier aerial', 'volcano', 'rice terraces', 'rolling hills fog', 'snowy mountains drone', 'redwood forest', 'iceland landscape'],
    q: ['panorama mountain', 'waterfall', 'canyon aerial', 'lake sunrise', 'glacier', 'desert dunes', 'sea cliffs coast', 'forest fog', 'volcano lava',
        'river valley aerial', 'national park scenic', 'alpine meadow', 'autumn forest aerial', 'fjord', 'rice terraces', 'geyser', 'drone landscape', 'snowy mountains aerial'] },
  { id: 'sky',   name: 'Sky',   dot: '#8db4d8', blurb: 'Weather, stars and light.',
    px: ['aurora borealis', 'clouds timelapse', 'milky way timelapse', 'sunset sky', 'lightning storm', 'sunrise timelapse', 'stars night sky',
         'fog rolling', 'rainbow', 'dramatic clouds', 'moon rising', 'golden hour clouds', 'snow falling'],
    q: ['aurora borealis', 'milky way timelapse', 'clouds timelapse', 'sunset timelapse', 'thunderstorm lightning', 'moonrise', 'night sky stars timelapse',
        'fog rolling hills', 'rainbow', 'storm clouds timelapse', 'sunrise timelapse mountains', 'snowfall', 'solar eclipse', 'cloud inversion'] },
  { id: 'water', name: 'Water', dot: '#5fa8a0', blurb: 'Oceans, rivers and everything that flows.',
    px: ['ocean waves aerial', 'beach drone', 'river rapids', 'underwater coral reef', 'lake reflection', 'surfing wave', 'waterfall slow motion',
         'tide pool', 'crystal clear water', 'sea ice', 'kayak lake', 'rain on water', 'waves crashing rocks', 'mangrove river aerial'],
    q: ['ocean waves', 'beach waves', 'surf', 'river rapids', 'kayaking river', 'coral reef underwater', 'underwater fish', 'tide pools', 'ice floes',
        'waves crashing rocks', 'harbour boats', 'sailing', 'creek stream forest', 'waterfall slow motion', 'lake reflection', 'jellyfish'] },
  { id: 'city',  name: 'Cities', dot: '#e3a15a', blurb: 'Skylines, streets and lights after dark.',
    px: ['city night timelapse', 'tokyo street night', 'city skyline drone', 'rainy street night neon', 'old town street europe', 'traffic lights timelapse',
         'night market', 'hong kong street', 'new york street', 'rooftop city sunset', 'subway station', 'city lights aerial night', 'istanbul', 'venice canal'],
    q: ['city skyline timelapse', 'city night timelapse', 'harbour night lights', 'traffic night timelapse', 'old town street', 'bridge night lights',
        'metro station timelapse', 'rooftop city view', 'city aerial drone', 'market street', 'tram street', 'skyscrapers clouds timelapse', 'city rain night', 'night market'] },
  { id: 'built', name: 'Built', dot: '#b7b2a4', blurb: 'Things being made, moved and kept running.',
    px: ['construction site timelapse', 'crane construction', 'bridge aerial', 'train passing mountains', 'wind turbines aerial', 'harbor cranes container',
         'lighthouse waves', 'welding sparks', 'steam locomotive', 'cable car', 'dam aerial', 'highway interchange aerial night', 'ship at sea aerial', 'windmill field'],
    q: ['construction timelapse', 'bridge construction', 'crane construction site', 'railway timelapse', 'container ship port cranes', 'wind turbines', 'dam spillway',
        'steam locomotive', 'tunnel boring', 'lighthouse', 'ship launch', 'highway interchange aerial', 'excavator', 'quarry', 'cable car mountain', 'canal lock', 'windmill'] },
  { id: 'afield', name: 'Afield', dot: '#d97757', blurb: 'Trails, camps and people out in it.',
    px: ['hiking mountain trail', 'camping campfire', 'kayaking', 'cycling mountain road', 'road trip drone', 'rock climbing', 'skiing powder', 'surfer walking beach',
         'tent sunrise mountains', 'trail running', 'canoe misty lake', 'backpacker ridge', 'hot air balloon', 'paragliding', 'van life'],
    q: ['hiking trail', 'camping campfire', 'trail running mountain', 'canoe lake', 'backpacking', 'rock climbing', 'cross-country skiing', 'cycling mountain pass',
        'national forest recreation', 'fly fishing river', 'mountain biking trail', 'horseback trail', 'snowshoeing', 'sailing boat', 'sea kayak', 'via ferrata', 'paragliding', 'hot air balloon'] },
  { id: 'people', name: 'People', dot: '#c98ab0', blurb: 'Ordinary life, done with care.',
    px: ['street market vendors', 'fisherman boat morning', 'farmer harvest field', 'cafe window rain', 'baker kneading bread', 'pottery hands wheel',
         'kids playing beach', 'old man garden', 'dog running beach', 'street food cooking', 'grandmother cooking', 'lanterns night river', 'people walking city rain umbrella', 'cyclist countryside', 'tea ceremony', 'shepherd sheep', 'fishing net', 'harvest wheat', 'woman walking forest', 'boat market'],
    q: ['street market', 'fishermen boats', 'harvest field', 'shepherd sheep', 'festival lanterns', 'market vendors', 'fishing village', 'rice harvest', 'tea plantation', 'farmers market'] },
  { id: 'picks', name: 'Picks', dot: '#f2c58d', blurb: 'Instagram posts you added, in their own player.' },
];
const topicById = (id) => TOPICS.find((t) => t.id === id) || TOPICS[0];

/* Things that are on Commons but are not "the world": lab footage, politics, war, disasters, bulletins, promos, screen recordings. */
const BLOCK = /\b(cells?|cellular|protein|kinase|signall?ing|assay|mice|mouse|zebrafish|drosophila|neurons?|molecul\w*|embryos?|microscop\w*|in vitro|in vivo|attack|missile|war|battle|military|army|troops|navy|soldiers?|exercise|promo|animation|animated|3d|render\w*|simulation|interview|lecture|speech|conference|press|meeting|parliament|rally|protest|election|minister|president|anatomy|surgery|patient|tutorial|wikipedia|wikimedia|wikimania|wikidata|logo|trailer|advert\w*|commercial|football|soccer|concert|dance|dancing|screencast|screen recording|gameplay|minecraft|webinar|podcast|talk|discussion|testimony|debate|ceremony|award|sermon|wedding|destruction|destroyed|bomb\w*|shelling|explosion|funeral|accident|crash\w*|wreck\w*|emergency|evacuat\w*|forecast|outlook|briefing|bulletin|update|wrap-?up|season|health|disease|virus|vaccine|hospital|pollution|disaster|damage|flood\w*|hurricane|typhoon|cyclone|tornado|wildfire|smoke|NOAA|NESDIS|CIRA|GOES|satellite|news|report|climate|environmental|epa|agency|department|ministry|overview|introduction|presentation|inspection\w*|safety|training|explain\w*|how to|lesson|class|students?|school|university|campus|museum tour|exhibit|finance|airmen?|sergeant|lieutenant|colonel|squadron|wing|air force|marines?|dvids|base|humanitarian|aid|convoy|close ?out|donbas|governor|mayor|council|municipal|administration|official|visit|delegation|opening|launch event|anniversary|celebration|parade)\b/i;
/* Cyrillic-titled uploads on Commons are overwhelmingly municipal press footage, not landscapes. */
const CYRILLIC = /[\u0400-\u04FF]/;

/* ---------------- state ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('drift.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('drift.' + k, JSON.stringify(v)); } catch { /* private mode etc. */ } },
};
const DEFAULT_PICKS = [
  'https://www.instagram.com/p/DavgtbvgvXK/',
  'https://www.instagram.com/p/DIeOvVOpIym/',
  'https://www.instagram.com/p/DffiFvAy7z5/',
  'https://www.instagram.com/p/DUq0dUqjSgl/',
];
const state = {
  topic: topicById(store.get('topic', 'all')),
  sound: store.get('sound', false),
  pexelsKey: store.get('pexelsKey', ''),
  pexelsOk: null,
  pixabayKey: store.get('pixabayKey', ''),
  pixabayOk: null,
  useCommons: store.get('useCommons', null),   // resolved below: off once a stock key exists, unless you switched it on yourself
  picks: store.get('picks', DEFAULT_PICKS),
  saved: store.get('saved', []),
  hidden: new Set(store.get('hidden', [])),
  items: [], seen: new Set(), recent: [],
  active: -1, current: null, loading: false, exhausted: 0, sinceRest: 0, gen: 0,
};

if (state.useCommons == null) state.useCommons = !(state.pixabayKey || state.pexelsKey);
state.saved = state.saved.filter((s) => s && (s.id || s.pageid)).map((s) => (s.id ? s : { ...s, id: 'c' + s.pageid, source: 'commons' }));

const app = $('#app'), feed = $('#feed'), toast = $('#toast');
const notes = $('#notes'), notesBody = $('#notesBody');
const railLeft = $('#railLeft'), scrim = $('#scrim');
const cardTpl = $('#cardTpl');

/* ---------------- helpers ---------------- */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const fmtDur = (s) => { s = Math.round(s || 0); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const phone = () => window.innerWidth < 700;
/* Pixels the card can actually show on the long side. A 1080p file already covers a Retina laptop; 4K only pays off on big high-density screens. */
const needPx = () => window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
const wantUltra = () => needPx() > 2200;

function cleanTitle(t) {
  let s = t.replace(/^File:/, '')
    .replace(/\.[a-z0-9]{2,4}$/i, '')
    .replace(/\s*\(\d{6,}\)\s*/g, ' ')
    .replace(/\s*[-–]\s*(nolabel|no label|b-roll)\b.*$/i, '')
    .replace(/\s*\((CIRA|NESDIS|SVS|ESA|NASA)[^)]*\)/gi, '')
    .replace(/_/g, ' ')
    .replace(/[-\s]*-?\d{1,3}\.\d{3,}\s*[-, ]\s*-?\d{1,3}\.\d{3,}/g, '')
    .replace(/^\s*\d{4}-\d{2}-\d{2}([ T_-]\d{2}[-:.]\d{2}([-:.]\d{2})?)?[\s-]*/g, '')
    .replace(/^\s*\d{8}(?:[-_ ][A-Z]{2,6}){0,3}[-_ ]\d{2,6}(?:[-_ ]|$)/, '')
    .replace(/^\s*\d{8}[-_ ]+/, '')
    .replace(/\b(DSCF?|DSCN|IMG|MVI|VID|GOPR|GX|DJI|PXL|MOV|P)[ _-]?\d{3,}\b/gi, '')
    .replace(/\b4k\b|\buhd\b|\bhd\b|\b1080p\b|\b720p\b|\b60 ?fps\b|\b30 ?fps\b/gi, '')
    .trim();
  s = s.replace(/\s*\(\d{1,2}\)\s*$/, '');
  s = s.replace(/[\s-]*\b\d{8}(?:[ _-]\d{4,6})?(?:[ _-][A-Z]{0,2}\d{3,5})?\s*$/i, '').replace(/[\s-]*\b[A-Z]{1,2}\d{3,5}\s*$/, '');
  if (!/\s/.test(s) && /-/.test(s)) s = s.replace(/-+/g, ' ');
  if (!/\s/.test(s) && /[a-z][A-Z]/.test(s)) s = s.replace(/([a-z])([A-Z])/g, '$1 $2');
  s = s.replace(/\(\s*\)/g, '').replace(/\s+\)/g, ')').replace(/\(\s+/g, '(').replace(/\s*[-–,]\s*$/, '').replace(/\s{2,}/g, ' ').trim();
  if (s.length < 3) s = t.replace(/^File:/, '').replace(/\.[a-z0-9]{2,4}$/i, '').replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function niceDate(s) {
  const m = s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/) || s.match(/\b(\d{4})\b/);
  if (!m) return s.length > 40 ? '' : s;
  return m.length === 4 ? `${m[1]}-${m[2]}-${m[3]}` : m[1];
}
function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}
function wikiLinks(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  const out = new Map();
  $$('a[href]', doc).forEach((a) => {
    const m = (a.getAttribute('href') || '').match(/^(?:https?:)?\/\/([a-z-]+)\.wikipedia\.org\/wiki\/([^#?]+)/i);
    if (!m) return;
    const title = decodeURIComponent(m[2]).replace(/_/g, ' ');
    if (!out.has(title)) out.set(title, { title, href: `https://${m[1]}.wikipedia.org/wiki/${m[2]}` });
  });
  return Array.from(out.values()).slice(0, 6);
}
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove('show'), 1800);
}

/* ---------------- source: Wikimedia Commons ---------------- */
function commonsItem(page, topicId) {
  const vi = page.videoinfo && page.videoinfo[0];
  if (!vi || !vi.width) return null;
  if (BLOCK.test(page.title) || CYRILLIC.test(page.title)) return null;
  const dur = vi.duration || 0;
  if (Math.max(vi.width, vi.height) < 1280) return null;
  if (dur < 5 || dur > 240) return null;

  const ders = (vi.derivatives || []).filter((d) => d.type && d.type.startsWith('video/') && d.src);
  if (!ders.some((d) => /^1080p/.test(d.transcodekey || ''))) return null;   // a 1080p transcode is the cheapest quality signal there is
  const sources = [];
  const add = (re) => { const d = ders.find((x) => re.test(x.transcodekey || '')); if (d && !sources.some((s) => s.src === d.src)) sources.push({ src: d.src, type: d.type }); };
  (phone() ? [/^720p.*webm/, /^1080p.*webm/, /^480p.*webm/] : [/^1080p.*webm/, /^720p.*webm/, /^480p.*webm/]).forEach(add);
  add(/mpeg4/);
  if (/^video\/(webm|mp4)/.test(vi.mime || '')) sources.push({ src: vi.url, type: vi.mime });
  add(/^360p.*webm/);

  const em = vi.extmetadata || {};
  const v = (k) => (em[k] && em[k].value) || '';
  const desc = v('ImageDescription');
  if (BLOCK.test(htmlToText(desc).slice(0, 160))) return null;
  const coords = (page.coordinates && page.coordinates[0]) || null;
  const gpsLat = parseFloat(v('GPSLatitude')), gpsLon = parseFloat(v('GPSLongitude'));
  return {
    kind: 'clip', source: 'commons', id: 'c' + page.pageid,
    title: cleanTitle(v('ObjectName') && v('ObjectName').length < 90 ? v('ObjectName') : page.title) || cleanTitle(page.title),
    desc: htmlToText(desc), links: wikiLinks(desc),
    author: htmlToText(v('Artist')) || htmlToText(v('Credit')) || 'Unknown',
    licence: v('LicenseShortName') || 'See source', licenceUrl: v('LicenseUrl') || '',
    date: niceDate(htmlToText(v('DateTimeOriginal'))),
    width: vi.width, height: vi.height, duration: dur, poster: vi.thumburl || '', sources,
    lat: coords ? coords.lat : (isFinite(gpsLat) ? gpsLat : null),
    lon: coords ? coords.lon : (isFinite(gpsLon) ? gpsLon : null),
    url: vi.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    topic: topicId,
  };
}
async function fetchCommons(t, q) {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: 'filetype:video ' + q, gsrnamespace: '6', gsrlimit: '40',
    gsrsort: Math.random() < 0.65 ? 'random' : 'relevance',
    prop: 'videoinfo|coordinates', viprop: 'url|mime|size|derivatives|extmetadata', viurlwidth: '1280',
    viextmetadatafilter: 'ImageDescription|Artist|Credit|LicenseShortName|LicenseUrl|DateTimeOriginal|ObjectName|GPSLatitude|GPSLongitude',
    format: 'json', formatversion: '2', origin: '*',
  });
  const res = await fetch(`${COMMONS}?${params}`);
  if (!res.ok) throw new Error('Commons ' + res.status);
  const data = await res.json();
  return ((data.query && data.query.pages) || []).map((p) => commonsItem(p, t.id)).filter(Boolean);
}

/* ---------------- source: Pexels ---------------- */
function pexelsItem(v, topicId, q) {
  if (!v || !v.video_files || !v.video_files.length) return null;
  if ((v.duration || 0) < 4 || v.duration > 90) return null;
  const target = phone() ? 1280 : wantUltra() ? 2160 : 1920;
  const files = v.video_files.filter((f) => /mp4/.test(f.file_type || '') && f.link && f.width && f.height && Math.max(f.width, f.height) >= 1080);
  if (!files.length) return null;
  files.sort((a, b) => Math.abs(Math.max(a.width, a.height) - target) - Math.abs(Math.max(b.width, b.height) - target));
  const best = files[0];
  const slug = (v.url || '').replace(/\/+$/, '').split('/').pop().replace(/-\d+$/, '').replace(/-/g, ' ');
  const title = slug && slug.length > 3 ? slug.charAt(0).toUpperCase() + slug.slice(1) : q.charAt(0).toUpperCase() + q.slice(1);
  return {
    kind: 'clip', source: 'pexels', id: 'p' + v.id,
    title, desc: '', links: [],
    author: (v.user && v.user.name) || 'Pexels contributor', authorUrl: v.user && v.user.url,
    licence: 'Pexels licence', licenceUrl: 'https://www.pexels.com/license/',
    date: '', width: best.width, height: best.height, duration: v.duration, poster: v.image || '',
    sources: [{ src: best.link, type: 'video/mp4' }, ...files.slice(1, 3).map((f) => ({ src: f.link, type: 'video/mp4' }))],
    lat: null, lon: null, url: v.url, topic: topicId, query: q,
  };
}
async function fetchPexels(t, q) {
  const params = new URLSearchParams({ query: q, orientation: 'portrait', size: 'medium', per_page: '20', page: String(1 + Math.floor(Math.random() * 4)) });
  const res = await fetch(`${PEXELS}?${params}`, { headers: { Authorization: state.pexelsKey } });
  if (res.status === 401 || res.status === 403) { setPexelsStatus(false); throw new Error('Pexels key rejected'); }
  if (!res.ok) throw new Error('Pexels ' + res.status);
  setPexelsStatus(true);
  const data = await res.json();
  return (data.videos || []).map((v) => pexelsItem(v, t.id, q)).filter(Boolean);
}
function setPexelsStatus(ok) { setSourceStatus('pexels', ok); }
function setSourceStatus(src, ok) {
  state[src + 'Ok'] = ok;
  const el = $('#' + src + 'Status');
  if (!el) return;
  const key = state[src + 'Key'];
  el.textContent = !key ? 'off' : ok === false ? 'key rejected' : ok ? 'on' : 'checking';
  el.className = 'status' + (ok ? ' on' : ok === false ? ' bad' : '');
}

/* ---------------- source: Pixabay ----------------
   Pixabay asks that API responses be cached for 24 hours, so searches are kept in localStorage. */
const PX_BLOCK = /\b(animation|animated|3d|render\w*|abstract|motion graphics|intro|logo|green screen|chroma|ai[- ]?generated|generated|cgi|cartoon|loop|background|particles|fractal|glitch|overlay|texture|typography|text|cheerleaders?|party|club|dj|band|singer|guitar|piano|model|fashion|makeup|portrait|selfie|business|office|laptop|phone|smartphone|typing|workout|gym|yoga|fitness|stage|audience|crowd|nightlife|cocktail|birthday|christmas|halloween|valentine|wedding|bride|baby|wallpaper|screensaver|live wallpaper)\b/i;
function cacheGet(url) {
  const c = store.get('pxcache', {}); const hit = c[url];
  return hit && Date.now() - hit.t < 864e5 ? hit.d : null;
}
function cachePut(url, d) {
  const c = store.get('pxcache', {});
  c[url] = { t: Date.now(), d };
  const keys = Object.keys(c).sort((a, b) => c[a].t - c[b].t);
  while (keys.length > 30) delete c[keys.shift()];
  store.set('pxcache', c);
}
function pixabayItem(v, topicId, q) {
  if (!v || !v.videos) return null;
  if ((v.duration || 0) < 4 || v.duration > 90) return null;
  if (PX_BLOCK.test(v.tags || '') || BLOCK.test(v.tags || '')) return null;
  const vs = v.videos;
  const order = phone() ? ['medium', 'small', 'large'] : wantUltra() ? ['large', 'medium', 'small'] : ['medium', 'large', 'small'];
  const files = order.map((k) => vs[k]).filter((f) => f && f.url && Math.max(f.width || 0, f.height || 0) >= 1080);
  if (!files.length) return null;
  const best = files[0];
  const tags = (v.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const title = tags.length ? tags.slice(0, 3).map(cap).join(' · ') : cap(q);
  return {
    kind: 'clip', source: 'pixabay', id: 'x' + v.id,
    title, desc: '', links: [],
    author: v.user || 'Pixabay contributor', authorUrl: v.user && v.user_id ? `https://pixabay.com/users/${encodeURIComponent(v.user)}-${v.user_id}/` : '',
    licence: 'Pixabay Content Licence', licenceUrl: 'https://pixabay.com/service/license-summary/',
    date: '', width: best.width, height: best.height, duration: v.duration, poster: (vs.medium && vs.medium.thumbnail) || best.thumbnail || '',
    sources: files.map((f) => ({ src: f.url, type: 'video/mp4' })),
    lat: null, lon: null, url: v.pageURL, topic: topicId, query: q,
  };
}
async function fetchPixabay(t, q) {
  const params = new URLSearchParams({
    key: state.pixabayKey, q, video_type: 'film', safesearch: 'true', min_height: '1080', per_page: '50',
    editors_choice: Math.random() < 0.4 ? 'true' : 'false',
    order: Math.random() < 0.7 ? 'popular' : 'latest', page: String(1 + Math.floor(Math.random() * 3)),
  });
  const url = `${PIXABAY}?${params}`;
  let data = cacheGet(url);
  if (!data) {
    const res = await fetch(url);
    if (res.status === 400) { const txt = await res.text(); if (/key/i.test(txt)) { setSourceStatus('pixabay', false); throw new Error('Pixabay key rejected'); } }
    if (!res.ok) throw new Error('Pixabay ' + res.status);
    data = await res.json();
    cachePut(url, { hits: (data.hits || []).map((h) => ({ id: h.id, pageURL: h.pageURL, tags: h.tags, duration: h.duration, user: h.user, user_id: h.user_id, videos: h.videos })) });
  }
  setSourceStatus('pixabay', true);
  return (data.hits || []).map((v) => pixabayItem(v, t.id, q)).filter(Boolean);
}

/* ---------------- source: Instagram picks ---------------- */
function parsePick(url) {
  const m = String(url).match(/instagram\.com\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]{5,})/i);
  if (!m) return null;
  const kind = m[1] === 'reels' ? 'reel' : m[1];
  return { code: m[2], url: `https://www.instagram.com/${kind}/${m[2]}/`, embed: `https://www.instagram.com/${kind}/${m[2]}/embed/captioned/` };
}
function pickItems() {
  return state.picks.map(parsePick).filter(Boolean).filter((p) => !state.hidden.has('ig' + p.code)).map((p) => ({
    kind: 'clip', source: 'instagram', id: 'ig' + p.code, embed: p.embed, url: p.url,
    title: 'A pick from Instagram', desc: 'Plays inside Instagram\'s own embed, so it keeps its music and credits. Tap the post to play; open it on Instagram for the full caption.',
    links: [], author: 'Instagram', licence: 'All rights reserved', licenceUrl: p.url, date: '', width: 0, height: 0, duration: 0, poster: '', sources: [],
    lat: null, lon: null, topic: 'picks',
  }));
}

/* ---------------- loading ---------------- */
function planQueries(topic) {
  const pools = topic.id === 'all' ? shuffle(TOPICS.filter((t) => t.px)).slice(0, 4) : [topic, topic, topic];
  const premium = [];
  if (state.pixabayKey && state.pixabayOk !== false) premium.push('pixabay');
  if (state.pexelsKey && state.pexelsOk !== false) premium.push('pexels');
  if (!premium.length && !state.useCommons) return [];
  shuffle(premium);
  // With a stock source on, two slots go to stock footage and one to Commons (if enabled). Without one, all three go to Commons.
  return pools.map((t, i) => {
    const src = premium.length ? (i < pools.length - 1 || !state.useCommons ? premium[i % premium.length] : 'commons') : 'commons';
    return { t, src, q: pick(src === 'commons' ? t.q : t.px) };
  });
}

async function loadMore() {
  if (state.loading) return;
  state.loading = true;
  const gen = state.gen;
  appendCards([{ kind: 'loading' }]);
  const loader = state.items[state.items.length - 1];
  const fresh = [];
  const perAuthor = new Map();
  let bail = false;
  try {
    if (state.topic.id === 'picks') {
      for (const it of pickItems()) if (!state.seen.has(it.id)) fresh.push(it);
      if (!fresh.length && !state.items.some((x) => x.kind === 'clip')) { removeEntry(loader); appendCards([{ kind: 'nopicks' }]); state.exhausted = 2; bail = true; return; }
    } else {
      const plans = planQueries(state.topic);
      if (!plans.length) { removeEntry(loader); appendCards([{ kind: 'nosource' }]); state.exhausted = 2; bail = true; return; }
      for (let attempt = 0; attempt < 2 && fresh.length < 10; attempt++) {
        const batches = await Promise.all(plans.map((p) =>
          ({ pexels: fetchPexels, pixabay: fetchPixabay, commons: fetchCommons }[p.src])(p.t, p.q).catch((err) => { console.warn(err); return null; })));
        if (batches.every((b) => b === null)) throw new Error('offline');
        const stockOn = plans.some((p) => p.src !== 'commons');
        for (const batch of batches) {
          if (!batch) continue;
          let took = 0;
          const cap = stockOn ? (batch[0] && batch[0].source === 'commons' ? 3 : 5) : 7;
          for (const it of shuffle(batch)) {
            if (took >= cap) break;
            if (state.seen.has(it.id) || state.hidden.has(it.id) || fresh.some((f) => f.id === it.id)) continue;
            const n = perAuthor.get(it.author) || 0;
            if (n >= 3) continue;
            perAuthor.set(it.author, n + 1);
            fresh.push(it); took++;
          }
        }
      }
    }
  } catch (err) {
    console.warn(err);
    showToast(/rejected/.test(err.message) ? err.message : 'Could not reach the video sources');
  } finally {
    if (gen !== state.gen) {
      /* the feed was reset while this load was in flight; drop the results and leave the new feed alone */
    } else {
      if (state.items.includes(loader)) removeEntry(loader);
      if (bail) {
        /* an explanatory card was already added */
      } else if (!fresh.length) {
        state.exhausted++;
        if (state.exhausted >= 2 && !state.items.some((x) => x.kind === 'end')) appendCards([{ kind: 'end' }]);
      } else {
        state.exhausted = 0;
        shuffle(fresh);
        fresh.forEach((it) => state.seen.add(it.id));
        const out = [];
        for (const it of fresh) {
          out.push(it);
          if (++state.sinceRest >= 18) { out.push({ kind: 'rest' }); state.sinceRest = 0; }
        }
        appendCards(out);
      }
      if (state.topic.id === 'picks') state.exhausted = 2;   // picks load once; nothing to page through
      state.loading = false;
    }
  }
}

/* ---------------- rendering ---------------- */
let observer;
function scrollToEntry(entry) { if (entry && entry.node) feed.scrollTo({ top: entry.node.offsetTop, behavior: 'smooth' }); }
function removeEntry(entry) {
  const i = state.items.indexOf(entry);
  if (i < 0) return;
  observer.unobserve(entry.node);
  entry.node.remove();
  state.items.splice(i, 1);
  reindex();
}
function reindex() {
  state.items.forEach((x, j) => { x.node.dataset.index = j; });
  state.active = state.items.indexOf(state.current);
}
function appendCards(entries) {
  const nodes = [];
  for (const entry of entries) {
    const idx = state.items.length;
    state.items.push(entry);
    const node = entry.kind === 'clip' ? renderClip(entry) : renderPlain(entry);
    node.dataset.index = idx;
    entry.node = node;
    feed.appendChild(node);
    observer.observe(node);
    nodes.push(node);
  }
  return nodes;
}

function renderClip(it) {
  const node = cardTpl.content.firstElementChild.cloneNode(true);
  const t = topicById(it.topic);
  node.style.setProperty('--c', t.dot);
  $('.channel', node).textContent = t.name;
  $('.dur', node).textContent = it.source === 'instagram' ? 'Instagram' : fmtDur(it.duration);
  $('.title', node).textContent = it.title;
  const by = it.authorUrl ? `<a href="${esc(it.authorUrl)}" target="_blank" rel="noopener">${esc(it.author)}</a>` : esc(it.author);
  $('.credit', node).innerHTML = `${by} · <a href="${esc(it.licenceUrl || it.url)}" target="_blank" rel="noopener">${esc(it.licence)}</a>${it.date ? ' · ' + esc(it.date.slice(0, 4)) : ''}`;
  const video = $('video', node);
  if (it.poster) { video.poster = it.poster; const bd = $('.backdrop', node); if (bd) bd.style.backgroundImage = `url("${it.poster}")`; }
  $('.broken a', node).href = it.url;

  if (it.source === 'instagram') {
    node.classList.add('is-embed');
    video.remove();
    $('.embed', node).hidden = false;
    $('.credit', node).innerHTML = `<a href="${esc(it.url)}" target="_blank" rel="noopener">Open on Instagram</a>`;
  } else {
    video.addEventListener('error', () => { node.classList.add('is-broken'); $('.broken', node).hidden = false; video.hidden = true; });
    video.addEventListener('timeupdate', () => { if (video.duration) $('.progress i', node).style.width = (video.currentTime / video.duration * 100) + '%'; });
    $('.stage', node).addEventListener('click', () => {
      if (node.classList.contains('is-broken')) return;
      if (video.paused) { video.play().catch(() => {}); node.classList.remove('is-paused'); }
      else { video.pause(); node.classList.add('is-paused'); }
    });
  }
  $('.act.sound', node).addEventListener('click', toggleSound);
  const saveBtn = $('.act.save', node);
  saveBtn.classList.toggle('is-saved', isSaved(it));
  saveBtn.addEventListener('click', () => toggleSave(it));
  $('.act.info', node).addEventListener('click', () => openNotes(true));
  $('.act.share', node).addEventListener('click', () => share(it));
  $('.act.hide', node).addEventListener('click', () => hideItem(it));
  return node;
}

function renderPlain(entry) {
  const node = document.createElement('article');
  node.className = 'card plain';
  node.tabIndex = -1;
  const k = entry.kind;
  if (k === 'loading') {
    node.className = 'card loading';
    node.textContent = 'FINDING PLACES';
  } else if (k === 'intro') {
    const names = [state.pixabayKey && 'Pixabay', state.pexelsKey && 'Pexels', state.useCommons && 'Wikimedia Commons'].filter(Boolean);
    const src = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0] || 'the sources you turn on';
    const stock = state.pixabayKey || state.pexelsKey;
    node.innerHTML = `<div class="plain-inner">
      <div class="kicker">${esc(state.topic.name)}</div>
      <h2>Somewhere <em>real</em>, every time you scroll.</h2>
      <p>Drift is a feed of the world as it actually is: landscapes, animals, skies, cities after dark, things being built, people living. Footage comes from ${src}. No ads, no algorithm. It stops to let you breathe.</p>
      ${stock ? '' : '<p>For the cinematic stuff, add a free Pixabay key under <strong>Sources</strong> in the side panel.</p>'}
      <p class="hint"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg> scroll, or press ↓</p>
    </div>`;
  } else if (k === 'rest') {
    const recent = state.recent.slice(-18);
    node.innerHTML = `<div class="plain-inner">
      <div class="kicker">A pause</div>
      <h2>You've drifted through <em>${recent.length}</em> places.</h2>
      <ul class="recent">${recent.map((r) => `<li style="--c:${topicById(r.topic).dot}"><i></i><span>${esc(r.title)}</span></li>`).join('')}</ul>
      <div class="btn-row"><button class="btn" data-go="next">Keep drifting</button><button class="btn ghost" data-go="saved">See saved</button></div>
    </div>`;
    $('[data-go="next"]', node).addEventListener('click', () => step(1));
    $('[data-go="saved"]', node).addEventListener('click', () => openDrawer(true));
  } else if (k === 'end') {
    node.innerHTML = `<div class="plain-inner">
      <div class="kicker">${esc(state.topic.name)}</div>
      <h2>The well ran <em>dry</em> for now.</h2>
      <p>Nothing new passed the filters this time. Try another channel, or try again; the sources change daily.</p>
      <div class="btn-row"><button class="btn" data-go="all">Everything</button><button class="btn ghost" data-go="retry">Try again</button></div>
    </div>`;
    $('[data-go="all"]', node).addEventListener('click', () => setTopic('all'));
    $('[data-go="retry"]', node).addEventListener('click', () => { removeEntry(entry); state.exhausted = 0; loadMore(); });
  } else if (k === 'nopicks') {
    node.innerHTML = `<div class="plain-inner">
      <div class="kicker">Picks</div>
      <h2>Nothing picked <em>yet</em>.</h2>
      <p>Paste an Instagram post or reel link under <strong>Sources</strong> in the side panel and it will show up here.</p>
      <div class="btn-row"><button class="btn" data-go="open">Open sources</button></div>
    </div>`;
    $('[data-go="open"]', node).addEventListener('click', () => { openDrawer(true); $('#picksUrl').focus(); });
  } else if (k === 'nosource') {
    node.innerHTML = `<div class="plain-inner">
      <div class="kicker">Sources</div>
      <h2>Every source is <em>off</em>.</h2>
      <p>Turn Wikimedia Commons back on or add a Pixabay key under <strong>Sources</strong>.</p>
      <div class="btn-row"><button class="btn" data-go="open">Open sources</button></div>
    </div>`;
    $('[data-go="open"]', node).addEventListener('click', () => openDrawer(true));
  }
  return node;
}

/* ---------------- playback ---------------- */
function ensureLoaded(it) {
  if (it.source === 'instagram') {
    const box = $('.embed', it.node);
    if (!box.dataset.loaded) {
      box.dataset.loaded = '1';
      const f = document.createElement('iframe');
      f.src = it.embed; f.loading = 'lazy'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.title = 'Instagram post';
      f.setAttribute('allowtransparency', 'true'); f.setAttribute('scrolling', 'no');
      box.appendChild(f);
    }
    return;
  }
  const video = $('video', it.node);
  if (!video || video.dataset.loaded) return;
  video.dataset.loaded = '1';
  video.preload = 'auto';   // the tag says none so idle cards cost nothing; once a card is next in line it buffers ahead
  it.sources.forEach((s) => { const src = document.createElement('source'); src.src = s.src; src.type = s.type; video.appendChild(src); });
  video.load();
}
function unload(it) {
  if (it.source === 'instagram') { const box = $('.embed', it.node); if (box.dataset.loaded) { box.innerHTML = ''; delete box.dataset.loaded; } return; }
  const video = $('video', it.node);
  if (!video || !video.dataset.loaded) return;
  video.pause();
  delete video.dataset.loaded;
  $$('source', video).forEach((s) => s.remove());
  video.removeAttribute('src');
  video.load();
}

function setActive(i) {
  if (i === state.active) return;
  state.active = i;
  const it = state.items[i];
  state.current = it;
  state.items.forEach((x, j) => {
    if (x.kind !== 'clip') return;
    const d = Math.abs(j - i);
    const ahead = j - i;
    if (ahead >= -1 && ahead <= 2) ensureLoaded(x); else if (d > 3) unload(x);
    const video = $('video', x.node);
    if (video && j !== i && !video.paused) video.pause();
  });
  if (it && it.kind === 'clip') {
    const video = $('video', it.node);
    if (video) {
      video.muted = !state.sound;
      it.node.classList.remove('is-paused');
      video.play().catch(() => {
        if (!video.muted) { video.muted = true; state.sound = false; store.set('sound', false); app.classList.add('muted'); video.play().catch(() => {}); }
      });
    }
    if (!it.counted) { it.counted = true; state.recent.push(it); $('#explored').textContent = state.recent.length; }
    renderNotes(it);
  } else {
    renderNotes(null);
  }
  if (i >= state.items.length - 4 && state.exhausted < 2) loadMore();
}
function setActiveForce(entry) { state.active = -1; setActive(state.items.indexOf(entry)); }
function step(dir) { scrollToEntry(state.items[Math.max(0, Math.min(state.items.length - 1, state.active + dir))]); }

function toggleSound() {
  state.sound = !state.sound;
  store.set('sound', state.sound);
  app.classList.toggle('muted', !state.sound);
  const it = state.items[state.active];
  const video = it && it.kind === 'clip' && $('video', it.node);
  if (video) { video.muted = !state.sound; if (state.sound) video.play().catch(() => {}); }
  showToast(state.sound ? 'Sound on' : 'Muted');
}

/* ---------------- save / hide / share ---------------- */
const isSaved = (it) => state.saved.some((s) => s.id === it.id);
function toggleSave(it) {
  if (isSaved(it)) { if (state.useCommons == null) state.useCommons = !(state.pixabayKey || state.pexelsKey);
state.saved = state.saved.filter((s) => s.id !== it.id); showToast('Removed from saved'); }
  else { const { node, counted, ...plain } = it; state.saved.unshift(plain); showToast('Saved'); }
  store.set('saved', state.saved);
  if (it.node) $('.act.save', it.node).classList.toggle('is-saved', isSaved(it));
  renderSaved();
}
function hideItem(it) {
  state.hidden.add(it.id);
  store.set('hidden', Array.from(state.hidden));
  const i = state.items.indexOf(it);
  showToast('Hidden. You won\'t see this again');
  const next = state.items[i + 1] || state.items[i - 1];
  const below = i < state.items.length - 1;
  setTimeout(() => {
    const keep = feed.scrollTop;
    removeEntry(it);
    if (next) { feed.scrollTop = below ? keep : next.node.offsetTop; setActiveForce(next); }
  }, 150);
}
async function share(it) {
  try {
    if (navigator.share) { await navigator.share({ title: it.title, url: it.url }); return; }
    await navigator.clipboard.writeText(it.url);
    showToast('Link copied');
  } catch { showToast(it.url); }
}
function playSaved(saved) {
  const it = { ...saved, kind: 'clip' };
  const node = renderClip(it);
  it.node = node;
  const at = Math.max(0, state.active + 1);
  state.items.splice(at, 0, it);
  const ref = state.items[at + 1];
  feed.insertBefore(node, ref ? ref.node : null);
  reindex();
  observer.observe(node);
  scrollToEntry(it);
  openDrawer(false);
}

/* ---------------- side panels ---------------- */
function renderChannels() {
  $('#channelList').innerHTML = TOPICS.map((t) => `<li><button class="chan" role="tab" data-topic="${t.id}" aria-selected="${t.id === state.topic.id}" style="--c:${t.dot}">
      <span class="dot"></span><span><span class="name">${esc(t.name)}</span><span class="blurb">${esc(t.blurb)}</span></span></button></li>`).join('');
  $('#chips').innerHTML = TOPICS.map((t) => `<button class="chip" role="tab" data-topic="${t.id}" aria-selected="${t.id === state.topic.id}" style="--c:${t.dot}"><span class="dot"></span>${esc(t.name)}</button>`).join('');
  $$('[data-topic]').forEach((b) => b.addEventListener('click', () => setTopic(b.dataset.topic)));
  const sel = $('.chip[aria-selected="true"]'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function renderSaved() {
  const list = $('#savedList');
  $('#savedCount').textContent = state.saved.length ? state.saved.length : '';
  $('#savedEmpty').hidden = state.saved.length > 0;
  list.innerHTML = state.saved.map((s, i) => `<li><button class="saved-item" data-i="${i}">
      <img src="${esc(s.poster)}" alt="" loading="lazy"><span class="t">${esc(s.title)}</span>
      <span class="x" data-x="${i}" title="Remove"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span></button></li>`).join('');
  $$('.saved-item', list).forEach((b) => b.addEventListener('click', (e) => {
    const x = e.target.closest('[data-x]');
    if (x) { toggleSave(state.saved[+x.dataset.x]); return; }
    playSaved(state.saved[+b.dataset.i]);
  }));
}
function renderSources() {
  $('#pexelsKey').value = state.pexelsKey;
  $('#pixabayKey').value = state.pixabayKey;
  $('#useCommons').checked = state.useCommons;
  setSourceStatus('pixabay', state.pixabayOk);
  $('#picksCount').textContent = state.picks.length ? state.picks.length : '';
  setPexelsStatus(state.pexelsOk);
}

function tileFor(lat, lon, z = 5) {
  const n = 2 ** z;
  const xf = (lon + 180) / 360 * n;
  const latR = lat * Math.PI / 180;
  const yf = (1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2 * n;
  const x = Math.floor(xf), y = Math.floor(yf);
  return { url: `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, px: (xf - x) * 100, py: (yf - y) * 100 };
}
function renderNotes(it) {
  if (!it) {
    notesBody.innerHTML = '<p class="empty">Scroll to a clip and its notes land here: where it was shot, who shot it, and where to read more.</p>';
    return;
  }
  const ico = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5H5V6h5"/></svg>';
  const hasGeo = it.lat != null && it.lon != null && Math.abs(it.lat) <= 85;
  let map = '';
  if (hasGeo) {
    const t = tileFor(it.lat, it.lon);
    map = `<a class="map" href="https://www.openstreetmap.org/?mlat=${it.lat}&mlon=${it.lon}#map=9/${it.lat}/${it.lon}" target="_blank" rel="noopener" title="Open in OpenStreetMap">
      <img src="${t.url}" alt="Map around the filming location">
      <span class="pin" style="left:${t.px}%;top:${t.py}%"></span>
      <span class="coords">${it.lat.toFixed(3)}°, ${it.lon.toFixed(3)}°</span></a>`;
  }
  const sourceName = { commons: 'View on Wikimedia Commons', pexels: 'View on Pexels', pixabay: 'View on Pixabay', instagram: 'Open on Instagram' }[it.source] || 'View source';
  const links = [
    ...it.links.map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${ico}<span>${esc(l.title)} on Wikipedia</span></a>`),
    it.source === 'commons' ? `<a href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(it.title)}" target="_blank" rel="noopener">${ico}<span>Search Wikipedia for this place</span></a>` : '',
    it.source === 'pexels' && it.query ? `<a href="https://www.pexels.com/search/videos/${encodeURIComponent(it.query)}/" target="_blank" rel="noopener">${ico}<span>More “${esc(it.query)}” on Pexels</span></a>` : '',
    it.source === 'pixabay' && it.query ? `<a href="https://pixabay.com/videos/search/${encodeURIComponent(it.query)}/" target="_blank" rel="noopener">${ico}<span>More “${esc(it.query)}” on Pixabay</span></a>` : '',
    `<a href="${esc(it.url)}" target="_blank" rel="noopener">${ico}<span>${sourceName}</span></a>`,
  ].join('');
  const long = it.desc.length > 420;
  const clip = it.source === 'instagram' ? '' : `<dt>Clip</dt><dd>${fmtDur(it.duration)} · ${it.width}×${it.height}</dd>`;
  const licenceLine = it.source === 'instagram'
    ? 'Shown through Instagram\'s own embed; the creator keeps all rights.'
    : `Licensed <a href="${esc(it.licenceUrl || it.url)}" target="_blank" rel="noopener">${esc(it.licence)}</a> by its creator. Drift shows it unchanged and links back to the source.`;
  notesBody.innerHTML = `
    <h2 class="ntitle">${esc(it.title)}</h2>
    ${it.desc ? `<p class="ndesc ${long ? 'clamp' : ''}">${esc(it.desc)}</p>${long ? '<button class="more" type="button">Read more</button>' : ''}` : ''}
    ${map}
    <dl class="facts">
      <dt>Filmed by</dt><dd>${it.authorUrl ? `<a href="${esc(it.authorUrl)}" target="_blank" rel="noopener">${esc(it.author)}</a>` : esc(it.author)}</dd>
      ${it.date ? `<dt>Date</dt><dd>${esc(it.date)}</dd>` : ''}
      ${clip}
      <dt>Channel</dt><dd>${esc(topicById(it.topic).name)}</dd>
      <dt>Source</dt><dd>${{ commons: 'Wikimedia Commons', pexels: 'Pexels', pixabay: 'Pixabay', instagram: 'Instagram' }[it.source] || ''}</dd>
    </dl>
    <div class="links">${links}</div>
    <p class="licence">${licenceLine}</p>`;
  const more = $('.more', notesBody);
  if (more) more.addEventListener('click', () => { $('.ndesc', notesBody).classList.remove('clamp'); more.remove(); });
}

function openNotes(open) { notes.classList.toggle('open', open); scrim.hidden = !(open && window.innerWidth <= 1100); }
function openDrawer(open) { railLeft.classList.toggle('open', open); scrim.hidden = !(open && window.innerWidth <= 760); }

/* ---------------- topic switching ---------------- */
function setTopic(id) {
  state.topic = topicById(id);
  store.set('topic', id);
  $$('[data-topic]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.topic === id)));
  const sel = $('.chip[aria-selected="true"]'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  openDrawer(false);
  resetFeed();
}
function resetFeed() {
  state.items.forEach((x) => { if (x.kind === 'clip') unload(x); observer.unobserve(x.node); });
  state.items = [];
  state.active = -1; state.current = null;
  state.exhausted = 0; state.sinceRest = 0; state.loading = false; state.gen++;
  state.seen.clear();
  feed.innerHTML = '';
  feed.scrollTop = 0;
  appendCards([{ kind: 'intro' }]);
  setActive(0);                      // also kicks off the first load
}

/* ---------------- boot ---------------- */
function boot() {
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting && e.intersectionRatio >= 0.6) setActive(+e.target.dataset.index);
  }, { root: feed, threshold: [0.6] });

  app.classList.toggle('muted', !state.sound);
  renderChannels();
  renderSaved();
  renderSources();
  resetFeed();

  $('#menuBtn').addEventListener('click', () => openDrawer(true));
  $('#drawerClose').addEventListener('click', () => openDrawer(false));
  $('#notesClose').addEventListener('click', () => openNotes(false));
  scrim.addEventListener('click', () => { openDrawer(false); openNotes(false); });
  $('#homeLink').addEventListener('click', (e) => { e.preventDefault(); setTopic('all'); });

  $('#pexelsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.pexelsKey = $('#pexelsKey').value.trim();
    state.pexelsOk = null;
    store.set('pexelsKey', state.pexelsKey);
    if (store.get('useCommons', null) == null) { state.useCommons = !state.pixabayKey && !state.pexelsKey; $('#useCommons').checked = state.useCommons; }
    setPexelsStatus(null);
    showToast(state.pexelsKey ? 'Pexels key saved. Reloading the feed' : 'Pexels turned off');
    resetFeed();
  });
  $('#pixabayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.pixabayKey = $('#pixabayKey').value.trim();
    state.pixabayOk = null;
    store.set('pixabayKey', state.pixabayKey);
    if (store.get('useCommons', null) == null) { state.useCommons = !state.pixabayKey && !state.pexelsKey; $('#useCommons').checked = state.useCommons; }
    setSourceStatus('pixabay', null);
    showToast(state.pixabayKey ? 'Pixabay key saved. Reloading the feed' : 'Pixabay turned off');
    resetFeed();
  });
  $('#useCommons').addEventListener('change', (e) => {
    state.useCommons = e.target.checked;
    store.set('useCommons', state.useCommons);
    resetFeed();
  });
  $('#picksForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = parsePick($('#picksUrl').value);
    if (!p) { showToast('That doesn\'t look like an Instagram post link'); return; }
    if (!state.picks.some((u) => (parsePick(u) || {}).code === p.code)) { state.picks.unshift(p.url); store.set('picks', state.picks); }
    $('#picksUrl').value = '';
    renderSources();
    showToast('Added to Picks');
    if (state.topic.id !== 'picks') setTopic('picks'); else resetFeed();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target instanceof Element && e.target.matches('input, textarea, select')) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowdown' || k === 'j' || k === ' ') { e.preventDefault(); step(1); }
    else if (k === 'arrowup' || k === 'k') { e.preventDefault(); step(-1); }
    else if (k === 'm') toggleSound();
    else if (k === 's') { const it = state.items[state.active]; if (it && it.kind === 'clip') toggleSave(it); }
    else if (k === 'n' || k === 'i') openNotes(!notes.classList.contains('open'));
    else if (k === 'h') { const it = state.items[state.active]; if (it && it.kind === 'clip') hideItem(it); }
    else if (k === 'escape') { openNotes(false); openDrawer(false); }
  });

  document.addEventListener('visibilitychange', () => {
    const it = state.items[state.active];
    const v = it && it.kind === 'clip' && $('video', it.node);
    if (!v) return;
    if (document.hidden) v.pause(); else if (!it.node.classList.contains('is-paused')) v.play().catch(() => {});
  });
}
boot();
