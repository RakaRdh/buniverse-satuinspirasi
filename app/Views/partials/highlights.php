<?php
  // 1. News items from BeritaSatu API (tag: satu-inspirasi, skip index 0, max 4)
  $newsItems = array_slice($relatedNewsBeritaSatu ?? [], 1, 4);
  $newsMoreUrl = 'https://www.beritasatu.com/tag/satu-inspirasi';

  // 2. Highlights items from CMS ($highlights['items']), split into YouTube & Instagram Reels (max 4 each)
  $allHighlightItems = $highlights['items'] ?? [];
  $youtubeItems = [];
  $reelsItems = [];

  foreach ($allHighlightItems as $hl) {
      $rawUrl = $hl['watch_url'] ?? ($hl['youtube_url'] ?? '');
      $platform = strtolower(trim((string) ($hl['platform'] ?? '')));
      if ($platform === '') {
          if (preg_match('%tiktok\.com%i', $rawUrl)) {
              $platform = 'tiktok';
          } elseif (preg_match('%(?:instagram\.com|instagr\.am)%i', $rawUrl)) {
              $platform = 'instagram';
          } else {
              $platform = 'youtube';
          }
      }

      if ($platform === 'youtube' && count($youtubeItems) < 3) {
          $youtubeItems[] = $hl;
      } elseif ($platform === 'instagram' && count($reelsItems) < 4) {
          $reelsItems[] = $hl;
      }
  }

  if (empty($newsItems) && empty($youtubeItems) && empty($reelsItems)) {
      return;
  }

  // Hardcoded "Selengkapnya" links for YouTube & Instagram Reels
  $youtubeMoreUrl = 'https://www.youtube.com/@BeritaSatu';
  $reelsMoreUrl = 'https://www.instagram.com/beritasatu/';

  $highlightGroups = [
      [
          'key'      => 'news',
          'title'    => 'News',
          'more_url' => $newsMoreUrl,
          'items'    => $newsItems,
          'is_reels' => false,
          'empty'    => 'Belum ada berita terkait saat ini.',
      ],
      [
          'key'      => 'youtube',
          'title'    => 'Youtube',
          'more_url' => $youtubeMoreUrl,
          'items'    => $youtubeItems,
          'is_reels' => false,
          'empty'    => 'Belum ada video YouTube saat ini.',
      ],
      [
          'key'      => 'reels',
          'title'    => 'Social Media',
          'more_url' => $reelsMoreUrl,
          'items'    => $reelsItems,
          'is_reels' => true,
          'empty'    => 'Belum ada Reels Instagram saat ini.',
      ],
  ];
?>
<section class="bsa-highlights-section" id="highlights">
  <div class="container">
    <div class="bsa-highlights-header">
      <h2 class="section-title bsa-highlights-title">
        <span>Highlights</span>
      </h2>
    </div>

    <div class="bsa-highlights-groups">
      <?php foreach ($highlightGroups as $group): ?>
        <?php if (empty($group['items'])) continue; ?>
        <div class="bsa-highlight-group" data-highlight-group="<?= esc($group['key']) ?>">
          <div class="bsa-highlight-group-header">
            <h3 class="bsa-highlight-group-title"><?= esc($group['title']) ?></h3>
            <a href="<?= esc($group['more_url']) ?>" target="_blank" rel="noopener noreferrer" class="bsa-highlight-more-btn">
              <span>Selengkapnya</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
          </div>

          <div class="bsa-highlight-grid <?= $group['is_reels'] ? 'is-reels-grid' : ($group['key'] === 'youtube' ? 'is-youtube-grid' : ($group['key'] === 'news' && count($group['items']) === 3 ? 'is-news-grid' : '')) ?>">
            <?php foreach ($group['items'] as $item):
              if ($group['key'] === 'news') {
                  $rawImg = $item['image'] ?? '';
                  $imgSrc = preg_match('#^https?://#i', $rawImg) ? $rawImg : base_url('assets/img/' . ($rawImg ?: 'overview.webp'));
                  $targetUrl = $item['url'] ?? $newsMoreUrl;
              } else {
                  $imgSrc = $item['thumbnail_url'] ?? base_url('assets/img/overview.webp');
                  $targetUrl = $item['watch_url'] ?? ($item['youtube_url'] ?? $group['more_url']);
              }
              $cardTitle = $item['title'] ?? '';
            ?>
              <a href="<?= esc($targetUrl) ?>" target="_blank" rel="noopener noreferrer" class="bsa-highlight-card <?= $group['is_reels'] ? 'is-reels' : ($group['key'] === 'youtube' ? 'is-youtube' : '') ?>" title="<?= esc($cardTitle) ?>">
                <img src="<?= esc($imgSrc) ?>" alt="<?= esc($cardTitle) ?>" class="bsa-highlight-card-img <?= $group['is_reels'] ? 'is-reels' : '' ?>" loading="lazy">
                <?php if ($group['key'] === 'youtube'): ?>
                  <span class="bsa-highlight-yt-badge" aria-hidden="true">
                    <svg viewBox="0 0 68 48" width="54" height="38">
                      <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#FF0000"/>
                      <path d="M45 24L27 14v20" fill="#FFFFFF"/>
                    </svg>
                  </span>
                <?php endif; ?>
                <?php if (!$group['is_reels']): ?>
                  <div class="bsa-highlight-card-overlay" aria-hidden="true"></div>
                  <div class="bsa-highlight-card-content">
                    <h4 class="bsa-highlight-card-title"><?= esc($cardTitle) ?></h4>
                  </div>
                <?php endif; ?>
              </a>
            <?php endforeach; ?>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
