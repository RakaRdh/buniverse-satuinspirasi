<?php

namespace App\Libraries;

/**
 * Hardcoded data source for Beritasatu Award (BSA) 2026 Winners.
 * Images are grouped per award category under public/assets/img/{folder}/.
 */
class AwardsWinnerData
{
    /**
     * Return all 7 award categories with their respective winner image lists.
     */
    public static function getCategories(): array
    {
        $categories = [
            [
                'slug'   => 'inspirasi-inovasi-teknologi',
                'label'  => 'Inspirasi Inovasi Teknologi',
                'group'  => 'Governance — Pemerintah Pusat & Daerah',
                'images' => [
                    'assets/img/iit/iit1.webp',
                    'assets/img/iit/iit2.webp',
                    'assets/img/iit/iit3.webp',
                    'assets/img/iit/iit4.webp',
                    'assets/img/iit/iit5.webp',
                    'assets/img/iit/iit6.webp',
                ],
            ],
            [
                'slug'   => 'inspirasi-sosial',
                'label'  => 'Inspirasi Sosial',
                'group'  => 'Governance — Pemerintah Pusat & Daerah',
                'images' => [
                    'assets/img/is/is1.webp',
                    'assets/img/is/is2.webp',
                    'assets/img/is/is3.webp',
                    'assets/img/is/is4.webp',
                    'assets/img/is/is5.webp',
                    'assets/img/is/is6.webp',
                    'assets/img/is/is7.webp',
                    'assets/img/is/is8.webp',
                ],
            ],
            [
                'slug'   => 'inspirasi-budaya-pariwisata',
                'label'  => 'Inspirasi Budaya & Pariwisata',
                'group'  => 'Governance — Pemerintah Pusat & Daerah',
                'images' => [
                    'assets/img/ibp/ibp1.webp',
                    'assets/img/ibp/ibp2.webp',
                    'assets/img/ibp/ibp3.webp',
                    'assets/img/ibp/ibp4.webp',
                ],
            ],
            [
                'slug'   => 'inspirasi-ekonomi',
                'label'  => 'Inspirasi Ekonomi',
                'group'  => 'Governance — Pemerintah Pusat & Daerah',
                'images' => [
                    'assets/img/ie/ie1.webp',
                    'assets/img/ie/ie2.webp',
                    'assets/img/ie/ie3.webp',
                    'assets/img/ie/ie4.webp',
                    'assets/img/ie/ie5.webp',
                    'assets/img/ie/ie6.webp',
                    'assets/img/ie/ie7.webp',
                ],
            ],
            [
                'slug'   => 'inspirasi-inovasi-teknologi-transformasi-digital',
                'label'  => 'Inspirasi Inovasi Teknologi & Transformasi Digital',
                'group'  => 'Governance — Korporasi',
                'images' => [
                    'assets/img/iit-td/iit-td1.webp',
                    'assets/img/iit-td/iit-td2.webp',
                    'assets/img/iit-td/iit-td3.webp',
                ],
            ],
            [
                'slug'   => 'inspirasi-wirausaha-dukungan-ekonomi-kreatif',
                'label'  => 'Inspirasi Wirausaha & Dukungan Ekonomi Kreatif',
                'group'  => 'Governance — Korporasi',
                'images' => [
                    'assets/img/iwdek/iwdek1.webp',
                    'assets/img/iwdek/iwdek2.webp',
                ],
            ],
            [
                'slug'   => 'pemimpin-publik-inspiratif',
                'label'  => 'Pemimpin Publik Inspiratif',
                'group'  => 'Private Sector',
                'images' => [
                    'assets/img/ppi/ppi1.webp',
                    'assets/img/ppi/ppi2.webp',
                    'assets/img/ppi/ppi3.webp',
                ],
            ],
        ];

        foreach ($categories as &$cat) {
            $resolved = [];
            foreach ($cat['images'] as $img) {
                $resolved[] = str_starts_with($img, 'http') ? $img : base_url($img);
            }
            $cat['images'] = $resolved;
        }

        return $categories;
    }

    /**
     * Flatten all winner photos across all categories.
     */
    public static function getAllWinners(bool $randomize = false): array
    {
        $items = [];
        foreach (self::getCategories() as $cat) {
            foreach ($cat['images'] as $imgUrl) {
                $items[] = [
                    'category_slug'  => $cat['slug'],
                    'category_label' => $cat['label'],
                    'image_url'      => $imgUrl,
                ];
            }
        }

        if ($randomize && count($items) > 1) {
            shuffle($items);
        }

        return $items;
    }

    /**
     * Return randomized winner photos for the homepage coverflow section.
     */
    public static function getCarouselWinners(int $limit = 12): array
    {
        $items = self::getAllWinners(true);
        return $limit > 0 ? array_slice($items, 0, $limit) : $items;
    }
}
