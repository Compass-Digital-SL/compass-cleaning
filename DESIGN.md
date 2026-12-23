# Design notes: Sillwell

## Idea

A window sill is the first place that shows whether a room is clean. Sunlight falls across it and hides nothing. The brand takes its name from the sill and its one graphic device from the light: a slanted, two-pane patch of sun, as a window throws it on a wall.

That shape is the logo's lower half, the list marker, the step number, the pattern on the booking tiles and the wash behind the details section. No bubbles, no sparkles, no spray bottles.

## Colour

| Token | Value | Used for |
| --- | --- | --- |
| `--paper` | `#fbfbf7` | Page ground, warm white |
| `--mint` | `#cdebdd` | Residential, booking, footer |
| `--mint-pale` | `#e5f4ec` | Details section, FAQ, form tiles |
| `--aqua` | `#dceef0` | Commercial, before and after |
| `--stone` | `#ebebe5` | Commercial form, quiet panels |
| `--leaf` | `#0f4a36` | Buttons, crew uniform, focus ring |
| `--ink` | `#12332a` | Text |
| `--sun` | `#f6dc4a` | The patch of light, and little else |

## Type

One family, Google Sans Flex, self-hosted as a variable font. Its roundness axis does the work of a second typeface: headings and buttons are fully rounded (`ROND` 100), body text is only slightly so (`ROND` 40).

## Layout

- Photographs run to the page edge and paper-coloured panels cut into them with one large rounded corner. Corners are rounded selectively, not everywhere.
- Residential and commercial each keep a colour through the page, so visitors can tell where they are.
- Services sit in an uneven grid. The two most requested get the most room.
- Breakpoints: 1320, 1099, 899, 759, 599 and 479 px.

## Signature interactions

- **Hero sentence:** "I'd like regular cleaning for my house." Two selects that pre-fill the booking form.
- **Process panes:** one photograph split into five window panes, wiped clear in step order.
- **Before and after:** drag anywhere on the photo, or use the arrow keys.
- **Booking summary:** the request writes itself in plain English as the visitor fills in the form.

Motion is limited to these and a short photo reveal. All of it is removed under `prefers-reduced-motion`.

## Honesty rules

This is a fictional company, so the page never claims otherwise. No statistics, certifications, insurance or vetting claims. Reviews and before images are labelled where they appear. Forms never say a booking is confirmed.
