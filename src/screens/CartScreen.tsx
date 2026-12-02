import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  PASTRY_ITEM,
  PAYMENT_METHODS,
  PICKUP_SLOTS,
  STORES,
} from '../data/menu';
import { formatMoney } from '../state/pricing';
import { useAppState } from '../state/store';
import {
  BackChevronIcon,
  MinusIcon,
  PinIcon,
  PlusIcon,
} from '../components/Icons';

interface CartScreenProps {
  onBack: () => void;
  onBrowseMenu: () => void;
  onOrderPlaced: () => void;
}

export function CartScreen({
  onBack,
  onBrowseMenu,
  onOrderPlaced,
}: CartScreenProps) {
  const { state, dispatch, totals } = useAppState();
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const store = STORES.find((s) => s.id === state.storeId) ?? STORES[0];
  const payment =
    PAYMENT_METHODS.find((p) => p.id === state.paymentMethodId) ??
    PAYMENT_METHODS[0];
  const hasPastry = state.cart.some((item) => item.itemId === PASTRY_ITEM.id);

  const handlePlaceOrder = () => {
    if (submitting || state.cart.length === 0) return;
    setSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      dispatch({ type: 'PLACE_ORDER' });
      setSubmitting(false);
      onOrderPlaced();
    }, 420);
  };

  const handleAddPastry = () => {
    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        itemId: PASTRY_ITEM.id,
        name: PASTRY_ITEM.name,
        subtitle: PASTRY_ITEM.shortNotes,
        image: PASTRY_ITEM.image,
        unitPrice: PASTRY_ITEM.basePrice,
        qty: 1,
        kind: 'pastry',
      },
    });
  };

  return (
    <div className="flex h-full flex-col bg-canvas">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          disabled={submitting}
          onClick={onBack}
          aria-label="Go back"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-subtle bg-surface text-primary shadow-sm active:bg-surface-muted disabled:opacity-45"
        >
          <BackChevronIcon className="h-4 w-2.5" />
        </motion.button>

        <h1 className="text-[18px] font-bold leading-6 text-primary">
          Your Order
        </h1>

        <span className="rounded-full bg-surface-muted px-3 py-1 text-[12px] font-semibold text-secondary">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
        </span>
      </header>

      {state.cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="w-full rounded-[20px] border border-subtle bg-surface p-6">
            <h2 className="font-display text-[22px] font-semibold text-primary">
              Your bag is empty
            </h2>
            <p className="mt-2 text-[14px] leading-[21px] text-secondary">
              Pick a handcrafted drink from Today&apos;s Bar to start an express
              pickup order.
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onBrowseMenu}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center rounded-full bg-espresso px-6 text-[14px] font-semibold text-on-dark"
            >
              Browse Today&apos;s Bar
            </motion.button>
          </div>
        </div>
      ) : (
        <>
          <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6">
            <div className="flex flex-col gap-3.5">
              {/* Pickup Details Card */}
              <section
                aria-label="Pickup details"
                className="flex flex-col gap-3 rounded-[14px] border border-subtle bg-surface p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PinIcon className="h-3.5 w-3 shrink-0 text-crema" />
                    <span className="text-[13px] font-semibold text-primary">
                      {store.name} · Express Bar
                    </span>
                  </div>
                  <span className="text-[12px] font-medium text-muted">
                    {store.distance}
                  </span>
                </div>

                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Pickup time"
                >
                  {PICKUP_SLOTS.map((slot) => {
                    const selected = state.pickupSlot === slot;
                    return (
                      <motion.button
                        key={slot}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={selected}
                        onClick={() =>
                          dispatch({ type: 'SET_PICKUP_SLOT', payload: slot })
                        }
                        className={`min-h-[44px] rounded-full px-3 text-[13px] transition-colors ${
                          selected
                            ? 'bg-espresso font-semibold text-on-dark'
                            : 'border border-subtle bg-surface-muted font-medium text-primary hover:border-strong'
                        }`}
                      >
                        {slot}
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {/* Cart Items */}
              <div className="flex flex-col gap-3">
                {state.cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 rounded-[14px] border border-subtle bg-surface p-2"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold leading-[18px] text-primary">
                        {item.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] leading-4 text-muted">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-[14px] font-bold text-primary">
                        {item.isFreeReward
                          ? 'Free'
                          : formatMoney(item.unitPrice * item.qty)}
                      </span>
                      <div className="flex items-center gap-2 rounded-full bg-surface-muted px-2 py-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: { key: item.key, delta: -1 },
                            })
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-secondary hover:text-primary"
                        >
                          <MinusIcon className="h-2.5 w-2.5" />
                        </button>
                        <span className="min-w-[14px] text-center text-[13px] font-semibold text-primary">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          disabled={item.isFreeReward}
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: { key: item.key, delta: 1 },
                            })
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-secondary hover:text-primary disabled:opacity-35"
                        >
                          <PlusIcon className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Conditional Pastry Pairing Upsell */}
              {!hasPastry && (
                <div className="flex items-center justify-between gap-3 rounded-[14px] border border-dashed border-strong bg-surface p-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={PASTRY_ITEM.image}
                      alt={PASTRY_ITEM.name}
                      className="h-12 w-12 shrink-0 rounded-[8px] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-mono-code text-[10px] font-bold tracking-[0.06em] text-muted uppercase">
                        PAIR WITH A PASTRY
                      </p>
                      <p className="truncate text-[13px] font-semibold text-primary">
                        {PASTRY_ITEM.name}
                      </p>
                      <p className="text-[12px] text-muted">
                        Warmed · {formatMoney(PASTRY_ITEM.basePrice)}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddPastry}
                    className="min-h-[44px] shrink-0 rounded-full bg-surface-muted px-3.5 text-[12px] font-semibold text-primary hover:border-strong"
                  >
                    + Add
                  </motion.button>
                </div>
              )}

              {/* Editable Barista Note */}
              <div className="flex flex-col gap-1 rounded-[14px] border border-subtle bg-surface p-3">
                <label
                  htmlFor="barista-note-input"
                  className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-muted"
                >
                  BARISTA NOTE
                </label>
                <input
                  id="barista-note-input"
                  type="text"
                  value={state.baristaNote}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_BARISTA_NOTE',
                      payload: e.target.value,
                    })
                  }
                  placeholder="Add a note for your barista..."
                  className="w-full bg-transparent text-[13px] leading-5 text-primary placeholder:text-muted"
                />
              </div>

              {/* Order Breakdown */}
              <section
                aria-label="Order summary"
                className="flex flex-col gap-2 rounded-[14px] border border-subtle bg-surface p-4"
              >
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-secondary">Subtotal</span>
                  <span className="font-semibold text-primary">
                    {formatMoney(totals.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-secondary">Passport Reward</span>
                  <span className="rounded-full bg-matcha-soft px-2.5 py-0.5 text-[11px] font-semibold text-matcha">
                    {totals.drinkStampsEarned > 0
                      ? `+${totals.drinkStampsEarned} ${totals.drinkStampsEarned === 1 ? 'stamp' : 'stamps'} at pickup`
                      : 'No drink stamps'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-secondary">Estimated Tax (8.5%)</span>
                  <span className="font-semibold text-primary">
                    {formatMoney(totals.tax)}
                  </span>
                </div>

                <div className="my-1 h-px w-full bg-subtle" />

                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-bold text-primary">
                    Total
                  </span>
                  <span className="text-[18px] font-bold text-primary">
                    {formatMoney(totals.total)}
                  </span>
                </div>
              </section>
            </div>
          </div>

          {/* Sticky Checkout Footer */}
          <div className="safe-bottom shrink-0 border-t border-subtle bg-surface px-5 pt-3 shadow-[0_-4px_12px_rgba(30,22,18,0.06)]">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-[8px] bg-espresso px-2 py-1 text-[11px] font-bold text-on-dark">
                  {payment.provider}
                </span>
                <span className="text-[12px] font-medium text-secondary">
                  {payment.detail}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentPicker((v) => !v)}
                className="min-h-[36px] rounded-full px-2 text-[12px] font-semibold text-crema"
              >
                {showPaymentPicker ? 'Done' : 'Change'}
              </button>
            </div>

            {showPaymentPicker && (
              <div
                className="mb-3 flex gap-2"
                role="group"
                aria-label="Payment method"
              >
                {PAYMENT_METHODS.map((method) => {
                  const active = method.id === payment.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        dispatch({
                          type: 'SET_PAYMENT_METHOD',
                          payload: method.id,
                        });
                        setShowPaymentPicker(false);
                      }}
                      className={`min-h-[44px] flex-1 rounded-[12px] border px-3 text-[12px] font-semibold transition-colors ${
                        active
                          ? 'border-espresso bg-espresso text-on-dark'
                          : 'border-subtle bg-surface-muted text-primary'
                      }`}
                    >
                      {method.provider} · {method.detail.slice(-4)}
                    </button>
                  );
                })}
              </div>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-crema px-6 text-[14px] font-semibold text-on-dark transition-colors hover:bg-[#954218] active:bg-[#8B3D16] disabled:opacity-80"
            >
              {submitting
                ? 'Sending to Express Bar...'
                : `Place Pickup Order · ${formatMoney(totals.total)}`}
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}
