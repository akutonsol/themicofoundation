# Sanity image asset inventory

Source: owner-exported Sanity Vision query  
Export: `query-result.json`  
Date reviewed: 2026-12-18

## Summary

| Metric | Result |
|---|---:|
| Image assets returned | 254 |
| Total original bytes | 406.10 MB |
| Assets referenced by at least one document | 170 |
| Assets with no references returned by the query | 84 |
| Size of no-reference assets | 172.43 MB |

The no-reference result is a candidate list for review, not authorization to delete. It may include intentionally retained source photography, assets used outside the queried dataset, drafts not included in the query, or assets referenced indirectly in ways not captured by this reverse-reference query.

## MIME types

| MIME type | Count |
|---|---:|
| image/png | 203 |
| image/jpeg | 49 |
| image/avif | 1 |
| image/svg+xml | 1 |

## Referenced documents by type

Counts below are document references, not unique image counts. An image may be referenced by multiple documents.

| Document type | References |
|---|---:|
| magazine | 49 |
| project | 27 |
| teamMember | 23 |
| newsEvent | 10 |
| hero | 9 |
| historicalPerson | 8 |
| trusteeGallery | 7 |
| teamMessage | 6 |
| historyPage | 5 |
| endowment | 5 |
| trustedBy | 5 |
| formerTrustee | 4 |
| projectInitiative | 4 |
| communityImpact | 4 |
| peopleImpact | 4 |
| testimonial | 3 |
| historicalPerspective | 3 |
| workWithUs | 2 |
| donationSettings | 1 |
| trusteeLeader | 1 |
| anniversaryPopup | 1 |
| year1981Page | 1 |
| legacyImpact | 1 |
| endowmentproject | 1 |
| projectOverview | 1 |
| blockCampaignPopup | 1 |
| siteSettings | 1 |

## Highest-priority optimization candidates

These are referenced assets with large original file sizes. They should be optimized as delivery derivatives, retaining the original asset and document reference.

| Filename | Original size | Dimensions | Referenced by |
|---|---:|---:|---|
| breaking-grounds.png | 18.76 MB | 4293×3028 | projectInitiative |
| enos.png | 6.25 MB | 2810×1696 | project |
| 20.png | 6.05 MB | 1414×2000 | magazine |
| fcad0b01a45d22df5c53578165b0877b22c69f3f (1).png | 4.27 MB | 2070×1380 | hero |
| 028199bf35c8eeb856d349ed4e5cdafca7ac3415.png | 3.95 MB | 2086×1366 | hero |
| IMG_5020 (1).jpg | 3.93 MB | 5838×3758 | newsEvent, communityImpact |
| solar4.png | 3.87 MB | 2264×894 | project |
| people.png | 3.81 MB | 1362×1770 | hero |
| New exit gate and Fence .png | 3.79 MB | 2226×950 | project |
| 37.png | 3.69 MB | 1414×2000 | magazine |
| Mico-students-1-2048x1404.png | 3.41 MB | 2048×1404 | legacyImpact |
| kemtech.png | 3.15 MB | 1692×1236 | endowment |
| Solar Project installation .png | 2.99 MB | 2264×894 | project |
| Entering The Mico University College.jpg | 2.79 MB | 3500×2333 | endowment |
| buxton-project-building.png | 2.71 MB | 1024×1536 | endowmentproject |
| cc2bca04a86d5e608bba102fab3078070a50177d.png | 2.71 MB | 2125×1334 | projectInitiative, project |
| 14.png | 2.66 MB | 1414×2000 | magazine |
| buxton.png | 2.63 MB | 1914×1006 | project |

## Largest unreferenced assets returned by the query

These are candidates for a human review in Sanity, not deletion recommendations.

| Filename | Original size | Dimensions |
|---|---:|---:|
| Mico CARE St. Anns Bay.png | 25.99 MB | 5184×3456 |
| Trustee Buxton .png | 11.18 MB | 3024×4032 |
| Mico-Gate-opening.png | 7.72 MB | 2784×1300 |
| Buxton-blding.png | 5.83 MB | 2404×1770 |
| prj-buxton.png | 5.28 MB | 2310×1446 |
| AErrol Miller Hostel for Ladies 2 x 11.833 in) (18.52 x 11.833 in) (3).png | 5.16 MB | 2000×1278 |
| Sculpture.png | 5.13 MB | 2174×1612 |
| solar-project.png | 4.67 MB | 1396×1758 |
| blue-building.png | 4.56 MB | 2728×1334 |
| Screenshot 2026-07-26 at 1.13.26 PM.png | 4.56 MB | 2272×1848 |
| buxton-prj.png | 4.54 MB | 2184×1420 |
| hostel.png | 3.92 MB | 2224×1304 |
| SOLAR-PRJCT.png | 3.50 MB | 1396×1758 |
| team.png | 3.46 MB | 1818×1222 |
| Velma.png | 2.77 MB | 1232×1716 |
| roderick.png | 2.71 MB | 1460×966 |
| Alumni in conversation.jpg | 2.69 MB | 4176×2784 |
| water-supply.png | 2.67 MB | 1240×1234 |
| Give a Brick for Buxton.png | 2.51 MB | 1654×951 |
| chairman-sponsor.png | 2.40 MB | 1024×1536 |

## Interpretation and next steps

1. Do not delete the 84 no-reference assets. Ask the content owner to confirm whether they are retired, historical masters, future campaign material, or duplicates.
2. Optimize large referenced images through Sanity image URL transformations (width, quality, format auto) or responsive image components. This reduces delivered bytes without replacing the source asset.
3. Inspect actual image quality and crop behavior visually before making editorial recommendations. The JSON export provides dimensions and file sizes but not image pixels.
4. Review portrait images separately from project/building photography. Portrait enhancement must retain identity, skin texture and realistic appearance.
5. For large project and campaign photos, create responsive variants suited to their actual placements; do not indiscriminately shrink the source.
6. Check all drafts and all Sanity documents, not just published content, before considering any asset cleanup.
7. Use a reversible, documented process and verify the pages after any changes.

## Key finding

The most immediately valuable performance improvement is not deleting assets from the Media Library. It is ensuring the website requests appropriately sized, modern-format derivatives from Sanity for each display context. The 18.76 MB referenced project image and other multi-megabyte referenced assets are strong candidates for this delivery optimization.
