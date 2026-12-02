import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CATEGORIES,
  MENU_ITEMS,
  STORES,
  type Category,
  type MenuItem,
} from '../data/menu';
import { computeItemUnitPrice, formatMoney } from '../state/pricing';
import { useAppState } from '../state/store';
import { BagIcon, PinIcon, PlusIcon } from '../components/Icons';

interface HomeScreenProps {
  onOpenStorePicker: () => void;
  onOpenBag: () => void;
  onOpenPassport: () => void;
  onSelectDrink: (drinkId: string) => void;
  onQuickAdd: (drink: MenuItem) => void;
}

export function HomeScreen({
  onOpenStorePicker,
  onOpenBag,
  onOpenPassport,
  onSelectDrink,
  onQuickAdd,
}: HomeScreenProps) {
  const { state, totals } = useAppState();
  const [selectedCategory, setSelectedCategory] = useState<Category>('Seasonal');

  const store = STORES.find((s) => s.id === state.storeId) ?? STORES[0];
  const featuredDrink = MENU_ITEMS.find((item) => item.featured) ?? MENU_ITEMS[0];
  const visibleDrinks = MENU_ITEMS.filter(
    (item) =>
      item.categories.includes(selectedCategory) &&
      !(selectedCategory === 'Seasonal' && item.featured)
  );

  const stampsLeft = 10 - state.passport.stamps;
  const progressPct = Math.round((state.passport.stamps / 10) * 100);
  const stampLabel = String(state.passport.stamps).padStart(2, '0');

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-canvas px-5 pb-6 pt-4">
      <div className="flex flex-col gap-4">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onOpenStorePicker}
            aria-label={`Change pickup store, currently ${store.name}`}
            className="flex min-h-[44px] items-center gap-2 rounded-full border border-subtle bg-surface px-3 text-left transition-colors hover:border-strong"
          >
            <PinIcon className="h-3.5 w-3 shrink-0 text-crema" />
            <span className="truncate text-[13px] font-semibold text-primary">
              {store.name}
            </span>
            <span className="shrink-0 rounded-full bg-matcha-soft px-2 py-0.5 text-[11px] font-semibold text-matcha">
              {store.waitMinutes} min
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={onOpenBag}
            aria-label={`Open bag, ${totals.itemCount} items`}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-subtle bg-surface text-primary transition-colors hover:border-strong"
          >
            <BagIcon className="h-4 w-4" />
            {totals.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-crema px-1 text-[11px] font-bold text-on-dark">
                {totals.itemCount}
              </span>
            )}
          </motion.button>
        </header>

        {/* Passport Banner */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={onOpenPassport}
          className="flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[14px] border border-brass/40 bg-espresso px-4 py-3 text-left"
        >
          <div className="flex flex-col gap-1">
            <span className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-brass">
              CAFE PASSPORT · {stampLabel} / 10
            </span>
            <span className="text-[13px] font-medium text-on-dark">
              {state.passport.freePourOvers > 0
                ? `${state.passport.freePourOvers} free pour-over ready to claim`
                : `${stampsLeft} more ${stampsLeft === 1 ? 'drink' : 'drinks'} for a free pour-over`}
            </span>
          </div>
          <span className="font-mono-code flex h-8 shrink-0 items-center justify-center rounded-full border border-brass/50 bg-espresso-elevated px-3 text-[12px] font-bold text-brass">
            {state.passport.freePourOvers > 0 ? 'Claim' : `${progressPct}%`}
          </span>
        </motion.button>

        {/* Category Filter Row */}
        <div
          role="group"
          aria-label="Drink categories"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5"
        >
          {CATEGORIES.map((category) => {
            const isActive = category === selectedCategory;
            return (
              <motion.button
                key={category}
                type="button"
                whileTap={{ scale: 0.96 }}
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] shrink-0 rounded-full px-3 text-[13px] transition-colors ${
                  isActive
                    ? 'bg-espresso font-semibold text-on-dark'
                    : 'border border-subtle bg-surface-muted font-medium text-primary hover:border-strong'
                }`}
              >
                {category}
              </motion.button>
            );
          })}
        </div>

        {/* Featured Spotlight (shown on Seasonal tab matching FigCraft 1:1) */}
        {selectedCategory === 'Seasonal' && (
          <motion.div
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelectDrink(featuredDrink.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectDrink(featuredDrink.id);
              }
            }}
            className="flex cursor-pointer items-center gap-3 rounded-[20px] border border-subtle bg-surface p-3 text-left transition-colors hover:border-strong"
          >
            <motion.img
              layoutId="hero-cortado-photo"
              src={featuredDrink.image}
              alt={featuredDrink.name}
              className="h-[124px] w-[118px] shrink-0 rounded-[14px] object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="w-fit rounded-full bg-crema-soft px-2 py-0.5 text-[11px] font-semibold text-crema">
                {featuredDrink.badge}
              </span>
              <h2 className="text-[14px] font-semibold leading-5 text-primary">
                {featuredDrink.name}
              </h2>
              <p className="text-[12px] leading-4 text-muted">
                {featuredDrink.shortNotes}
              </p>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[16px] font-bold text-primary">
                  {formatMoney(featuredDrink.basePrice)}
                </span>
                <span className="text-[13px] font-semibold text-crema">
                  Customize
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold leading-6 tracking-[-0.01em] text-primary">
            {selectedCategory === 'Seasonal' ? "Today's Bar" : selectedCategory}
          </h2>
          <span className="text-[12px] font-medium text-muted">
            {selectedCategory === 'Seasonal'
              ? 'Seasonal Menu'
              : `${visibleDrinks.length} crafted`}
          </span>
        </div>

        {/* 2-Column Drink Grid */}
        <div className="grid grid-cols-2 gap-3">
          {visibleDrinks.map((drink) => {
            const defaultPrice = computeItemUnitPrice(
              drink,
              drink.defaultSize,
              drink.defaultMilk
            );
            return (
              <article
                key={drink.id}
                className="flex flex-col gap-2 rounded-[20px] border border-subtle bg-surface p-2 transition-colors hover:border-strong"
              >
                <button
                  type="button"
                  onClick={() => onSelectDrink(drink.id)}
                  className="flex flex-col gap-2 text-left"
                >
                  <img
                    src={drink.image}
                    alt={drink.name}
                    className="h-[104px] w-full rounded-[14px] object-cover"
                  />
                  <span className="w-fit rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-secondary">
                    {drink.badge}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-[14px] font-semibold leading-[18px] text-primary">
                      {drink.name}
                    </h3>
                    <p className="truncate text-[12px] leading-4 text-muted">
                      {drink.shortNotes}
                    </p>
                  </div>
                </button>

                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="text-[14px] font-bold text-primary">
                    {formatMoney(defaultPrice)}
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onQuickAdd(drink)}
                    aria-label={`Quick add ${drink.name}`}
                    className="-m-1.5 flex h-11 w-11 items-center justify-center"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-on-dark">
                      <PlusIcon className="h-3 w-3" />
                    </span>
                  </motion.button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
