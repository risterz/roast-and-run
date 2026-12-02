# Roast & Run Architecture

Technical reference for state management, pricing and stamp rollover rules, motion choreography, PWA caching, and accessibility guarantees in Roast & Run.

## 1. State Architecture (`src/state/store.tsx`)

Application state lives in a single typed reducer (`appReducer`) exposed via `AppProvider` and persisted to `window.localStorage` under `roast-and-run:v1`.

### Core State Shape (`AppState`)

- `storeId`: Active pickup roastery (`cedar-st` or `mercer-bar`).
- `pickupSlot`: Selected pickup window (`ASAP · 4 min`, `9:30 AM`, `9:45 AM`).
- `paymentMethodId`: Active payment option (`apple-pay` or `visa-1904`).
- `baristaNote`: Persisted free-text note attached to the current bag.
- `favorites`: Saved drink IDs toggled from the Customizer hero heart.
- `cart`: Normalized line items keyed by `itemId|size|milk|ice|paid|free`, so identical configurations merge quantities while distinct customizations remain separate rows.
- `activeOrder`: Live order object (`stage` `1..4`, auto-advance flag, barista telemetry, pickup code) or `null` when idle.
- `lastCompletedOrder`: Most recent completed pickup summary shown in the Order empty state.
- `passport`: `{ stamps: 0..9, freePourOvers >= 0, edition >= 1 }`.
- `journal`: Tasting journal entries prepended when drink orders are picked up.
- `nextOrderNumber`: Monotonic counter starting at `409` (seeded active order is `#RR-408`).

### Resilient Persistence Validation

`loadPersistedState()` parses `localStorage` defensively and validates every collection and numeric bound before hydration:

- `passport.stamps` must be an integer in `0..9`; `freePourOvers >= 0`; `edition >= 1`.
- Every `cart` item must have valid strings, non-negative finite `unitPrice`, integer `qty >= 1`, and valid `kind`.
- `activeOrder` and `lastCompletedOrder` must match their full runtime shapes (preventing crashes from partial or outdated schemas).
- Unknown `storeId`, `pickupSlot`, or `paymentMethodId` values fall back to safe defaults; corrupt JSON or invalid required sections fall back cleanly to `INITIAL_APP_STATE`.

---

## 2. Domain Rules & Pricing (`src/state/pricing.ts`)

### Drink Modifier Rules

- **Hot drinks** (`supportsIce: false`, e.g. `Honey Oat Flat White`, `Uji Matcha Cloud`) omit the Ice Level control group.
- **Non-dairy drinks** (`milks: []`, e.g. `Yuzu Espresso Tonic`, `Single-Origin Espresso`) omit the Milk control group.
- **Included milk:** `Honey Oat Flat White` includes Oat milk at `$0.00` delta, while `Iced Brown Sugar Cortado` applies `+$0.60` for Oat or Almond.

### Totals & Tax Calculation

- `computeItemUnitPrice(item, size, milk)` rounds to cents (`Math.round(raw * 100) / 100`).
- `computeCartTotals(cart)` computes:
  - `subtotal`: Sum of `unitPrice * qty` (free reward items contribute `$0.00`).
  - `tax`: `subtotal * 0.085`, rounded to cents.
  - `total`: `subtotal + tax`, rounded to cents.
  - `drinkStampsEarned`: Sum of `qty` across paid drinks only (`kind === 'drink' && !isFreeReward`). Pastries and free pour-over rewards earn `0` stamps.

### Stamp Rollover & Reward Refunds

- `creditStamps(passport, drinkCount)`:
  - `total = passport.stamps + drinkCount`
  - `earnedRewards = Math.floor(total / 10)`
  - `stamps = total % 10`
  - `freePourOvers = passport.freePourOvers + earnedRewards`
  - `edition = passport.edition + earnedRewards`
- **Redemption & Refund:** `REDEEM_FREE_POUROVER` decrements `freePourOvers` by `1` and inserts/increments a `$0.00` `Ethiopia Guji V60 Pour-Over` (`isFreeReward: true`). Incrementing a free reward row directly from the Cart stepper is blocked; decrementing any quantity (`delta < 0`, whether partial `2 -> 1` or full removal `1 -> 0`) refunds `Math.min(target.qty, -delta)` back to `passport.freePourOvers`.
- **Pickup Idempotency:** `CONFIRM_PICKUP` only executes when `activeOrder.stage === 4`, immediately sets `activeOrder: null`, credits stamps once, and logs a new Tasting Journal entry when `drinkStampsEarned > 0`.

---

## 3. Motion & Rendering Architecture (`src/App.tsx`)

- **Screen Transitions:** Wrapped in `<AnimatePresence mode="popLayout" custom={direction} initial={false}>` with absolute inset screen layers and `pointerEvents: 'none'` on exiting layers. Entering screens mount immediately with zero blank-canvas gap during rapid tab switches.
- **Spring Physics:** Navigation pushes use `{ type: 'spring', stiffness: 320, damping: 28 }`; Bottom Tab Bar active pill uses shared `layoutId="tab-active-pill"`; Customizer Favorite Heart uses a keyed 2-keyframe spring (`0.78 -> 1`) to comply with `motion` v12's two-keyframe spring invariant.
- **Reduced Motion:** Root `<MotionConfig reducedMotion="user">` respects OS reduced-motion preferences globally.

---

## 4. PWA & Caching Strategy (`vite.config.ts`)

Configured via `vite-plugin-pwa` (`registerType: 'autoUpdate'`):

- **Precached Assets:** Workbox `globPatterns: ['**/*.{js,css,html,svg,webp,png}']` precaches all app bundles, `index.html`, `icons/icon.svg`, and all 5 WebP drink/pastry photos (`12` unique entries, `~860 KiB`).
- **Runtime Caching:** Google Fonts stylesheets and font binaries (`fonts.googleapis.com` / `fonts.gstatic.com`) use `StaleWhileRevalidate` with a 1-year expiration (`maxEntries: 20`).

---

## 5. Accessibility Guarantees

- **Contrast:** All 20 semantic text/surface token pairs meet `WCAG AA` (`>= 4.83:1`).
- **Dialog Focus Management:** `StorePickerSheet` sets `role="dialog"` and `aria-modal="true"`, moves initial focus inside the sheet on open, wraps `Tab` and `Shift+Tab` inside the sheet controls, dismisses on `Escape` or backdrop click, and restores focus to the triggering store button on close.
- **Keyboard Focus Visibility:** Global `:focus-visible` ring uses `2px solid #A84D1E` (`2px` offset) across buttons, links, and inputs.
- **Screen-Reader Feedback:** Toast notifications render inside `role="status" aria-live="polite"`, icon-only buttons carry descriptive `aria-label` text, and toggle controls expose `aria-pressed` or `aria-current="page"`.
