<div align="center">

# Roast & Run

**Small-batch specialty coffee order-ahead and cafe stamp passport.**

Built with React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Capacitor Android, offline-ready PWA caching, and a complete 6-screen FigCraft design system.

[![Android APK](https://img.shields.io/badge/Android_APK-v1.0.0_Download-A84D1E?style=flat-square&logo=android&logoColor=FAF6F0)](https://github.com/risterz/roast-and-run/releases/latest)
[![React](https://img.shields.io/badge/React-19-1E1612?style=flat-square&logo=react&logoColor=FAF6F0)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-336143?style=flat-square&logo=typescript&logoColor=FAF6F0)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-A84D1E?style=flat-square&logo=vite&logoColor=FAF6F0)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-5C4E45?style=flat-square&logo=tailwindcss&logoColor=FAF6F0)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-C58B2B?style=flat-square&logo=pwa&logoColor=1E1612)](./vite.config.ts)
[![Tests](https://img.shields.io/badge/Vitest-22%2F22_Passing-336143?style=flat-square&logo=vitest&logoColor=FAF6F0)](./src/App.test.tsx)
[![FigCraft](https://img.shields.io/badge/Design-FigCraft_6_Screens-1E1612?style=flat-square)](./design/roast-and-run.figcraft)

<br />

<img src="./docs/screenshots/01-discovery-customize.png" alt="Roast & Run Core Flow: Welcome, Home Menu, and Drink Customizer" width="100%" />

</div>

---

## Why Roast & Run?

Most mobile coffee ordering apps bury daily drinks under noisy promos and bloated menus. **Roast & Run** approaches counter pickup like an editorial roastery menu: warm parchment surfaces, high-contrast espresso ink, single-origin tasting bars, drink-aware modifier rules, and a physical-feeling brass stamp passport that unlocks free pour-overs every 10 drinks.

Every screen, color token, and spring transition was designed in FigCraft ([`design/roast-and-run.figcraft`](./design/roast-and-run.figcraft)) and implemented 1:1 as an installable Progressive Web App that runs edge-to-edge on phones and centers cleanly inside a framed `393px` studio viewport on desktop.

---

## Screen Walkthrough

### 1. Discovery to Customization (`01` - `03`)

- **01 / Welcome:** Full-bleed espresso crema hero photography, Cedar St. Roastery eyebrow in monospace brass, editorial serif headline, and direct entry to Today's Bar or Cafe Passport.
- **02 / Home & Menu:** Roastery location selector pill (`Cedar St. Roastery · 4 min` / `Mercer Roastery Bar · 6 min`) backed by a keyboard-trapped slide-up sheet, live Cafe Passport progress banner, category filter pills (`Seasonal`, `Espresso`, `Cold Brew`, `Matcha`), House Favorite spotlight card, and 2-column Today's Bar grid with quick-add `+` controls and live bag badge.
- **03 / Drink Customizer:** Hero drink photo, bean origin and Sweetness/Body/Acidity tasting bars, interactive Favorite Heart toggle with spring pop, drink-aware modifier groups (hot drinks omit Ice Level; non-dairy tonics omit Milk), live unit + quantity price calculation, and sticky Add to Bag bar.

---

### 2. Checkout, Live Brew & Cafe Passport (`04` - `06`)

<img src="./docs/screenshots/02-order-passport.png" alt="Roast & Run Order Flow: Cart & Checkout, Live Order Tracker, and Cafe Passport" width="100%" />

- **04 / Cart & Checkout:** Pickup time chips (`ASAP · 4 min`, `9:30 AM`, `9:45 AM`), line-item quantity steppers, conditional **Pair with a Pastry** upsell card (appears when no pastry is in the bag), editable Barista Note, itemized 8.5% tax and stamp-earn preview, inline payment method switcher (`Apple Pay · 4821` / `Visa · 1904`), honest empty-bag recovery state, and submit-locked checkout transition.
- **05 / Live Order Tracker:** Dark espresso curved header with live order code (`#RR-408` seeded, `#RR-409+` for placed orders), 4-step extraction tracker (`Order Received` -> `Grinding` -> `Pulling Double Ristretto` -> `Ready at Express Bar`) with 3.5s auto-progression and tap-to-advance controls, barista telemetry badge (`93°C · 28s · 18g`), Express Pickup QR pass, and an idempotent Stage 4 **Confirm Counter Pickup** CTA.
- **06 / Cafe Passport:** Roaster's Tier dark espresso stamp card with 10 brass stamp slots, automatic modulo-10 edition rollover (`07 / 10` + 4 drinks -> `01 / 10`, `EDITION 05`, +1 Free Single-Origin Pour-Over), one-tap `$0.00` reward redemption straight to Cart (with automatic reward refund on decrement/removal), member perk cards, Tasting Journal log, and **Reset Demo State**.

---

## Design System

All 17 color tokens and 12 spacing/radius tokens are exported verbatim from FigCraft into [`src/styles/tokens.css`](./src/styles/tokens.css) using Tailwind CSS v4 `@theme static`. Every text/surface pairing passes `WCAG AA` (`>= 4.83:1` contrast).

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Canvas** | `#F7F3EC` | Primary warm parchment screen canvas |
| **Surface** | `#FFFDF9` | Elevated cards, inputs, bottom tab bar |
| **Surface Muted** | `#EFE7DA` | Unselected pills, steppers, telemetry chips |
| **Espresso** | `#1E1612` | Dark hero headers, Passport card, active pills |
| **Espresso Elevated** | `#2D221C` | Inset containers on dark espresso surfaces |
| **Ink Primary** | `#1C1512` | Headings, prices, primary copy |
| **Ink Secondary** | `#5C4E45` | Body descriptions and supporting labels |
| **Ink Muted** | `#6E5F55` | Captions, metadata, inactive navigation |
| **Crema** | `#A84D1E` | Primary CTAs, active tab accent, focus ring |
| **Matcha** | `#336143` | Completed brew stages, ETA badges, reward pills |
| **Brass** | `#C58B2B` | Passport stamps, order code eyebrows, tier accents |

- **Typography:** `Playfair Display` (editorial headings), `Inter` (UI and body), `IBM Plex Mono` (order codes, stamp counters, extraction telemetry).
- **Motion & Accessibility:** Spring-driven `motion/react` screen choreography (`AnimatePresence mode="popLayout"`), gliding `layoutId` tab pill, `<MotionConfig reducedMotion="user">` support, `Tab`/`Shift+Tab`/`Escape` focus trapping with trigger focus restoration in `StorePickerSheet`, and `aria-live="polite"` status toasts.

---

## Project Structure

```text
roast-and-run/
├── public/
│   ├── icons/icon.svg               # Vector PWA app icon
│   ├── images/                      # 5 optimized WebP editorial coffee photos
│   └── _redirects                   # Cloudflare Pages SPA fallback
├── src/
│   ├── components/
│   │   ├── BottomTabBar.tsx         # 3-tab nav with gliding crema-soft active pill
│   │   ├── Icons.tsx                # Custom inline SVG icon set + pickup QR mark
│   │   └── StorePickerSheet.tsx     # Focus-trapped slide-up roastery selector
│   ├── data/
│   │   └── menu.ts                  # Menu catalog, stores, payment methods, seed state
│   ├── screens/
│   │   ├── WelcomeScreen.tsx        # 01 Welcome
│   │   ├── HomeScreen.tsx           # 02 Home & Menu
│   │   ├── CustomizerScreen.tsx     # 03 Drink Customizer
│   │   ├── CartScreen.tsx           # 04 Cart & Checkout
│   │   ├── TrackerScreen.tsx        # 05 Live Order Tracker
│   │   └── PassportScreen.tsx       # 06 Cafe Passport
│   ├── state/
│   │   ├── pricing.ts               # Modifier pricing, 8.5% tax, modulo-10 stamp math
│   │   ├── pricing.test.ts          # 11 unit tests for pricing and rollover logic
│   │   ├── store.tsx                # Reducer, React Context, strict localStorage hydration
│   │   └── store.test.ts            # 7 unit tests for cart, orders, refunds, persistence
│   ├── styles/tokens.css            # FigCraft @theme tokens + utility classes
│   ├── test/setup.ts                # Vitest + Testing Library jsdom setup
│   ├── App.tsx                      # Mobile shell, navigation stack, toast, sheet host
│   ├── App.test.tsx                 # 4 end-to-end UI flow & accessibility tests
│   └── main.tsx                     # React 19 entrypoint
├── android/                         # Capacitor Android wrapper, icons, splash & Gradle project
├── assets/                          # High-res adaptive icon & splash source artwork
├── design/
│   ├── roast-and-run.figcraft       # Native 6-screen FigCraft source + design system
│   └── roast-and-run-screens.pdf    # 6-page vector design export
├── docs/
│   ├── architecture.md              # State machine, domain rules, PWA & a11y notes
│   └── screenshots/                 # Verified live browser showcase renders
├── capacitor.config.ts              # Capacitor Android app ID & splash/status-bar config
├── index.html                       # Google Fonts + PWA metadata
├── vercel.json                      # Vercel SPA rewrite config
└── vite.config.ts                   # Vite 6 + Tailwind v4 + Workbox PWA + Vitest
```

---

## Quick Start

### Install on Android (Ready-Made APK)

Download the signed standalone Android APK (`RoastAndRun-v1.0.0.apk`, Android 8.0+ / API 26+, offline assets bundled) from [**Releases**](https://github.com/risterz/roast-and-run/releases/latest), transfer it to your Android device, and tap to install.

### Run From Source

#### Prerequisites

- Node.js `20+`
- npm `10+`
- JDK 21 & Android SDK (optional, only for rebuilding the Android APK)

#### Install & Run

```bash
git clone https://github.com/risterz/roast-and-run.git
cd roast-and-run
npm install
npm run dev
```

Open `http://localhost:5173`. On desktop screens, Roast & Run automatically frames inside a `393px` dark studio mobile stage; on phones it renders full-bleed with safe-area insets.

#### Build Android APK

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleRelease
```

Provide signing credentials via `ROAST_KEYSTORE_PROPERTIES` (pointing to a `keystore.properties` file outside the repository) to produce a signed release APK in `android/app/build/outputs/apk/release/`.

#### Verification Commands

```bash
npx tsc --noEmit   # Strict TypeScript check
npm test           # Run all 22 Vitest unit & end-to-end UI tests
npm run build      # Typecheck + production bundle + Workbox PWA service worker
npm run preview    # Serve production dist/ locally
```

---

## Deployment

Roast & Run builds to static assets in `dist/` with SPA routing configs pre-bundled for both major hosts:

- **Vercel:** Import the repository directly. [`vercel.json`](./vercel.json) handles SPA fallback rewrites, with build command `npm run build` and output directory `dist`.
- **Cloudflare Pages:** Connect the repository with build command `npm run build` and output directory `dist`. [`public/_redirects`](./public/_redirects) is copied automatically to `dist/_redirects`.

---

## Further Documentation & Design Source

- **Technical Architecture & Domain Rules:** [`docs/architecture.md`](./docs/architecture.md)
- **Interactive Prototype Source:** Open [`design/roast-and-run.figcraft`](./design/roast-and-run.figcraft) in [FigCraft](https://figcraft.net) to inspect the 2-page design system, tokens, and 6 wired screens.
- **Static Screen Spec:** View [`design/roast-and-run-screens.pdf`](./design/roast-and-run-screens.pdf).

---

## License

MIT License. See [`LICENSE`](./LICENSE) for details.
