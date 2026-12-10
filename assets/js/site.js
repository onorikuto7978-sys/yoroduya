/* 正式な住所（https://www.yoroduya.qd.je）以外で開かれたら、同じページの正式な住所へ移動する */
(() => {
  const MAIN_HOST = 'www.yoroduya.qd.je';
  const h = location.hostname;
  if (h === 'yoroduya.qd.je' || h === 'yoroduya.pages.dev' || h.endsWith('.github.io'))
    location.replace('https://' + MAIN_HOST + location.pathname.replace(/^\/yoroduya\//, '/') + location.search + location.hash);
})();
/* よろづや 共通スクリプト
   ・ヘッダーとフッターを差し込む
   ・data/*.json から活動とお知らせを読み込んで表示する
   ・動き（写真の入れ替え、真ん中固定の活動紹介、落ちてはねる小物、青い糸、札の揺れ） */
{
const page = document.body.dataset.page || '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paras = s => String(s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
const getJSON = async f => { const r = await fetch(f, {cache:'no-cache'}); if (!r.ok) throw new Error(f); return r.json(); };

/* ---------- 手描きのフィルターとヘッダー・フッター ---------- */
document.body.insertAdjacentHTML('afterbegin', `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="r"><feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></svg>
<header class="hd"><div class="w">
  <a class="logo" href="index.html"><img src="img/logo.png" alt="" width="28" height="46"><span><small>山形大学公認サークル</small><b>よろづや</b></span></a>
  <button class="menu-btn rough" aria-expanded="false" aria-controls="gnav">メニュー</button>
  <nav class="nav" id="gnav" aria-label="サイト内のページ">
    <a href="about.html" data-p="about">よろづやについて</a>
    <a href="activities.html" data-p="activities">活動</a>
    <a href="request.html" data-p="request">ご依頼について</a>
    <a href="news.html" data-p="news">お知らせ</a>
    <a href="sponsor.html" data-p="sponsor">スポンサー</a>
    <a class="btn rough" href="contact.html" data-p="contact">お問い合わせ</a>
  </nav>
</div></header>`);
document.body.insertAdjacentHTML('beforeend', `
<footer class="ft"><div class="w">
  <div><a class="logo" href="index.html"><img src="img/logo.png" alt="" width="28" height="46"><span><small>山形大学公認サークル</small><b>よろづや</b></span></a>
  <p style="margin-top:10px" id="ftReps"></p></div>
  <div><nav aria-label="フッター"><a href="about.html">よろづやについて</a><a href="activities.html">活動</a><a href="request.html">ご依頼について</a><a href="news.html">お知らせ</a><a href="sponsor.html">スポンサー</a><a href="contact.html">お問い合わせ</a><a id="ftIg" href="https://www.instagram.com/yoroduya.yu/">Instagram</a><a href="privacy.html">プライバシーポリシー</a></nav>
  <p style="margin-top:8px;opacity:.7">© ${new Date().getFullYear()} 山形大学公認サークル よろづや（よろずや）</p></div>
</div></footer>`);
document.querySelectorAll('.nav a').forEach(a => { if (a.dataset.p === page || (page === 'activity' && a.dataset.p === 'activities')) { a.classList.add('on'); a.setAttribute('aria-current','page'); } });
const mb = $('.menu-btn'), nv = $('#gnav');
mb.addEventListener('click', () => { const o = nv.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });




/* ---------- スイッチの「カチッ」（その場でつくる音） ---------- */
let AC = null;
function playClick(){
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const hit = (at, vol, freq) => {
      const len = Math.floor(AC.sampleRate * .025), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain();
      bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 1.2; g.gain.value = vol;
      src.buffer = buf; src.connect(bp).connect(g).connect(AC.destination); src.start(AC.currentTime + at);
    };
    hit(0, 1.4, 3200); hit(.055, .9, 1800);
  } catch (e) {}
}

/* ---------- 電気を消す・つける（ダークモード） ---------- */
function toggleLight(x, y){
  playClick();
  const flip = () => {
    const on = document.documentElement.classList.toggle('dark');
    try { on ? sessionStorage.setItem('yoroduyaDark', '1') : sessionStorage.removeItem('yoroduyaDark'); } catch (e) {}
    document.querySelectorAll('.pend').forEach(p => p.setAttribute('aria-label', on ? '電気をつける' : '電気を消す'));
  };
  if (!document.startViewTransition || reduce) return flip();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(flip);
  t.ready.then(() => document.documentElement.animate(
    {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`]},
    {duration: 750, easing: 'cubic-bezier(.6,0,.35,1)', pseudoElement: '::view-transition-new(root)'}
  )).catch(() => {});
}
const BULB = '<svg viewBox="0 0 34 46" aria-hidden="true"><g class="ray" stroke="#FFD94A" stroke-width="2.4" stroke-linecap="round"><path d="M3 22 H-4 M31 22 H38 M6 8 L1 3 M28 8 L33 3"/></g><path class="glass" d="M17 4 C8 4 3 11 3 18 C3 25 9 28 10 34 H24 C25 28 31 25 31 18 C31 11 26 4 17 4Z" fill="#FFD94A" stroke="#2A2A2A" stroke-width="2.4"/><path d="M13 30 C13 24 15 20 17 18 C19 20 21 24 21 30" fill="none" stroke="#2A2A2A" stroke-width="1.8"/><rect x="10" y="34" width="14" height="8" rx="2" fill="#fff" stroke="#2A2A2A" stroke-width="2.4"/><path d="M10 38 H24" stroke="#2A2A2A" stroke-width="1.8"/></svg>';
function hangBulbs(){
  const hs = [...document.querySelectorAll('main .h1, main .h2')].filter(h => !h.closest('.hero, .stick, .cta-box, .radio-box'));
  hs.forEach((h, i) => {
    if (i % 2) return; // 見出し1つおきに吊るす
    const t = document.createElement('span'); t.className = 'ht';
    while (h.firstChild) t.appendChild(h.firstChild);
    h.appendChild(t); h.classList.add('has-pend');
    h.insertAdjacentHTML('beforeend', `<button class="pend inl" type="button" aria-label="電気を消す" data-cursor="カチッ"><span class="cord"></span>${BULB}</button>`);
  });
  document.addEventListener('click', e => {
    const p = e.target.closest('.pend, .hero .bulb, .hero .neon, .core-bulb'); if (!p) return;
    const r = p.getBoundingClientRect();
    if (e.detail && p.blur) p.blur();
    toggleLight(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  });
}

/* ---------- 起動アニメーション ---------- */
const intro = $('#intro');
if (intro) {
  scrollTo(0, 0);
  const T = [], later = (f, ms) => T.push(setTimeout(f, ms));
  let lit = false, done = false;
  const click = playClick;
  const finish = () => {
    if (done) return; done = true; T.forEach(clearTimeout);
    intro.remove(); document.documentElement.classList.remove('intro-on');
    try { sessionStorage.setItem('yoroduyaIntro', '1'); } catch (e) {}
  };
  const light = withSound => {
    if (lit) return; lit = true; T.forEach(clearTimeout);
    if (withSound) click();
    intro.classList.add('lit');
    const st = $('.in-stage', intro).getBoundingClientRect();
    const cx = st.left + st.width / 2, cy = st.top + st.height * .4;
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    intro.style.setProperty('--cx', cx + 'px'); intro.style.setProperty('--cy', cy + 'px'); intro.style.setProperty('--s', Math.ceil(far / 10 + 4)); intro.style.setProperty('--d', Math.ceil(far * 1.3) + 'px');
    later(() => intro.classList.add('wave'), 520);
    later(() => intro.classList.add('white'), 1250);
    later(() => { // 白いロゴを、ヒーローの電球の位置へ
      const b = $('.hero .bulb'), top = $('.in-top', intro);
      if (b) {
        const r = b.getBoundingClientRect(), s = top.getBoundingClientRect();
        const dx = r.left + r.width / 2 - (s.left + s.width / 2), dy = r.top + r.height / 2 - (s.top + s.height / 2), k = r.width / s.width;
        top.style.transition = 'none'; top.style.left = s.left + 'px'; top.style.top = s.top + 'px'; top.style.transform = 'none';
        void top.offsetWidth;
        top.style.transition = 'transform .9s cubic-bezier(.6,0,.3,1)';
        top.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
      }
      intro.classList.add('fin');
    }, 2200);
    later(finish, 3150);
  };
  requestAnimationFrame(() => intro.classList.add('s1'));
  later(() => intro.classList.add('hint'), 1000);
  later(() => light(false), 10000);
  intro.addEventListener('click', e => { if (e.target.closest('.in-skip')) return finish(); light(true); });
  addEventListener('keydown', e => { if (!intro.isConnected) return; if (e.key === 'Escape') finish(); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); light(true); } });
}

/* ---------- 小物のイラスト ---------- */
const COL = {yellow:'#FFD94A', blue:'#3F7DDB', orange:'#FF8A5C', white:'#ffffff'};
const STAR = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L24 15 L37 16 L27 24 L31 37 L20 29 L9 37 L13 24 L3 16 L16 15Z" fill="${c}" stroke="#2A2A2A" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
const S = {
  star: STAR,
  candy: c => `<svg viewBox="0 0 70 34" aria-hidden="true"><path d="M18 17 L4 6 L6 17 L4 28Z M52 17 L66 6 L64 17 L66 28Z" fill="${c}" stroke="#2A2A2A" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="35" cy="17" rx="18" ry="13" fill="${c}" stroke="#2A2A2A" stroke-width="2.2"/><path d="M27 10 C31 16 31 20 27 25 M37 8 C41 15 41 20 37 27" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  ball: c => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${c}" stroke="#2A2A2A" stroke-width="2.2"/><path d="M8 14 C16 20 24 20 32 14" stroke="#fff" stroke-width="2.6" fill="none"/></svg>`,
  fuda: c => `<svg viewBox="0 0 26 60" aria-hidden="true"><rect x="2" y="2" width="22" height="56" rx="2" fill="${c}" stroke="#2A2A2A" stroke-width="2.2"/><path d="M8 14 H18 M8 24 H18 M8 34 H16" stroke="#2A2A2A" stroke-width="2" stroke-linecap="round"/></svg>`,
  bulb: () => `<img src="img/logo.png" alt="">`
};
const ICON = {
  '地域・まちづくり': '<path d="M8 30 L32 10 L56 30 Z" fill="#FFD94A"/><path d="M14 30 V54 H50 V30"/><path d="M26 54 V40 H38 V54"/><path d="M32 10 V4"/><path d="M32 4 L40 7 L32 10" fill="#FF8A5C"/>',
  '空き家活用': '<path d="M6 32 L32 10 L58 32"/><path d="M12 28 V56 H52 V28"/><rect x="20" y="36" width="10" height="10" fill="#FFD94A"/><path d="M38 56 V40 H46 V56"/>',
  'イベント・出店': '<path d="M6 22 H58 L54 32 H10 Z" fill="#FF8A5C"/><path d="M12 32 V56 M52 32 V56 M8 56 H56"/><path d="M22 44 H42"/><circle cx="32" cy="12" r="6" fill="#FFD94A"/>',
  'AI・IT': '<rect x="8" y="12" width="48" height="32" rx="3" fill="#E6EEFC"/><path d="M4 50 H60 L56 44 H8 Z"/><path d="M20 24 L26 30 L20 36 M30 36 H40" stroke="#3F7DDB"/>',
  '交流': '<circle cx="20" cy="18" r="7" fill="#FFE7DC"/><circle cx="44" cy="18" r="7" fill="#FFD94A"/><path d="M8 50 C8 36 32 36 32 50 M32 50 C32 36 56 36 56 50"/><path d="M28 6 C32 2 36 2 40 6" stroke="#3F7DDB"/>',
  'そのほか': '<path d="M12 52 L16 38 L44 10 L54 20 L26 48 Z" fill="#FFE7DC"/><path d="M40 14 L50 24"/><path d="M12 52 L26 48"/>'
};
const icon = cat => `<svg viewBox="0 0 64 64" fill="none" stroke="#2A2A2A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[cat] || ICON['そのほか']}</svg>`;
const pic = (a, big) => a.image
  ? `<img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy">`
  : `<div class="ill ${esc(a.color || 'white')}">${icon(a.category)}${big ? `<b>${esc(a.title)}</b>` : ''}</div>`;
const url = a => `activity.html#${encodeURIComponent(a.id)}`;
/* Instagramの投稿・リールを埋め込む（URLから /embed/ をつくる） */
const reel = u => {
  const m = String(u || '').match(/instagram\.com\/(?:[^/]+\/)?(reel|p|tv)\/([\w-]+)/);
  if (!m) return '';
  const link = `https://www.instagram.com/${m[1]}/${m[2]}/`;
  return `<div class="reel rough"><iframe src="${link}embed/" title="Instagramの投稿" loading="lazy" allowtransparency="true" scrolling="no"></iframe><a class="link" href="${link}" rel="noopener">Instagramで見る →</a></div>`;
};

/* スポンサーの名札（最後は「募集中」の空き札） */
const sponsorHTML = list => list.filter(x => x && x.name && !x.main).map(x => {
  const inner = (x.main ? '<em>メインスポンサー</em>' : '') + (x.logo ? `<img src="${esc(x.logo)}" alt="${esc(x.name)}" loading="lazy">` : `<b>${esc(x.name)}</b>`) + (x.comment ? `<span>${esc(x.comment)}</span>` : '');
  return `<li class="sp rough${x.main ? ' main' : ''}">${x.url ? `<a href="${esc(x.url)}" rel="noopener">${inner}</a>` : `<div>${inner}</div>`}</li>`;
}).join('') + '<li class="sp empty"><div><b>ここに、あなたのお名前を。</b><span>応援してくださる方を募集しています</span></div></li>';

/* メインスポンサーの大きなセクション */
const mainSponsorHTML = x => `<div class="ms rough">
  <div class="ms-art${x.photo ? ' photo' : ''}">${x.photo ? `<img src="${esc(x.photo)}" alt="${esc(x.name)}の写真">` : x.logo ? `<img src="${esc(x.logo)}" alt="${esc(x.name)}">` : '<img src="img/egg-sandwich.svg" alt="">'}</div>
  <div class="ms-txt"><span class="ms-k">いつも応援してくださっています</span><h3 class="ms-name">${esc(x.name)}</h3>${x.comment ? `<p class="ms-sub">${esc(x.comment)}</p>` : ''}${paras(x.description)}${x.url ? `<a class="btn rough" href="${esc(x.url)}" rel="noopener">${esc(x.name)}のホームページを見る</a>` : ''}</div>${profHTML(x.profile)}
</div>`;
const profVal = v => /^https?:\/\//.test(v) ? `<a href="${esc(v)}" rel="noopener">${esc(/instagram\.com\/([^/?#]+)/.test(v) ? '@' + v.match(/instagram\.com\/([^/?#]+)/)[1] : v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : esc(v).replace(/\n/g, '<br>');
const profHTML = list => (list || []).filter(r => r && r.label).length ? `<div class="ms-prof"><h3>会社概要</h3><dl>${list.filter(r => r && r.label).map(r => `<dt>${esc(r.label)}</dt><dd>${profVal(String(r.value || ''))}</dd>`).join('')}</dl></div>` : '';

/* ---------- データ ---------- */
const siteP = getJSON('data/site.json').catch(() => ({}));
const rawP = getJSON('data/activities.json').then(d => d.activities || []).catch(() => []);
const actsP = rawP.then(l => l.slice().sort((x, y) => String(y.date).localeCompare(String(x.date))));
const newsP = getJSON('data/news.json').then(d => (d.news || []).slice().sort((x, y) => String(y.date).localeCompare(String(x.date)))).catch(() => []);
siteP.then(s => {
  if (s.representatives) $('#ftReps').textContent = '代表　' + s.representatives;
  if (s.instagram) $('#ftIg').href = s.instagram;
});
const fmt = d => String(d || '').replaceAll('-', '.');

/* ---------- アクセス解析（GA4）とヒートマップ（Microsoft Clarity） ---------- */
const NOTRACK = 'yoroduyaNoTrack';
const tracking = () => { try { return !localStorage.getItem(NOTRACK) && navigator.doNotTrack !== '1'; } catch (e) { return true; } };
const track = (name, params = {}) => { try { if (window.gtag) gtag('event', name, params); if (window.clarity) clarity('event', name); } catch (e) {} };
const vpath = () => location.pathname + location.hash;
siteP.then(s => {
  if (!tracking()) return;
  const add = src => { const sc = document.createElement('script'); sc.async = true; sc.src = src; document.head.appendChild(sc); };
  if (/^G-[A-Z0-9]+$/.test(s.ga4_id || '')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', s.ga4_id, {page_path: vpath(), anonymize_ip: true});
    add('https://www.googletagmanager.com/gtag/js?id=' + s.ga4_id);
    addEventListener('hashchange', () => gtag('event', 'page_view', {page_path: vpath(), page_title: document.title}));
  }
  if (/^[a-z0-9]+$/i.test(s.clarity_id || '')) {
    window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
    add('https://www.clarity.ms/tag/' + s.clarity_id);
  }
});
// 何が押されたかを記録（どこが「ホット」かを知るため）
document.addEventListener('click', e => {
  const a = e.target.closest('a, button'); if (!a) return;
  const href = a.getAttribute('href') || '';
  if (/ig\.me|instagram\.com\/?$|instagram\.com\/yoroduya\.yu\/?$/.test(href) || a.id === 'dmBtn') track('dm_or_instagram_click', {link_url: href});
  else if (a.classList.contains('tag')) track('menu_tag_click', {label: a.textContent.trim().slice(0, 30)});
  else if (a.classList.contains('ig-post')) track('instagram_post_click', {link_url: href});
  else if (a.matches('.pend')) track('light_switch', {label: document.documentElement.classList.contains('dark') ? 'on' : 'off'});
  else if (a.classList.contains('btn')) track('button_click', {label: a.textContent.trim().slice(0, 30)});
}, true);

/* ---------- 品書き札 ---------- */
function tagsHTML(acts){
  return acts.filter(a => a.tag).map((a, i) => `<a class="tag rough ${esc(a.color || 'white')}" style="transform:rotate(${[-2,1.5,-.6][i%3]}deg)" href="${url(a)}"><b>${esc(a.tag)}</b><i>${esc(a.tag_date || '')}</i></a>`).join('');
}
function bindTags(box){
  box.addEventListener('click', e => {
    const t = e.target.closest('.tag'); if (!t || reduce) return;
    e.preventDefault(); t.classList.remove('flip'); void t.offsetWidth; t.classList.add('flip');
    setTimeout(() => { location.href = t.href; }, 450);
  });
}

/* ---------- 活動カード（一覧） ---------- */
const cardHTML = (a, i) => `<a class="e" href="${url(a)}" data-cat="${esc(a.category)}">
  <figure class="pf rough"><span class="tape" style="background:${['rgba(255,217,74,.8)','rgba(63,125,219,.45)','rgba(255,138,92,.6)'][i%3]}"></span>${pic(a, true)}</figure>
  <div class="meta"><span class="chip rough">${esc(a.category)}</span><span>${esc(a.date_label || fmt(a.date))}</span></div>
  <h2>${esc(a.title)}</h2><p>${esc(a.summary)}</p><span class="link">くわしく読む →</span></a>`;

/* ---------- お知らせ ---------- */
const newsHTML = list => list.map(n => `<li><time datetime="${esc(n.date)}">${fmt(n.date)}</time><h3>${esc(n.title)}</h3>
  ${n.link ? `<a class="src link" href="${esc(n.link)}">Instagramで見る</a>` : '<span></span>'}${n.text ? `<p>${esc(n.text)}</p>` : ''}</li>`).join('');

/* ---------- ページごとの表示 ---------- */
const renders = {
  async home(){
    const [acts, news] = await Promise.all([rawP, newsP]);
    // 写真の入れ替え
    document.querySelectorAll('.slides').forEach((box, bi) => {
      const set = box.dataset.set.split(',');
      box.innerHTML = set.map((n, i) => `<img src="img/${n}.jpg" alt=""${i ? '' : ' class="on"'}>`).join('');
      if (reduce) return;
      let k = 0; const imgs = box.querySelectorAll('img');
      setInterval(() => { imgs[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); }, 3200 + bi * 700);
    });
    // 札
    const tg = $('#tags'); tg.innerHTML = tagsHTML(acts); bindTags(tg);
    // お知らせ
    $('#newsTop').innerHTML = newsHTML(news.slice(0, 3));
    igEmbed(); radio();
    // 真ん中固定の活動紹介
    stickActs(acts.filter(a => a.featured && a.image));
  },
  async activities(){
    const acts = await actsP;
    const cats = ['すべて', ...new Set(acts.map(a => a.category))];
    const tb = $('#tabs'), bk = $('#book');
    const draw = c => {
      const list = c === 'すべて' ? acts : acts.filter(a => a.category === c);
      bk.innerHTML = list.map(cardHTML).join('') || '<p>まだ活動がありません。</p>';
      [...tb.children].forEach(b => b.classList.toggle('on', b.dataset.c === c));
    };
    tb.innerHTML = cats.map(c => `<button data-c="${esc(c)}">${esc(c)}<small>${c === 'すべて' ? acts.length : acts.filter(a => a.category === c).length}</small></button>`).join('');
    tb.addEventListener('click', e => { const b = e.target.closest('button'); if (b) draw(b.dataset.c); });
    draw('すべて');
  },
  async activity(){
    const acts = await actsP;
    const show = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const a = acts.find(x => x.id === id) || acts[0];
      if (!a) { $('#dmain').innerHTML = '<p>活動が見つかりませんでした。</p>'; return; }
      document.title = `${a.title}｜山形大学公認サークル よろづや`;
      const md = document.querySelector('meta[name="description"]'); if (md) md.content = a.summary || a.lead || md.content;
      const og = document.querySelector('meta[property="og:title"]'); if (og) og.content = document.title;
      $('#dhero').innerHTML = `<figure class="pf rough" style="transform:rotate(-.6deg)"><span class="tape"></span>${pic(a, true)}</figure>`;
      const facts = (a.facts || []).filter(f => f.label && f.value);
      $('#dmain').innerHTML = `<article>
        <div class="e"><div class="meta" style="margin-top:0"><span class="chip rough">${esc(a.category)}</span><span>${esc(a.date_label || fmt(a.date))}</span></div></div>
        <h1>${esc(a.title)}</h1>
        ${a.lead ? `<p class="dlead">${esc(a.lead)}</p>` : ''}
        ${(a.sections || []).map(s => `<h2>${STAR('#FFD94A')}${esc(s.heading)}</h2>${paras(s.text)}`).join('')}
        ${(a.gallery || []).length ? `<div class="gal">${a.gallery.map(g => `<figure class="pf rough"><img src="${esc(g.image)}" alt="" loading="lazy"><figcaption>${esc(g.caption)}</figcaption></figure>`).join('')}</div>` : ''}
        ${reel(a.instagram_embed)}
        <p style="margin-top:46px"><a class="btn white rough" href="activities.html">← 活動いちらんへ</a></p>
      </article>
      <aside class="side">
        ${facts.length || a.number ? `<div class="memo rough"><span class="tape" style="background:rgba(63,125,219,.45)"></span><h3>メモ</h3>
          <dl>${facts.map(f => `<dt>${esc(f.label)}</dt><dd>${f.url ? `<a href="${esc(f.url)}" rel="noopener">${esc(f.value)}</a>` : esc(f.value)}</dd>`).join('')}</dl>
          ${a.number ? `<div style="margin-top:18px">${esc(a.number_label || '')}<div class="big">${esc(a.number)}<small>${esc(a.number_unit || '')}</small></div></div>` : ''}</div>` : ''}
        ${a.instagram ? `<h3 class="s">Instagramでも見られます</h3><a class="link" href="${esc(a.instagram)}">投稿を見る →</a>` : ''}
        <h3 class="s">ほかの活動</h3>
        ${acts.filter(x => x.id !== a.id).slice(0, 4).map(x => `<a class="mini" href="${url(x)}">${pic(x)}${esc(x.title)}</a>`).join('')}
      </aside>`;
      scrollTo(0, 0);
    };
    addEventListener('hashchange', show); show();
  },
  async privacy(){
    const b = $('#trackBtn'), msg = $('#trackMsg');
    const draw = () => { const off = !tracking(); b.textContent = off ? 'アクセス解析を再開する' : 'アクセス解析を止める'; msg.textContent = off ? 'このブラウザでは、アクセス解析を止めています。' : ''; };
    b.addEventListener('click', () => { try { tracking() ? localStorage.setItem(NOTRACK, '1') : localStorage.removeItem(NOTRACK); } catch (e) {} draw(); });
    draw();
  },
  async sponsor(){
    const list = await getJSON('data/sponsors.json').then(d => d.sponsors || []).catch(() => []);
    $('#sponsors').innerHTML = sponsorHTML(list);
    const mains = list.filter(x => x && x.name && x.main);
    $('#mainSponsor').innerHTML = mains.map(mainSponsorHTML).join('');
    $('#mainSponsorSec').hidden = !mains.length;
  },
  async news(){ igEmbed(); $('#newsAll').innerHTML = newsHTML(await newsP) || '<li>まだお知らせはありません。</li>'; },
  async contact(){
    const s = await siteP;
    if (s.instagram_dm) $('#dmBtn').href = s.instagram_dm;
    const btn = $('#copyBtn'), msg = $('#copyMsg');
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('#tmpl').textContent); msg.textContent = 'コピーしました。DMの入力欄にはりつけてください。'; }
      catch (e) { const r = document.createRange(); r.selectNodeContents($('#tmpl')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); msg.textContent = 'コピーできなかったので、文を選択しました。長押しまたは右クリックでコピーしてください。'; }
    });
  }
};

/* ---------- 真ん中固定・両側スクロール ---------- */
function stickActs(acts){
  const sec = $('#acts'); if (!sec || !acts.length) { sec && sec.remove(); return; }
  const L = $('#colL'), R = $('#colR'), dots = $('#dots');
  const card = a => `<a href="${url(a)}"><figure class="pf rough"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><figcaption>${esc(a.photo_caption || a.title)}</figcaption></figure></a>`;
  const odd = acts.filter((_, i) => i % 2), even = acts.filter((_, i) => !(i % 2));
  const narrow = innerWidth <= 760;
  L.innerHTML = (narrow ? acts : even.concat(even.length < 4 ? even : [])).map(card).join('');
  R.innerHTML = narrow ? '' : odd.concat(odd.length < 4 ? odd : []).map(card).join('');
  if (narrow) { // スマホ：横にスクロールした写真に合わせて、上の説明を切り替える
    L.addEventListener('scroll', () => {
      const w = L.firstElementChild ? L.firstElementChild.getBoundingClientRect().width + 18 : 1;
      set(Math.min(acts.length - 1, Math.round(L.scrollLeft / w)));
    }, {passive: true});
  }
  dots.innerHTML = acts.map(() => '<b></b>').join('');
  const mT = $('#midT'), mD = $('#midD'), mM = $('#midM'), mL = $('#midL');
  let cur = -1;
  const set = i => {
    if (i === cur) return; cur = i; const a = acts[i];
    mT.innerHTML = `<span>${esc(a.title)}</span>`; mD.textContent = a.summary || ''; mM.textContent = a.date_label || '';
    mL.href = url(a);
    [...dots.children].forEach((b, j) => b.classList.toggle('on', j === i));
  };
  set(0);
  const on = () => {
    if (innerWidth <= 760) return;
    const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / span));
    const lMax = Math.max(0, L.scrollHeight - innerHeight * .75), rMax = Math.max(0, R.scrollHeight - innerHeight);
    L.style.transform = `translateY(${-p * lMax}px)`;
    R.style.transform = `translateY(${-rMax + p * rMax}px)`;
    set(Math.min(acts.length - 1, Math.floor(p * acts.length * .999)));
  };
  addEventListener('scroll', on, {passive:true}); addEventListener('resize', on); on();
}

/* ---------- 落ちてきてはねる ---------- */
const SETS = {
  a: [['star','#FFD94A',40,40],['candy','#FF8A5C',70,34],['ball','#3F7DDB',38,38],['star','#3F7DDB',30,30],['candy','#FFD94A',62,30],['fuda','#fff',26,60],['star','#FF8A5C',34,34]],
  b: [['fuda','#FFEFA8',26,60],['fuda','#C9DBF6',26,60],['candy','#3F7DDB',66,32],['star','#FFD94A',36,36],['bulb','',40,64],['ball','#FF8A5C',34,34]],
  c: [['star','#FFD94A',44,44],['candy','#FF8A5C',70,34],['star','#3F7DDB',30,30],['ball','#FFD94A',36,36],['candy','#3F7DDB',60,29]]
};
function setupGround(g){
  const box = g.querySelector('.drop'), list = SETS[g.dataset.drop] || SETS.a;
  const n = innerWidth < 600 ? Math.min(4, list.length) : list.length;
  box.innerHTML = list.slice(0, n).map(([k, c, w, h], i) => `<i style="width:${w}px;height:${h}px;left:${6 + i * (86 / n) + Math.random() * 5}%" data-h="${h}">${S[k](c)}</i>`).join('');
  const items = [...box.children].map(el => ({el, h:+el.dataset.h, y:0, vy:0, rot:0, vr:0, end:(Math.random() - .5) * 40, done:true}));
  const place = o => { o.el.style.transform = `translate(0,${o.y}px) rotate(${o.rot}deg)`; };
  const drop = () => {
    box.classList.add('go');
    if (reduce) { items.forEach(o => { o.y = -o.h + 2; o.rot = o.end; place(o); }); return; }
    items.forEach(o => { o.y = -(innerHeight * .6 + Math.random() * 300); o.vy = 0; o.done = false; o.rot = Math.random() * 360; o.vr = (Math.random() - .5) * 500; place(o); });
    let last = performance.now();
    (function step(t){
      const dt = Math.min(.033, (t - last) / 1000); last = t; let alive = false;
      items.forEach(o => {
        if (o.done) return; alive = true;
        o.vy += 2600 * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
        const floor = -o.h + 2;
        if (o.y >= floor) { o.y = floor; o.vy *= -.48; o.vr *= .5; if (Math.abs(o.vy) < 60) { o.vy = 0; o.done = true; o.rot = o.end; } }
        place(o);
      });
      if (alive) requestAnimationFrame(step);
    })(last);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !g.dataset.fell) { g.dataset.fell = 1; drop(); } }), {rootMargin:'0px 0px -25% 0px'});
  io.observe(g);
  g.addEventListener('click', drop);
}
document.querySelectorAll('.ground').forEach(setupGround);

/* ---------- 付箋が落ちてくる ---------- */
const rg = $('#rules');
if (rg) {
  if (reduce) [...rg.children].forEach(c => c.style.transform = `rotate(${c.style.getPropertyValue('--rot')})`);
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { [...rg.children].forEach(c => c.classList.add('in')); io2.disconnect(); } }), {rootMargin:'0px 0px -20% 0px'});
  io2.observe(rg);
}

/* ---------- セクションをまたぐ青い糸 ---------- */
if (document.body.dataset.thread !== undefined) {
  document.body.insertAdjacentHTML('afterbegin', '<svg id="thread" aria-hidden="true"><path fill="none" stroke="#3F7DDB" stroke-width="3" stroke-linecap="round" filter="url(#r)"/></svg>');
  const th = $('#thread'), tp = th.firstChild; let len = 0;
  const draw = () => {
    const H = document.body.scrollHeight, W = document.documentElement.clientWidth;
    th.setAttribute('viewBox', `0 0 ${W} ${H}`); th.style.height = H + 'px';
    const gs = [...document.querySelectorAll('main > .ground')].map(s => s.offsetTop);
    if (!gs.length) return;
    const ys = [document.querySelector('main').offsetTop, ...gs, H - 260];
    const ex = [W * .025, W * .975];
    let side = 1, d = `M ${W * .5} ${ys[0] + 24} C ${ex[1]} ${ys[0] + 24}, ${ex[1]} ${ys[0] + 60}, ${ex[1]} ${ys[0] + 140}`;
    for (let i = 1; i < ys.length; i++) {
      const y = ys[i], from = ex[side], to = ex[1 - side];
      d += ` L ${from} ${y - 90} C ${from} ${y - 10}, ${to} ${y - 30}, ${to} ${y + 70}`;
      side = 1 - side;
    }
    tp.setAttribute('d', d); len = tp.getTotalLength(); tp.style.strokeDasharray = len; on();
  };
  const on = () => {
    if (!len) return;
    if (reduce) { tp.style.strokeDashoffset = 0; return; }
    const p = Math.min(1, (scrollY + innerHeight * .7) / document.body.scrollHeight);
    tp.style.strokeDashoffset = len * (1 - p);
  };
  addEventListener('scroll', on, {passive:true});
  const ro = new ResizeObserver(draw); ro.observe(document.body);
  document.fonts && document.fonts.ready.then(draw);
}


/* ---------- Instagram の埋め込み ---------- */
const IG_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="#2A2A2A" stroke-width="2.6" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="16" fill="#FFE7DC"/><circle cx="32" cy="32" r="11"/><circle cx="46" cy="18" r="2.5" fill="#2A2A2A"/></svg>';
async function igEmbed(){
  const row = $('#igGrid'); if (!row) return;
  const s = await siteP, posts = (s.instagram_posts || []).filter(p => p && p.url);
  if (s.instagram && $('#igMore')) $('#igMore').href = s.instagram;
  if (!posts.length) { row.closest('section') && row.previousElementSibling && row.previousElementSibling.remove(); row.remove(); return; }
  row.innerHTML = posts.map(p => `<a class="ig-post rough" href="${esc(p.url)}">
    <span class="who"><img src="img/logo.png" alt="">yoroduya.yu</span>
    ${p.image ? `<img class="ph-sq" src="${esc(p.image)}" alt="" loading="lazy">` : `<span class="ph-sq ill yellow" style="display:grid">${IG_ICON}</span>`}
    <p>${esc(p.caption || '')}</p>
    <span class="meta2"><span>${fmt(p.date)}</span><span>Instagramで見る →</span></span></a>`).join('');
  const nav = row.parentElement.querySelectorAll('.ig-nav button');
  const step = () => (row.firstElementChild ? row.firstElementChild.getBoundingClientRect().width + 22 : 300);
  const upd = () => { if (nav.length) { nav[0].disabled = row.scrollLeft < 4; nav[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; } };
  nav.forEach(b => b.addEventListener('click', () => row.scrollBy({left: step() * +b.dataset.d, behavior: reduce ? 'auto' : 'smooth'})));
  row.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); row.scrollBy({left: step() * (e.key === 'ArrowRight' ? 1 : -1), behavior: reduce ? 'auto' : 'smooth'}); } });
  row.addEventListener('scroll', upd, {passive: true}); upd();
  // マウスでつかんで横に動かす
  let down = false, sx = 0, sl = 0, moved = false;
  row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = row.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; row.style.scrollSnapType = 'none'; } row.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (down) { down = false; row.style.scrollSnapType = ''; } });
  row.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  row.addEventListener('dragstart', e => e.preventDefault());
}

/* ---------- よろづラジオ（YouTube） ---------- */
async function radio(){
  const box = $('#radioBox'); if (!box) return;
  const u = String((await siteP).youtube_url || '').trim(); if (!u) return;
  const list = u.match(/[?&]list=([\w-]+)/), vid = u.match(/(?:youtu\.be\/|v=|\/live\/|\/shorts\/|\/embed\/)([\w-]{11})/);
  const src = vid ? `https://www.youtube-nocookie.com/embed/${vid[1]}` : list ? `https://www.youtube-nocookie.com/embed/videoseries?list=${list[1]}` : '';
  $('.soon', box).textContent = 'on air';
  $('.radio-txt p:last-child', box).innerHTML = src ? 'よろづやのメンバーがお届けするラジオです。' : `<a class="btn rough" href="${esc(u)}">YouTubeで聴く</a>`;
  if (src) box.insertAdjacentHTML('beforeend', `<iframe class="radio-embed" src="${src}" title="よろづラジオ" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`);
}

/* ---------- カーソル：追いかける輪と、こぼれる道具 ---------- */
if (matchMedia('(pointer: fine)').matches && !reduce) {
  document.documentElement.classList.add('cc');
  document.body.insertAdjacentHTML('beforeend', `<div class="bits" aria-hidden="true"></div>
    <div class="cur-ring" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="rgba(255,217,74,.35)" stroke="#2A2A2A" stroke-width="2" stroke-dasharray="6 4" filter="url(#r)"/></svg><span></span></div>
    <div class="cur-dot" aria-hidden="true"></div>`);
  const dot = $('.cur-dot'), ring = $('.cur-ring'), lab = $('span', ring), bits = $('.bits');
  let mx = -100, my = -100, rx = -100, ry = -100, lx = null, ly = null, acc = 0;
  const K = 'fill="none" stroke="#2A2A2A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const T = [ // スポーツ・仕事道具・おもちゃ
    `<svg viewBox="0 0 64 64" ${K}><circle cx="32" cy="32" r="26" fill="#fff"/><path d="M32 20 L42 27 L38 39 H26 L22 27 Z" fill="#2A2A2A"/><path d="M32 6 V20 M42 27 L56 23 M38 39 L46 52 M26 39 L18 52 M22 27 L8 23"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><circle cx="32" cy="32" r="26" fill="#fff"/><path d="M14 14 C24 24 24 40 14 50 M50 14 C40 24 40 40 50 50" stroke="#FF5A4E"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><circle cx="32" cy="32" r="26" fill="#FF8A5C"/><path d="M6 32 H58 M32 6 V58 M13 14 C26 24 26 40 13 50 M51 14 C38 24 38 40 51 50"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><ellipse cx="24" cy="24" rx="16" ry="19" fill="#C9DBF6" transform="rotate(-35 24 24)"/><path d="M14 16 L34 34 M18 10 L36 28 M10 22 L28 38 M34 34 L56 56"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M24 40 L10 10 L54 10 L40 40 Z" fill="#fff"/><path d="M20 10 L28 40 M32 10 V40 M44 10 L36 40"/><circle cx="32" cy="48" r="9" fill="#FFD94A"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M30 30 L52 52" stroke-width="6" stroke="#B07A4A"/><rect x="8" y="10" width="34" height="16" rx="3" fill="#9AA3AD" transform="rotate(45 25 18)"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M12 52 L16 40 L46 10 L54 18 L24 48 Z" fill="#FFD94A"/><path d="M42 14 L50 22 M12 52 L24 48"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><circle cx="18" cy="46" r="8" fill="#fff"/><circle cx="46" cy="46" r="8" fill="#fff"/><path d="M24 40 L46 8 M40 40 L18 8" stroke="#3F7DDB"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M40 8 C32 10 30 20 36 26 L12 50 L16 54 L40 30 C46 36 56 34 58 26 L50 28 L46 20 L50 12 Z" fill="#C9D1D9"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><rect x="6" y="22" width="52" height="16" rx="2" fill="#FFEFA8"/><path d="M14 22 V30 M22 22 V27 M30 22 V30 M38 22 V27 M46 22 V30"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><rect x="10" y="14" width="44" height="28" rx="3" fill="#E6EEFC"/><path d="M4 48 H60 L56 42 H8 Z" fill="#fff"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><circle cx="30" cy="40" r="16" fill="#FF7AA2"/><circle cx="30" cy="40" r="5"/><path d="M30 24 C30 14 40 8 50 6"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M32 8 L54 30 L32 56 L10 30 Z" fill="#FFD94A"/><path d="M10 30 H54 M32 56 V62"/><path d="M32 8 V2"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M24 16 H40 V26 L48 30 V40 H16 V30 L24 26 Z" fill="#E8C89A"/><circle cx="32" cy="10" r="7" fill="#FF5A4E"/><path d="M32 40 V58"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><path d="M6 30 L58 10 L40 56 L30 36 Z" fill="#fff"/><path d="M30 36 L58 10"/></svg>`,
    `<svg viewBox="0 0 64 64" ${K}><rect x="10" y="20" width="44" height="30" rx="3" fill="#5CC98A"/><circle cx="22" cy="16" r="5" fill="#5CC98A"/><circle cx="42" cy="16" r="5" fill="#5CC98A"/></svg>`
  ];
  const live = [];
  // はねる相手：画像・見出し・文章・ボタンなど（画面に見えているものだけ）
  const OBST = 'main img, main .pf, main .ig-post, main h1, main h2, main h3, main p, main .btn, main .tag, main .news-list li, main .rule, main .st, main .bub, main .help, .hd .logo, .hd .nav a';
  let rects = [], dirty = true, lastScan = 0;
  const scan = t => {
    lastScan = t; dirty = false; rects = [];
    for (const el of document.querySelectorAll(OBST)) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      rects.push({top: r.top, left: r.left, right: r.right});
      if (rects.length > 160) break;
    }
    rects.sort((a, b) => a.top - b.top);
  };
  addEventListener('scroll', () => { dirty = true; }, {passive: true});
  addEventListener('resize', () => { dirty = true; });
  setInterval(() => { dirty = true; }, 1000);
  const spawn = (x, y, dx, dy) => {
    if (live.length > 12) { const o = live.shift(); o.el.remove(); }
    const el = document.createElement('i'), sz = 26 + Math.random() * 14;
    el.style.width = el.style.height = sz + 'px';
    el.innerHTML = T[Math.random() * T.length | 0];
    bits.appendChild(el);
    const n = Math.hypot(dx, dy) || 1;
    live.push({el, sz, x: x - dx / n * 18 - sz / 2, y: y - dy / n * 18 - sz / 2, vx: -dx / n * (40 + Math.random() * 60) + (Math.random() - .5) * 80, vy: -80 - Math.random() * 120, r: Math.random() * 360, vr: (Math.random() - .5) * 540, t: 0, bounces: 0, rest: null, restT: 0});
  };
  const HOV = 'a, button, .tag, .ground, [data-cursor], .pf, .ig-post';
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (lx !== null) {
      const dx = mx - lx, dy = my - ly; acc += Math.hypot(dx, dy);
      if (acc > 190) { acc = 0; spawn(mx, my, dx, dy); }
    }
    lx = mx; ly = my;
    const h = e.target.closest && e.target.closest(HOV);
    ring.classList.toggle('big', !!h);
    lab.textContent = !h ? '' : h.dataset.cursor || (h.classList.contains('tag') ? 'めくる' : h.classList.contains('ground') ? 'おとす' : 'みる');
  }, {passive: true});
  // ボタンは少し吸いつく・画像はかたむく
  const MAG = '.btn, .ig-nav button, .menu-btn, .pend';
  const TILT = '.pf, .ig-post, .e .ill';
  let magEl = null, tiltEl = null;
  addEventListener('mousemove', e => {
    const m = e.target.closest && e.target.closest(MAG);
    if (magEl && magEl !== m) { magEl.style.translate = ''; magEl = null; }
    if (m && !m.classList.contains('pend')) {
      const r = m.getBoundingClientRect();
      m.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
      magEl = m;
    }
    const tl = e.target.closest && e.target.closest(TILT);
    if (tiltEl && tiltEl !== tl) { tiltEl.style.removeProperty('--rx'); tiltEl.style.removeProperty('--ry'); tiltEl.classList.remove('tilt'); tiltEl = null; }
    if (tl) {
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg');
      tl.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 14 + 'deg');
      tl.classList.add('tilt'); tiltEl = tl;
    }
  }, {passive: true});
  addEventListener('mousedown', () => ring.classList.add('down'));
  addEventListener('mouseup', () => ring.classList.remove('down'));
  addEventListener('click', e => { for (let i = 0; i < 2; i++) spawn(e.clientX, e.clientY, Math.cos(i * 2.4), Math.sin(i * 2.4) - 1); });
  document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = ring.style.opacity = 1; });
  let last = performance.now();
  (function loop(t){
    const dt = Math.min(.033, (t - last) / 1000); last = t;
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    dot.style.transform = `translate(${mx}px,${my}px)`;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    if (dirty && t - lastScan > 120) scan(t);
    for (let i = live.length - 1; i >= 0; i--) {
      const o = live[i]; o.t += dt;
      const prevB = o.y + o.sz;
      o.vy += 1500 * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt;
      const cx = o.x + o.sz / 2;
      if (o.vy > 0 && !o.bounces) { // 画像や文字に1回だけはねて、あとは落ちていく
        const nb = o.y + o.sz;
        for (const r of rects) {
          if (prevB <= r.top + 2 && nb >= r.top && cx >= r.left && cx <= r.right) {
            o.y = r.top - o.sz; o.bounces = 1;
            o.vy = -Math.max(220, o.vy * .55); o.vx = o.vx * .8 + (Math.random() - .5) * 160; o.vr = (Math.random() - .5) * 700;
            break;
          }
        }
      }
      o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`;
      o.el.style.opacity = Math.max(0, 1 - Math.max(0, o.t - 3.2) / .8);
      if (o.y > innerHeight + 60 || o.t > 4) { o.el.remove(); live.splice(i, 1); }
    }
    requestAnimationFrame(loop);
  })(last);
}

/* ---------- 日本語の改行を文節で（BudouX） ----------
   文の途中や1文字だけの改行を防ぐため、文節の切れ目にだけ改行の候補（<wbr>）を入れる。
   あとから書き込まれる文章（活動・お知らせなど）も自動で処理する。 */
(() => {
  const split = window.yoroduyaPhrase;
  if (!split) return;
  const JA = /[\u3040-\u30ff\u3400-\u9fff\uff01-\uff60]/;
  const SKIP = 'script,style,pre,textarea,svg,noscript,.drop,.bits,.cur-dot,.cur-ring,#intro .in-hint';
  const done = new WeakSet();
  const len = w => w.replace(/[\s。、！？!?」』）)・,.]/g, '').length;
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('ja', {granularity: 'word'}) : null;
  // 1行に入りきらない長い文節（例：大学生向けアプリづくり講座）は、単語の切れ目で3文字以上ずつに分ける
  const cut = w => {
    if (!seg || len(w) < 6) return [w];
    const out = []; let cur = '';
    for (const {segment} of seg.segment(w)) { if (len(cur) >= 3 && len(segment) >= 2) { out.push(cur); cur = ''; } cur += segment; }
    if (cur) { if (out.length && len(cur) < 3) out[out.length - 1] += cur; else out.push(cur); }
    return out;
  };
  const refine = (ps, fit = 99) => {
    // 「」の中が短く、1行に収まるときは、かっこの途中で改行しない（例：「バイブコーディング」）
    const m = []; let grp = null;
    const flush = () => { const j = grp.join(''); if (len(j) <= Math.min(14, fit)) m.push(j); else m.push(...grp); grp = null; };
    for (const w of ps) {
      if (grp) { grp.push(w); if (/[」』”]/.test(w)) flush(); continue; }
      if (w.lastIndexOf('「') > w.lastIndexOf('」')) grp = [w]; else m.push(w);
    }
    if (grp) m.push(...grp);
    // 2文字以下で助詞や記号で終わらない文節（例：「盛り」「たの」）は、次とつなげて言葉の途中で改行しない
    const tiny = [];
    for (let i = 0; i < m.length; i++) {
      const w = m[i];
      if (i < m.length - 1 && len(w) <= 2 && (i === 0 && /^[\u3040-\u309f]+$/.test(w) || !/[はがをにでともへやのか、。・！？」）\s]$/.test(w)) && len(w + m[i + 1]) <= fit) { m[i + 1] = w + m[i + 1]; continue; }
      tiny.push(w);
    }
    ps = tiny.flatMap(w => len(w) > fit ? cut(w) : [w]);
    // 最後が2文字以下（例：「押す」「方々」）なら、前とつなげて1文字・2文字だけの行を作らない
    const n = ps.length;
    if (n > 1 && len(ps[n - 1]) <= 2 && len(ps[n - 2] + ps[n - 1]) <= Math.min(9, fit)) ps.splice(-2, 2, ps[n - 2] + ps[n - 1]);
    return ps;
  };
  const doText = t => {
    if (done.has(t)) return;
    done.add(t);
    const s = t.nodeValue;
    if (!s || s.length < 4 || !JA.test(s)) return;
    const p = t.parentElement;
    if (!p || p.closest(SKIP)) return;
    const box = p.closest('h1,h2,h3,p,li,dd,dt,figcaption,a,div') || p;
    const fs = parseFloat(getComputedStyle(p).fontSize) || 16;
    const fit = Math.max(4, Math.floor((box.clientWidth || innerWidth * .8) / fs) - 1);
    const parts = refine(split(s), fit);
    if (parts.length < 2) return;
    const f = document.createDocumentFragment();
    parts.forEach((w, i) => { if (i) f.appendChild(document.createElement('wbr')); const n = document.createTextNode(w); done.add(n); f.appendChild(n); });
    t.replaceWith(f);
  };
  const walk = root => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (tw.nextNode()) list.push(tw.currentNode);
    list.forEach(doText);
  };
  walk(document.body);
  document.documentElement.classList.add('bx');
  let q = [], timer = 0;
  new MutationObserver(ms => {
    ms.forEach(m => m.addedNodes.forEach(n => q.push(n)));
    if (!timer) timer = requestAnimationFrame(() => { timer = 0; const l = q; q = []; l.forEach(n => n.isConnected && walk(n)); });
  }).observe(document.body, {childList: true, subtree: true});
})();

hangBulbs();
(renders[page] || (() => {}))();
}
