/* 我的博客 — 静态版交互（摸鱼日记风格） */
(function () {
  function escapeHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  // 顶部滚动效果
  var headerEl = document.getElementById('site-header');
  if (headerEl) {
    window.addEventListener('scroll', function () {
      headerEl.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });
  }

  // 年份
  var yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 文章页：分类筛选 + 搜索
  var posts = window.__POSTS__;
  var results = document.getElementById('article-results');
  var meta = document.getElementById('results-meta');
  if (!posts || !results) return;

  function fmtDate(d) {
    var p = d.split('-');
    return p[0] + '年' + Number(p[1]) + '月' + Number(p[2]) + '日';
  }

  var state = { category: '全部', query: '' };

  function cardHtml(p, i) {
    var tags = (p.tags || []).slice(0, 3).join(' ');
    return '<article class="article-card" data-category="' + escapeHtml(p.category) + '" data-search="' +
      escapeHtml((p.title + ' ' + p.summary + ' ' + tags).toLowerCase()) + '">' +
      '<div class="card-topline">' +
      '<span class="category">' + escapeHtml(p.category) + '</span>' +
      '<span class="card-number">' + String(i + 1).padStart(2, '0') + '</span>' +
      '</div>' +
      '<h3><a href="' + p.url + '">' + escapeHtml(p.title) + '</a></h3>' +
      '<p class="card-summary">' + escapeHtml(p.summary) + '</p>' +
      '<div class="card-footer">' +
      '<time datetime="' + p.date + '">' + fmtDate(p.date) + '</time>' +
      '<span>' + p.readMinutes + ' 分钟</span>' +
      '</div></article>';
  }

  function render() {
    var list = posts.filter(function (p) {
      var inCat = state.category === '全部' || p.category === state.category;
      var hay = (p.title + ' ' + p.summary + ' ' + (p.tags || []).join(' ')).toLowerCase();
      return inCat && (!state.query || hay.indexOf(state.query) !== -1);
    });
    results.innerHTML = list.length
      ? list.map(cardHtml).join('')
      : '<div class="article-grid"><div class="empty-state"><strong>没有找到相关文章</strong>换个关键词或分类试试看。</div></div>';
    if (meta) meta.textContent = '共 ' + list.length + ' 篇文章';
  }

  document.querySelector('.category-filters').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    document.querySelectorAll('.filter-button').forEach(function (b) {
      b.classList.toggle('active', b === btn);
    });
    render();
  });

  var search = document.getElementById('article-search');
  if (search) search.addEventListener('input', function (e) {
    state.query = e.target.value.trim().toLowerCase();
    render();
  });

  render();
})();
