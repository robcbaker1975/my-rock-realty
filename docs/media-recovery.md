# Website media recovery — December 27, 2026

Audit: the 28 unique original site-media URLs returned HTTP 403 to an ordinary read-only HEAD request; five representative ordinary GETs also returned 403. No access restriction was bypassed. Buying Buddy's separate vendor script is not part of this migration.

Owner supplied the optimized media backup. Four files were validated as images and preserved byte-for-byte in public paths intentionally intended for the brokerage website. The existing Colorado road image was already part of the repository.

- Actual logo: /logo-light.png
- Actual favicon: /media/favicon.png
- Owner-supplied headshot: /media/rob-baker-headshot.jpg
- Owner-supplied Denver aerial: /media/denver-aerial.jpg
- Existing local scenic image: /colorado-mountain-road-hero.webp

17 retired URL mappings were changed in source. Restored branding files are actual owner-provided assets; scenic background and social image substitutions are temporary, not original-image recovery. Decorative hero image alt text is empty rather than falsely naming a specific street, property or neighborhood.

Outstanding: nine property-photo URLs need authorized original photos and current listing verification; never substitute non-property photos. Two workshop worksheet URL links are temporarily unavailable pending restoration or newly authored replacement worksheets. Do not claim the missing files were recovered. The supplied archive also included screenshots and alternate artwork not needed by this patch; none was published.

Deployment: candidate branch only; no live domain, IDX, CRM, paid provider or production changes. Owner review of visual rendering and image-use rights remains required before deployment. Reference mapping:

- `logo-256-q90_82c472ae.webp` → `/logo-light.png`
- `favicon_e95ac291.png` → `/media/favicon.png`
- `rob-headshot_a6a8b976.jpg` → `/media/rob-baker-headshot.jpg`
- `og3-adjusted_cc925a31.png` → `https://myrockhomes.com/media/denver-aerial.jpg`
- `hero-bg-1440-q70_ba90119e.webp` → `/media/denver-aerial.jpg`
- `hero-bg-dyEKuHhWXn8eKxpjETtCvy.webp` → `/colorado-mountain-road-hero.webp`
- `workshop-section-Yp8jnnKmpb9X4Au9XRWi4s.webp` → `/colorado-mountain-road-hero.webp`
- `relocations-bg-KPyJJGfxXDepzsW2dzzYt2.webp` → `https://myrockhomes.com/colorado-mountain-road-hero.webp`
- `denver-rowhouses-hero_2f59d4ac.jpg` → `/colorado-mountain-road-hero.webp`
- `sloan-lake-denver-hero_e1c3d8f5.jpg` → `/media/denver-aerial.jpg`
- `rino-denver-hero_c8e5f1a3.jpg` → `/media/denver-aerial.jpg`
- `lohi-denver-hero_b7d4e9f2.jpg` → `/media/denver-aerial.jpg`
- `cherry-creek-denver-hero_a3f1c2d5.jpg` → `/media/denver-aerial.jpg`
- `platt-park-denver-hero_a4b1c2d3.jpg` → `/media/denver-aerial.jpg`
- `highland-denver-hero_b5c6d7e8.jpg` → `/media/denver-aerial.jpg`
- `wash-park-denver-hero_c8e2a1b4.jpg` → `/media/denver-aerial.jpg`
- `central-park-denver-hero_d9f2a7b4.jpg` → `/media/denver-aerial.jpg`
