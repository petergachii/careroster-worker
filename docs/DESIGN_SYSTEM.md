# Design system

Source: the web app's `src/app/globals.css` (careroster 1.2.8). The web app's
colours are OKLCH; React Native needs hex, so each token keeps its OKLCH value
and a test converts it and checks the hex. The navy and orange from the
original brief are not used.

## Colour (semantic names; components never use raw hex)
| Token | Light | Dark | Use |
|---|---|---|---|
| `primary` / `onPrimary` | `#00696E` / `#F8FDFD` | `#50BFBE` / `#011519` | Main actions, active tab, links |
| `background` | `#FCFCF9` | `#081114` | Screens |
| `surface` | `#FFFFFF` | `#0F1A1E` | Cards, tab bar |
| `surfaceMuted` | `#F3F2ED` | `#172124` | Notices, neutral badges |
| `text` / `textMuted` | `#111C22` / `#58666D` | `#E9F0F0` / `#9EAEB4` | Body and secondary text |
| `secondary` / `onSecondary` | `#E6F1F2` / `#113339` | `#162D30` / `#D0E2E3` | Secondary buttons |
| `accent` / `onAccent` | `#E4F2F1` / `#03343C` | `#113434` / `#CFEBEB` | Highlights |
| `danger` | `#BB0916` | `#F97770` | Errors |
| `success` | `#187C49` | `#62C689` | Confirmations |
| `warning` / `onWarning` | `#D58D25` / `#412805` | `#EEB154` / `#412805` | Warnings (dark text on fill) |
| `border` / `inputBorder` / `focus` | `#E3E1DB` / `#D9D7D0` / `#3B8F93` | `#2B3538` / `#3F4A4D` / `#50BFBE` | Lines and focus |
| `band` / `onBand` | `#04262E` / `#DDEBEC` | `#0F1A1E` / `#E9F0F0` | Home header band (the web sidebar's colour) |
| `status.*` | 9 shift-status fills from the web app, white text | same | Shift status badges |

The web app has no dark theme; the dark values are new, keep the same hues and
are tested for 4.5:1 text contrast (WCAG 2.2 AA) on every pairing used.

## Type
Geist (as on the web app), loaded with `@expo-google-fonts/geist`; the system
font is used if it fails to load. Scale: display 28/34, title 22/28, heading
18/24, body 16/24, small 14/20, label 14/20 medium, caption 12/16. Text scales
with the phone's text-size setting up to 2×.

## Spacing, radius, elevation, icons, touch
- Spacing: 4-point scale (2, 4, 8, 12, 16, 20, 24, 32, 40, 48).
- Radius: 6, 8, 10 (the web app's base), 14, full.
- Elevation: shadows in light mode; a 1 px border in dark mode, where shadows don't read.
- Icons: Lucide (as on the web app), 16/20/24/32, stroke 2.
- Touch targets: at least 48.

## Components
`AppText`, `Button` (primary, secondary, ghost, danger), `Card`, `Screen`
(safe areas, environment banner), `TextField` (label, hint, error announced),
`Notice`, `ListRow`, `Badge`, `EmptyState`, `PlannedSection` (structured
placeholder naming the phase that delivers it), `AuthHeader`, `AppErrorBoundary`.

## Theme choice
Settings → Appearance: System default, Light, Dark. Saved on the phone
(SQLite key-value storage; not sensitive). System default follows the phone
live.
