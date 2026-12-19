# 11. Design conventions

These are the rules the site follows for shape, type, spacing and motion. Follow them when you add or change a component so new pages match the existing ones. Most components use inline `style={{}}` objects, so the values below are written into the files; there is no single place that enforces them.

## Colour

| Use | Value |
|---|---|
| Ink (text, dark panels) | `#040617` (`--mico-ink`) |
| Gold (buttons, accents) | `#F3AF19` (`--mico-gold-bright`) |
| Deep gold (gold text on cream or white) | `#B8860B` |
| Cream page background | `#FFFDF9` (`--mico-cream`) |
| Parchment | `#F6F0E2` (`--mico-parchment`) |
| Hairline border | `#E5E6EB` / `rgba(4,6,23,0.07)` |

Plain gold is too pale for text on cream (about 1.9:1 contrast). Use deep gold for gold-coloured words and keep plain gold for button fills and decoration. Gold is used for the one main action on a screen.

## Corner radius

| Element | Radius |
|---|---|
| Cards, panels, large containers | 24px |
| Form fields, small cards, chips with text | 14px |
| Buttons | 8px |
| Pills, round icon buttons, avatars | `100px`, `50px` or `50%` |

Small values (4, 6, 10, 12px) are used for tags and inner details and are left as they are. The home page hero is not on this scale: its cards are cut to fixed shapes in `src/components/home/Hero.js`.

## Type

- Fonts: Manrope for everything, Sora for a few display headings (loaded in `src/app/layout.js`).
- Page headlines (`h1`) and section headlines (`h2`) use weight 600 or 700. Avoid 800 on headlines.
- `src/app/globals.css` gives `h1`, `h2` and `h3` tighter letter-spacing by default (-0.03em, -0.022em, -0.012em). An inline `letterSpacing` on a heading wins, so only set one when the design needs it.
- Headlines wrap in balanced lines (`text-wrap: balance`) and paragraphs avoid single-word last lines (`text-wrap: pretty`).

## Spacing

Standard content sections use about 104px of vertical padding (`padding: '104px 0'`), or a `clamp()` between 80px and 140px where the section is fluid. Prefer more space and fewer elements per screen over packing a section.

## Motion and states

Set once in `src/app/globals.css`:

- Links and buttons fade and move with the `--dur-base` and `--ease-*` variables.
- Buttons shrink very slightly while pressed.
- Keyboard focus shows a 2px gold ring with an offset (`:focus-visible`). Do not remove it.
- Text selection is soft gold.

Keep motion calm: short fades and small rises. Nothing bouncy.

## Images

- Serve Sanity images through `urlFor(image).width(n).url()`. For a card with a fixed shape, also pass `.height(m).fit('crop')` and ask for about twice the displayed size so the image stays sharp on high-density screens.
- Photo fields that get cropped should have a focus point (`options: { hotspot: true }` in the schema) so editors can choose what stays in view.
- Do not put dark overlays over photos. If text sits on a photo, use a soft gradient only behind the text.
- Next.js picks image widths from its fixed list (256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840). A `sizes` value that matches the real layout avoids sending an image that is larger than needed.
