import { motion } from 'motion/react';
import { useAppState } from '../state/store';
import { CoffeeBeanSealIcon } from '../components/Icons';

interface PassportScreenProps {
  onRedeemFreePourOver: () => void;
  onResetDemo: () => void;
}

export function PassportScreen({
  onRedeemFreePourOver,
  onResetDemo,
}: PassportScreenProps) {
  const { state } = useAppState();
  const { stamps, freePourOvers, edition } = state.passport;
  const stampsRemaining = 10 - stamps;
  const stampCountLabel = String(stamps).padStart(2, '0');
  const editionLabel = String(edition).padStart(2, '0');

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-canvas px-5 pb-6 pt-5">
      <div className="flex flex-col gap-4">
        {/* Header */}
        <header className="flex items-center justify-between gap-2">
          <h1 className="font-display text-[24px] font-semibold leading-[30px] text-primary">
            Cafe Passport
          </h1>
          <span className="rounded-full border border-brass bg-espresso px-3 py-1 text-[12px] font-semibold text-brass">
            Roaster&apos;s Tier
          </span>
        </header>

        {/* Physical-Style 10-Stamp Brass Card */}
        <section
          aria-label="Loyalty stamp card"
          className="flex flex-col gap-4 rounded-[20px] border-[1.5px] border-brass bg-espresso p-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] font-bold tracking-[0.08em] text-brass">
              EDITION {editionLabel} · 2026
            </span>
            <span className="font-mono-code text-[11px] font-bold tracking-[0.08em] text-on-dark">
              {stampCountLabel} / 10 STAMPS
            </span>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 10 }, (_, idx) => {
              const slotNum = idx + 1;
              const collected = slotNum <= stamps;
              return (
                <div key={slotNum} className="flex items-center justify-center">
                  {collected ? (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 360,
                        damping: 22,
                      }}
                      aria-label={`Stamp ${slotNum} collected`}
                      className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brass text-espresso"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full border border-espresso/25"
                      />
                      <CoffeeBeanSealIcon className="h-[22px] w-[22px]" />
                    </motion.div>
                  ) : (
                    <div
                      aria-label={`Stamp ${slotNum} open`}
                      className="font-mono-code flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-dashed border-brass/55 bg-espresso-elevated text-[12px] font-bold text-on-dark-muted"
                    >
                      {String(slotNum).padStart(2, '0')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="h-px w-full bg-espresso-elevated" />

          <p className="text-[12px] leading-4 text-on-dark-muted">
            {stampsRemaining} more {stampsRemaining === 1 ? 'drink' : 'drinks'}{' '}
            to unlock a free single-origin pour-over
          </p>
        </section>

        {/* Redeemable Free Pour-Over Banner */}
        {freePourOvers > 0 && (
          <section
            aria-label="Unlocked passport reward"
            className="flex flex-col gap-3 rounded-[16px] border border-brass bg-crema-soft p-4"
          >
            <div>
              <p className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-crema">
                REWARD UNLOCKED · {freePourOvers} AVAILABLE
              </p>
              <p className="mt-1 text-[14px] font-semibold text-primary">
                Free Single-Origin Pour-Over Ready
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onRedeemFreePourOver}
              className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-crema px-4 text-[13px] font-semibold text-on-dark"
            >
              Add Free Pour-Over to Bag
            </motion.button>
          </section>
        )}

        {/* Active Perks Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1 rounded-[14px] border border-subtle bg-surface p-3">
            <span className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-matcha">
              ACTIVE
            </span>
            <p className="text-[14px] font-semibold leading-[18px] text-primary">
              Express Bar Priority
            </p>
            <p className="text-[12px] leading-4 text-muted">
              Skip weekday queues
            </p>
          </div>

          <div className="flex flex-col gap-1 rounded-[14px] border border-subtle bg-surface p-3">
            <span className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-crema">
              MEMBER
            </span>
            <p className="text-[14px] font-semibold leading-[18px] text-primary">
              20% Off Whole Beans
            </p>
            <p className="text-[12px] leading-4 text-muted">
              Any 250g roastery bag
            </p>
          </div>
        </div>

        {/* Tasting Journal */}
        <section aria-label="Tasting journal" className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold leading-6 text-primary">
              Tasting Journal
            </h2>
            <span className="text-[12px] font-medium text-muted">
              {state.journal.length + 10} logged
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {state.journal.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col gap-1 rounded-[14px] border border-subtle bg-surface p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-[14px] font-semibold text-primary">
                    {entry.origin}
                  </h3>
                  <span className="shrink-0 text-[12px] font-medium text-muted">
                    {entry.date}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[12px] text-secondary">
                    {entry.notes}
                  </p>
                  <span className="shrink-0 text-[12px] font-semibold text-crema">
                    {entry.score}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Subtle Demo Reset */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onResetDemo}
            className="min-h-[44px] rounded-full px-4 text-[12px] font-medium text-muted transition-colors hover:text-primary"
          >
            Reset Demo State
          </button>
        </div>
      </div>
    </div>
  );
}
