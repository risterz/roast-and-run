import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ICE_OPTIONS,
  MENU_ITEMS,
  type IceOption,
  type MilkOption,
  type SizeOption,
} from '../data/menu';
import { computeItemUnitPrice, formatMoney } from '../state/pricing';
import { useAppState } from '../state/store';
import {
  BackChevronIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
} from '../components/Icons';

interface CustomizerScreenProps {
  drinkId: string;
  onBack: () => void;
  onAddedToBag: () => void;
}

function TastingMeter({ label, score }: { label: string; score: number }) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <span className="text-[11px] font-medium text-secondary">{label}</span>
      <div className="flex gap-1" aria-label={`${label} ${score} out of 5`}>
        {[1, 2, 3, 4, 5].map((pip) => (
          <span
            key={pip}
            className={`h-1 flex-1 rounded-full ${
              pip <= score ? 'bg-crema' : 'bg-surface-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function CustomizerScreen({
  drinkId,
  onBack,
  onAddedToBag,
}: CustomizerScreenProps) {
  const { state, dispatch } = useAppState();
  const drink = MENU_ITEMS.find((item) => item.id === drinkId) ?? MENU_ITEMS[0];

  const [size, setSize] = useState<SizeOption | undefined>(drink.defaultSize);
  const [milk, setMilk] = useState<MilkOption | undefined>(drink.defaultMilk);
  const [ice, setIce] = useState<IceOption | undefined>(
    drink.supportsIce ? drink.defaultIce ?? 'Regular' : undefined
  );
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSize(drink.defaultSize);
    setMilk(drink.defaultMilk);
    setIce(drink.supportsIce ? drink.defaultIce ?? 'Regular' : undefined);
    setQty(1);
  }, [drink]);

  const isFavorite = state.favorites.includes(drink.id);
  const unitPrice = computeItemUnitPrice(drink, size, milk);
  const lineTotal = unitPrice * qty;

  const handleAdd = () => {
    const parts: string[] = [];
    if (size) parts.push(size);
    if (milk) parts.push(milk);
    if (drink.supportsIce && ice) {
      parts.push(ice === 'No Ice' ? 'No Ice' : `${ice} Ice`);
    }

    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        itemId: drink.id,
        name: drink.name,
        subtitle: parts.join(' · ') || drink.shortNotes,
        image: drink.image,
        unitPrice,
        qty,
        kind: 'drink',
        size,
        milk,
        ice,
        origin: drink.origin,
        tastingNotes: drink.tastingNotes,
      },
    });
    onAddedToBag();
  };

  return (
    <div className="flex h-full flex-col bg-canvas">
      <div className="no-scrollbar flex-1 overflow-y-auto pb-6">
        {/* Top Hero Image */}
        <div className="relative h-[236px] w-full overflow-hidden rounded-b-[28px] bg-surface-muted">
          <motion.img
            layoutId={
              drink.id === 'iced-brown-sugar-cortado'
                ? 'hero-cortado-photo'
                : undefined
            }
            src={drink.image}
            alt={drink.name}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-24"
            style={{
              background:
                'linear-gradient(180deg, rgba(30,22,18,0.55) 0%, rgba(30,22,18,0) 100%)',
            }}
          />

          <div className="absolute inset-x-5 top-4 flex items-center justify-between">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onBack}
              aria-label="Go back"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-subtle bg-surface text-primary shadow-sm active:bg-surface-muted"
            >
              <BackChevronIcon className="h-4 w-2.5" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.86 }}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${drink.name} from favorites`
                  : `Save ${drink.name} to favorites`
              }
              onClick={() =>
                dispatch({ type: 'TOGGLE_FAVORITE', payload: drink.id })
              }
              className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-colors ${
                isFavorite
                  ? 'border-crema bg-crema-soft text-crema'
                  : 'border-subtle bg-surface text-primary'
              }`}
            >
              <motion.span
                key={isFavorite ? 'fav' : 'unfav'}
                initial={{ scale: 0.78 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                className="flex items-center justify-center"
              >
                <HeartIcon filled={isFavorite} className="h-4 w-[18px]" />
              </motion.span>
            </motion.button>
          </div>
        </div>

        {/* Details & Modifiers */}
        <div className="flex flex-col gap-3.5 px-5 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-display text-[24px] font-semibold leading-[30px] text-primary">
              {drink.name}
            </h1>
            <span className="shrink-0 text-[18px] font-bold text-crema">
              {formatMoney(drink.basePrice)}
            </span>
          </div>

          <p className="text-[13px] leading-[19px] text-secondary">
            {drink.description}
          </p>

          {/* Bean Tasting Profile Card */}
          <section
            aria-label="Bean tasting profile"
            className="flex flex-col gap-3 rounded-[14px] border border-subtle bg-surface p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                {drink.origin}
              </span>
              <span className="rounded-full bg-crema-soft px-2.5 py-0.5 text-[11px] font-semibold text-crema">
                {drink.roast}
              </span>
            </div>
            <div className="flex gap-3">
              <TastingMeter label="Sweetness" score={drink.profile.sweetness} />
              <TastingMeter label="Body" score={drink.profile.body} />
              <TastingMeter label="Acidity" score={drink.profile.acidity} />
            </div>
          </section>

          {/* Size Selector */}
          {drink.sizes.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-muted">Size</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Size">
                {drink.sizes.map((option) => {
                  const selected = size === option.label;
                  const suffix =
                    option.priceDelta > 0
                      ? ` +${formatMoney(option.priceDelta)}`
                      : option.priceDelta < 0
                        ? ` -${formatMoney(Math.abs(option.priceDelta))}`
                        : '';
                  return (
                    <motion.button
                      key={option.label}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={selected}
                      onClick={() => setSize(option.label)}
                      className={`min-h-[44px] rounded-full px-4 text-[13px] transition-colors ${
                        selected
                          ? 'bg-espresso font-semibold text-on-dark'
                          : 'border border-subtle bg-surface-muted font-medium text-primary hover:border-strong'
                      }`}
                    >
                      {option.label}
                      {option.priceDelta !== 0 ? suffix : ''}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Milk Selector */}
          {drink.milks.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-muted">Milk</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Milk">
                {drink.milks.map((option) => {
                  const selected = milk === option.label;
                  const deltaText =
                    option.priceDelta > 0
                      ? ` +${formatMoney(option.priceDelta)}`
                      : '';
                  return (
                    <motion.button
                      key={option.label}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={selected}
                      onClick={() => setMilk(option.label)}
                      className={`min-h-[44px] rounded-full px-4 text-[13px] transition-colors ${
                        selected
                          ? 'bg-espresso font-semibold text-on-dark'
                          : 'border border-subtle bg-surface-muted font-medium text-primary hover:border-strong'
                      }`}
                    >
                      {option.label}
                      {deltaText}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ice Level Selector */}
          {drink.supportsIce && (
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold text-muted">
                Ice Level
              </span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Ice Level"
              >
                {ICE_OPTIONS.map((option) => {
                  const selected = ice === option;
                  return (
                    <motion.button
                      key={option}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={selected}
                      onClick={() => setIce(option)}
                      className={`min-h-[44px] rounded-full px-4 text-[13px] transition-colors ${
                        selected
                          ? 'bg-espresso font-semibold text-on-dark'
                          : 'border border-subtle bg-surface-muted font-medium text-primary hover:border-strong'
                      }`}
                    >
                      {option}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Add to Bag Bar */}
      <div className="safe-bottom shrink-0 border-t border-subtle bg-surface px-5 pt-3 shadow-[0_-4px_12px_rgba(30,22,18,0.06)]">
        <div className="flex items-center gap-3">
          <div className="flex h-[52px] w-[112px] shrink-0 items-center justify-between rounded-full border border-subtle bg-surface-muted px-2">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              className="flex h-10 w-9 items-center justify-center rounded-full text-secondary disabled:opacity-40"
            >
              <MinusIcon className="h-3 w-3" />
            </button>
            <span
              aria-live="polite"
              className="text-[15px] font-bold text-primary"
            >
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              className="flex h-10 w-9 items-center justify-center rounded-full text-secondary"
            >
              <PlusIcon className="h-3 w-3" />
            </button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleAdd}
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-espresso px-5 text-[14px] font-semibold text-on-dark transition-colors hover:bg-espresso-elevated active:bg-[#120D0A]"
          >
            Add to Bag · {formatMoney(lineTotal)}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
