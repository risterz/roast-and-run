import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { StoreLocation } from '../data/menu';
import { CheckIcon, PinIcon } from './Icons';

interface StorePickerSheetProps {
  open: boolean;
  stores: StoreLocation[];
  selectedId: string;
  onSelect: (storeId: string) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function StorePickerSheet({
  open,
  stores,
  selectedId,
  onSelect,
  onClose,
}: StorePickerSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.requestAnimationFrame(() => {
      const focusables =
        sheetRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      focusables?.[0]?.focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !sheetRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !sheetRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKey);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="absolute inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-picker-title"
        >
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label="Close store picker"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-espresso/50"
          />

          <motion.div
            ref={sheetRef}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="safe-bottom relative z-10 w-full rounded-t-[28px] border-t border-subtle bg-canvas px-5 pt-4 shadow-xl"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-strong" />
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="store-picker-title"
                className="font-display text-[22px] font-semibold leading-7 text-primary"
              >
                Select Pickup Roastery
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-full px-3 text-[13px] font-semibold text-crema"
              >
                Done
              </button>
            </div>

            <div className="flex flex-col gap-3 pb-3">
              {stores.map((store) => {
                const isSelected = store.id === selectedId;
                return (
                  <motion.button
                    key={store.id}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      onSelect(store.id);
                      onClose();
                    }}
                    className={`flex min-h-[72px] w-full items-center justify-between rounded-[16px] border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-espresso bg-surface'
                        : 'border-subtle bg-surface hover:border-strong'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <PinIcon className="mt-1 h-4 w-3.5 shrink-0 text-crema" />
                      <div>
                        <p className="text-[14px] font-semibold text-primary">
                          {store.name}
                        </p>
                        <p className="text-[12px] text-muted">
                          {store.address} · {store.distance}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-matcha-soft px-2.5 py-1 text-[11px] font-semibold text-matcha">
                        {store.waitMinutes} min
                      </span>
                      {isSelected && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-on-dark">
                          <CheckIcon className="h-2.5 w-3" />
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
