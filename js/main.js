/* =========================================
   設定（ここだけ書き換えればOK）
   ========================================= */

// 「ヒアリングを申し込む」ボタンの行き先。
// Googleフォームなどを作ったら、そのURLを '' の中に貼り付けてください。
// 空のままなら、ページ下の「お申し込み」欄に移動します。
const APPLY_URL = '';

// 献立データのファイル（ベトナム語版は body の data-menu で指定）
const MENU_FILE = document.body.dataset.menu || 'data/menu.json';

// ページの言語（ja / vi）
const IS_VI = document.documentElement.lang === 'vi';


/* =========================================
   申し込みボタンの行き先を設定
   ========================================= */
if (APPLY_URL) {
  document.querySelectorAll('.js-apply').forEach((a) => {
    a.href = APPLY_URL;
    a.target = '_blank';
    a.rel = 'noopener';
  });
} else {
  // お申し込み欄の「ヒアリングを申し込む」は、行き先がまだないので電話・メールへ誘導
  const main = document.getElementById('apply-main');
  if (main) main.remove();
}


/* =========================================
   スクロールしたら、ふわっと表示する
   ========================================= */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}


/* =========================================
   写真：assets/ に画像があれば表示し、仮の枠を消す
   ========================================= */
document.querySelectorAll('.ph[data-src]').forEach((el) => {
  const img = new Image();
  img.onload = () => {
    el.style.backgroundImage = `url('${el.dataset.src}')`;
    el.classList.add('is-loaded');
  };
  img.src = el.dataset.src;
});


/* =========================================
   YouTube：クリックしたときだけ読み込む（ページを軽くするため）
   ========================================= */
const player = document.getElementById('movie-player');
if (player) {
  player.addEventListener('click', () => {
    const id = player.dataset.youtubeId;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.title = IS_VI ? 'Video thực tế – Đầu bếp lưu động' : '出張シェフ 実際の様子';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    player.replaceChildren(iframe);
    player.removeAttribute('aria-label');
  }, { once: true });
}


/* =========================================
   献立：data/menu.json を読み込んでカード表示
   ========================================= */
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

async function loadMenu() {
  const list = document.getElementById('menu-list');
  try {
    const res = await fetch(MENU_FILE, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();

    if (data.title) {
      // 改行記号（\n）があればそこで、なければ（日本語版のみ）最後の空白で改行する
      const titleEl = document.getElementById('menu-title');
      const nl = data.title.indexOf('\n');
      const cut = nl >= 0 ? nl : (IS_VI ? -1 : data.title.lastIndexOf(' '));
      if (cut > 0) {
        titleEl.replaceChildren(
          data.title.slice(0, cut), document.createElement('br'), data.title.slice(cut + 1)
        );
      } else {
        titleEl.textContent = data.title;
      }
    }
    if (data.note) document.getElementById('menu-note').textContent = data.note;

    list.innerHTML = (data.items || []).map((item) => {
      const alt = IS_VI ? `Ảnh: ${item.name}` : `${item.name}の写真`;
      const img = item.image
        ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(alt)}" loading="lazy">`
        : '';
      return `<li class="menu__item">${img}<p class="menu__name">${escapeHtml(item.name)}</p></li>`;
    }).join('');
  } catch (err) {
    list.innerHTML = IS_VI
      ? '<li class="menu__error">Không tải được thực đơn.</li>'
      : '<li class="menu__error">献立を読み込めませんでした。<br>（パソコンでファイルを直接開いた場合は表示されません。公開後のページでは表示されます）</li>';
  }
}
loadMenu();
