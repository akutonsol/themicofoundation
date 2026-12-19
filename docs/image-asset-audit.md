# Mico Foundation image asset audit

Audit date: 2026-12-18  
Repository: `akutonsol/themicofoundation`  
Audited ref: `main`  
Working branch: `chore/image-quality-audit`

## Scope and safety

This is an inventory-only first pass. No source assets have been deleted, overwritten, retouched, or published. Binary asset visual inspection and Sanity dataset inventory are still pending. The working branch is separate from `main`.

## Repository inventory

The recursive Git tree returned 470 entries and was not truncated. It contains 96 image-like assets totaling 42,040,058 bytes (about 40.1 MiB).

| Extension | Count |
|---|---:|
| PNG | 63 |
| SVG | 22 |
| WebP | 5 |
| JPG | 6 |
| **Total** | **96** |

## Exact duplicate blobs

These paths have identical Git blob SHAs and therefore contain byte-for-byte identical files:

| Paths | SHA |
|---|---|
| `public/images/home-static/com-sparkle.png` and `public/images/home-static/sparkle-larg.png` | `4019a9bc9fbb89eb29d171e269c98875a99c61e3` |
| `public/images/home-static/corner-1.png` and `public/images/home-static/sparkle-left.png` | `0cc98d1964462e40fc2401b6b99203bd7c549931` |
| `public/images/home-static/mico-logo.png` and `public/images/home/mico-logo.png` | `c9b83706cba7e74fd8099e125fd279c6739f17b9` |

These are duplicate file contents, not yet confirmed safe to remove. All code and CSS references must be checked before consolidation.

## Large assets to inspect first

Files over 500 KB:

| Path | Bytes |
|---|---:|
| `public/images/home/banner1.png` | 4,267,319 |
| `public/images/home/banner2.png` | 3,946,688 |
| `public/images/home-static/mico-logo.png` | 3,020,393 |
| `public/images/home/mico-logo.png` | 3,020,393 |
| `public/images/home/newsman.png` | 2,705,835 |
| `public/images/home-static/avatar-1.svg` | 2,251,493 |
| `public/images/home-static/avatar-2.svg` | 2,071,173 |
| `public/images/home/woman.png` | 2,001,877 |
| `public/images/home/banner3.png` | 1,908,450 |
| `public/images/home/the_mico_foundation.png` | 1,898,665 |
| `public/images/home/banner4.png` | 1,585,039 |
| `public/images/home-static/mico-frontgate.jpg` | 1,464,418 |
| `public/images/home/project1.png` | 1,349,995 |
| `public/images/home/buxton.png` | 1,127,326 |
| `public/images/home/smart.png` | 1,084,860 |
| `public/images/home-static/avatar-3.svg` | 877,703 |
| `public/images/home/mico-foundation-logo.png` | 845,053 |
| `public/images/campaign/brick.png` | 699,731 |
| `public/images/home/themicofoundation-logo.png` | 656,292 |
| `public/images/home/donate-buxton.png` | 584,378 |

The three large files with an `.svg` extension require MIME/content verification before any conversion. Their extensions alone are not proof that they are SVG vector artwork.

## Sanity image-bearing content identified in code

The CMS stores images in content documents, not a standalone Media Library. Confirmed image-bearing areas include:

- Home hero: `heroImages`, `heroLeftImages`, `heroRightImages`, `heroBottomImages`.
- Home and impact sections: trusted-by logos, legacy impact, community impact, people impact and messages.
- Team and trustees: team member photos, former trustee photos, trustee leadership portraits and trustee galleries.
- Projects: `image`, `homeSliderImage`, `projectsPageImage`, `projectDetailImage`, `titleLogo`, `furtherDetailsImage` and `gallery`.
- News and events: featured images, thumbnails and event galleries.
- Other page schemas include history timeline photos, community page background imagery, Year 1981 imagery, work-with-us hero images, and site/donation branding imagery.

The complete registered schema list and GROQ query map should be used to expand this inventory before changing assets.

## Optimization policy

1. Preserve original source files and Sanity assets.
2. Produce optimized derivatives rather than destructive edits.
3. Prefer WebP/AVIF delivery for photographic raster images where the existing framework and browser support permit it; retain source masters and transparency where required.
4. Keep SVG as SVG only when the file is valid vector markup. Do not rasterize real logos/icons unnecessarily.
5. Resize derivatives to actual display dimensions with suitable high-density headroom; do not upscale low-resolution originals and call that restoration.
6. Keep portrait retouching natural: preserve identity, facial geometry, expression, skin texture and realistic color.
7. Preserve Sanity hotspots, crop behavior, alt text, image relationships and all existing page placements.
8. Check references across code, CSS, CMS queries, dynamic content and routes before proposing removal.
9. Run build and visual regression checks before merging.

## Pending work

- Inspect image bytes, actual dimensions, color modes, transparency and visual quality.
- Search code/CSS for every candidate duplicate and image path.
- Query the connected Sanity dataset for published and draft documents with image references and asset IDs.
- Generate approved optimized derivatives and an image-by-image change manifest.
- Test all affected pages and responsive crops.
- Open a pull request for review; do not merge or publish without owner approval.
