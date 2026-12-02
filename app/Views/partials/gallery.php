<?php
  $items = [];
  if (!empty($galleryImages) && is_array($galleryImages)) {
      foreach ($galleryImages as $g) {
          if (!empty($g['image_url'])) {
              $items[] = [
                  'image_url' => $g['image_url'],
                  'caption'   => $g['caption'] ?? 'Beritasatu Award 2026',
              ];
          }
      }
  }

  $totalCount = count($items);
  $randomCenter = $totalCount > 0 ? array_rand($items) : 0;
  $leftIdx = ($totalCount >= 2) ? (($randomCenter - 1 + $totalCount) % $totalCount) : -1;
  $rightIdx = ($totalCount >= 3) ? (($randomCenter + 1) % $totalCount) : -1;
?>
<section class="gallery-section bsa-gallery-section" id="gallery">
  <div class="container">
    <div class="bsa-highlight-group-header bsa-gallery-header">
      <h2 class="section-title bsa-gallery-title">
        <span>Gallery</span>
      </h2>
      <a href="<?= base_url('gallery') ?>" class="bsa-highlight-more-btn">
        <span>Selengkapnya</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </a>
    </div>

    <?php if (!empty($items)): ?>
      <?php /* 3D Coverflow Carousel Container (without bottom arrow controls) */ ?>
      <div class="gallery-coverflow-wrapper" id="galleryCoverflow" tabindex="0" aria-label="Beritasatu Award 2026 Gallery Coverflow Carousel">
        <div class="gallery-coverflow-track">
          <?php foreach ($items as $idx => $item):
            $initialClass = ($idx === $randomCenter) ? 'is-center' : (($idx === $leftIdx) ? 'is-left' : (($idx === $rightIdx) ? 'is-right' : 'is-hidden'));
          ?>
            <div class="gallery-card <?= $initialClass ?>"
                 data-index="<?= $idx ?>"
                 data-caption="<?= esc($item['caption']) ?>"
                 tabindex="0"
                 role="button"
                 aria-label="<?= esc($item['caption']) ?>">
              <div class="gallery-card-inner">
                <img src="<?= esc($item['image_url']) ?>"
                     alt="<?= esc($item['caption']) ?>"
                     loading="lazy">
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    <?php else: ?>
      <div class="bsa-highlight-empty">
        <p>Belum ada foto galeri tersedia saat ini.</p>
      </div>
    <?php endif; ?>
  </div>
</section>
