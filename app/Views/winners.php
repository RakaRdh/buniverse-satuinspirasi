<?php
  $categories = $winnerCategories ?? [];
  $items      = $winnerItems ?? [];
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php
    $metaTitle = 'Pemenang Awards — ' . (!empty($seo['meta_title']) ? $seo['meta_title'] : ($site['title'] ?? 'Beritasatu Award 2026'));
    $metaDesc  = !empty($seo['meta_description']) ? $seo['meta_description'] : ($site['title'] . '. ' . $site['dates'] . ' di ' . $site['venue'] . '.');
    $ogImage   = !empty($seo['og_image_url']) ? $seo['og_image_url'] : base_url('assets/img/winners.webp');
  ?>
  <title><?= esc($metaTitle) ?></title>
  <meta name="description" content="<?= esc($metaDesc) ?>">
  <meta property="og:title" content="<?= esc($metaTitle) ?>">
  <meta property="og:description" content="<?= esc($metaDesc) ?>">
  <meta property="og:image" content="<?= esc($ogImage) ?>">
  <meta property="og:type" content="website">

  <link rel="shortcut icon" type="image/x-icon" href="<?= base_url('favicon.ico') ?>?v=<?= file_exists(FCPATH . 'favicon.ico') ? filemtime(FCPATH . 'favicon.ico') : time() ?>">
  <link rel="icon" type="image/x-icon" href="<?= base_url('favicon.ico') ?>?v=<?= file_exists(FCPATH . 'favicon.ico') ? filemtime(FCPATH . 'favicon.ico') : time() ?>">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="<?= base_url('assets/css/style.css') ?>?v=<?= file_exists(FCPATH . 'assets/css/style.css') ? filemtime(FCPATH . 'assets/css/style.css') : time() ?>">
  <link rel="stylesheet" href="<?= base_url('assets/css/tailwind.css') ?>?v=<?= file_exists(FCPATH . 'assets/css/tailwind.css') ? filemtime(FCPATH . 'assets/css/tailwind.css') : time() ?>">

  <?php if (!empty($themeProperties)): ?>
    <style id="live-theme-properties">
      :root {
        <?php foreach ($themeProperties as $tp): ?>
          <?= esc($tp['property']) ?>: <?= $tp['value'] ?>;
        <?php endforeach; ?>
      }
    </style>
  <?php endif; ?>
</head>
<body>

  <?= $this->include('partials/header') ?>

  <main id="mainContent">
    <div class="content-bg-wrapper bsa-gallery-page-wrapper">
      <canvas id="movingGradientCanvas" class="moving-gradient-bg" aria-hidden="true"></canvas>

      <section class="bsa-gallery-page-section">
        <div class="container">
          <div class="bsa-highlight-group-header bsa-gallery-page-header">
            <h1 class="section-title bsa-gallery-title">
              <span>Pemenang Awards</span>
            </h1>
            <a href="<?= base_url('/#winners') ?>" class="bsa-highlight-more-btn">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Kembali</span>
            </a>
          </div>

          <?php if (!empty($categories)): ?>
            <div class="winners-tabs" role="tablist" aria-label="Filter Kategori Pemenang Awards">
              <button type="button" class="winners-tab-btn is-active" data-category="all" role="tab" aria-selected="true">Semua</button>
              <?php foreach ($categories as $cat): ?>
                <button type="button" class="winners-tab-btn" data-category="<?= esc($cat['slug']) ?>" role="tab" aria-selected="false">
                  <?= esc($cat['label']) ?>
                </button>
              <?php endforeach; ?>
            </div>
          <?php endif; ?>

          <?php if (!empty($items)): ?>
            <div class="bsa-gallery-grid" id="winnersGrid">
              <?php foreach ($items as $item): ?>
                <button type="button"
                        class="bsa-gallery-grid-card"
                        data-category="<?= esc($item['category_slug']) ?>"
                        data-image="<?= esc($item['image_url']) ?>"
                        data-caption=""
                        aria-label="<?= esc($item['category_label']) ?>">
                  <img src="<?= esc($item['image_url']) ?>" alt="<?= esc($item['category_label']) ?>" loading="lazy">
                </button>
              <?php endforeach; ?>
            </div>
            <div class="bsa-highlight-empty" id="winnersEmptyState" style="display:none;">
              <p>Belum ada foto pemenang untuk kategori ini.</p>
            </div>
          <?php else: ?>
            <div class="bsa-highlight-empty">
              <p>Belum ada foto pemenang awards tersedia saat ini.</p>
            </div>
          <?php endif; ?>
        </div>
      </section>

      <?= $this->include('partials/footer') ?>
    </div>
  </main>

  <?= $this->include('partials/gallery_modal') ?>

  <button type="button" class="back-to-top-btn" id="backToTopBtn" aria-label="Kembali ke atas">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"></line>
      <polyline points="5 12 12 5 19 12"></polyline>
    </svg>
  </button>

  <script src="<?= base_url('assets/js/main.js') ?>?v=<?= file_exists(FCPATH . 'assets/js/main.js') ? filemtime(FCPATH . 'assets/js/main.js') : time() ?>"></script>
  <script src="<?= base_url('assets/js/moving-gradient.js') ?>?v=<?= file_exists(FCPATH . 'assets/js/moving-gradient.js') ? filemtime(FCPATH . 'assets/js/moving-gradient.js') : time() ?>"></script>
  <script>
    document.addEventListener('DOMContentLoaded', function () {
      const tabBtns = document.querySelectorAll('.winners-tab-btn');
      const cards = document.querySelectorAll('#winnersGrid .bsa-gallery-grid-card');
      const emptyBox = document.getElementById('winnersEmptyState');
      if (!tabBtns.length) return;

      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const targetCat = btn.getAttribute('data-category') || 'all';
          tabBtns.forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');

          let visibleCount = 0;
          cards.forEach(function (card) {
            const match = (targetCat === 'all' || card.getAttribute('data-category') === targetCat);
            card.style.display = match ? '' : 'none';
            if (match) visibleCount++;
          });

          if (emptyBox) {
            emptyBox.style.display = visibleCount === 0 ? '' : 'none';
          }
        });
      });
    });
  </script>
</body>
</html>

