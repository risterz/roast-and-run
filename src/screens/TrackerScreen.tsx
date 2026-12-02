import { useEffect } from 'react';
import { motion } from 'motion/react';
import { useAppState } from '../state/store';
import { CheckIcon, PickupQrSvg } from '../components/Icons';

interface TrackerScreenProps {
  onOpenPassport: () => void;
  onStartNewOrder: () => void;
  onPickupConfirmed: (stampsCredited: number) => void;
}

export function TrackerScreen({
  onOpenPassport,
  onStartNewOrder,
  onPickupConfirmed,
}: TrackerScreenProps) {
  const { state, dispatch } = useAppState();
  const order = state.activeOrder;

  useEffect(() => {
    if (!order || !order.isAutoAdvancing || order.stage >= 4) return;
    const timer = window.setInterval(() => {
      dispatch({ type: 'ADVANCE_ORDER_STAGE' });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [order?.code, order?.isAutoAdvancing, order?.stage, dispatch]);

  if (!order) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-canvas px-6 text-center">
        <div className="w-full rounded-[20px] border border-subtle bg-surface p-6">
          <p className="font-mono-code text-[11px] font-bold tracking-[0.08em] text-muted">
            EXPRESS BAR STATUS
          </p>
          <h1 className="font-display mt-2 text-[24px] font-semibold text-primary">
            No active brew right now
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-secondary">
            {state.lastCompletedOrder
              ? `Last pickup: ${state.lastCompletedOrder.code} at ${state.lastCompletedOrder.storeName} (${state.lastCompletedOrder.completedAt}).`
              : 'Place an order ahead to follow every extraction stage live.'}
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onStartNewOrder}
            className="mt-5 flex min-h-[52px] w-full items-center justify-center rounded-full bg-espresso px-6 text-[14px] font-semibold text-on-dark"
          >
            Start a New Order
          </motion.button>
        </div>
      </div>
    );
  }

  const isReady = order.stage === 4;
  const heroHeadline =
    order.stage === 1
      ? 'Order received at bar...'
      : order.stage === 2
        ? 'Grinding fresh beans...'
        : order.stage === 3
          ? 'Pulling your espresso...'
          : 'Ready at Express Bar';

  const steps = [
    {
      stage: 1 as const,
      label: 'Order Received',
      time: order.placedTime,
    },
    {
      stage: 2 as const,
      label: `Grinding ${order.primaryOrigin.split('·')[0].trim()}`,
      time: order.stage >= 2 ? order.placedTime : 'Next',
    },
    {
      stage: 3 as const,
      label: 'Pulling Double Ristretto',
      time: order.stage === 3 ? 'Live' : order.stage > 3 ? 'Done' : 'Soon',
    },
    {
      stage: 4 as const,
      label: 'Ready at Express Bar',
      time: isReady ? 'Now' : order.readyTime,
    },
  ];

  const handleConfirmPickup = () => {
    const stampsToCredit = order.drinkStampsEarned;
    dispatch({ type: 'CONFIRM_PICKUP' });
    onPickupConfirmed(stampsToCredit);
  };

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-canvas pb-6">
      {/* Dark Espresso Top Hero */}
      <header className="rounded-b-[28px] bg-espresso px-5 pb-6 pt-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-code text-[12px] font-bold tracking-[0.06em] text-brass">
            ORDER {order.code}
          </span>
          <span className="rounded-full bg-matcha px-3 py-1 text-[12px] font-semibold text-on-dark">
            {isReady ? 'Ready now' : `Ready in ${order.etaMinutes} min`}
          </span>
        </div>

        <h1 className="font-display mt-2 text-[24px] font-semibold leading-[30px] text-on-dark">
          {heroHeadline}
        </h1>

        <p className="mt-1 text-[12px] text-on-dark-muted">
          {order.barName} ·{' '}
          {order.drinkStampsEarned > 0
            ? `+${order.drinkStampsEarned} ${order.drinkStampsEarned === 1 ? 'stamp' : 'stamps'} at pickup`
            : 'Express counter pickup'}
        </p>
      </header>

      <div className="flex flex-col gap-3.5 px-5 pt-4">
        {/* 4-Step Brew Progress Card */}
        <section
          aria-label="Brew progress"
          className="flex flex-col gap-3 rounded-[20px] border border-subtle bg-surface p-4"
        >
          {steps.map((step) => {
            const done = order.stage > step.stage || (isReady && step.stage === 4);
            const active = order.stage === step.stage && !isReady;
            const clickable = !isReady && step.stage === order.stage + 1;

            return (
              <button
                key={step.stage}
                type="button"
                disabled={!clickable}
                onClick={() => {
                  if (clickable) dispatch({ type: 'ADVANCE_ORDER_STAGE' });
                }}
                aria-label={
                  clickable
                    ? `Advance brew stage to ${step.label}`
                    : `${step.label}, ${done ? 'completed' : active ? 'in progress' : 'upcoming'}`
                }
                className={`flex w-full items-center justify-between text-left ${
                  clickable
                    ? 'cursor-pointer rounded-md hover:opacity-85'
                    : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-3">
                  {done ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-matcha text-on-dark">
                      <CheckIcon className="h-2.5 w-3" />
                    </span>
                  ) : active ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-crema bg-crema-soft">
                      <span className="h-2.5 w-2.5 rounded-full bg-crema" />
                    </span>
                  ) : (
                    <span className="h-6 w-6 shrink-0 rounded-full border border-strong bg-surface-muted" />
                  )}

                  <span
                    className={
                      active
                        ? 'text-[14px] font-semibold text-primary'
                        : done
                          ? 'text-[13px] font-medium text-secondary'
                          : 'text-[13px] text-muted'
                    }
                  >
                    {step.label}
                  </span>
                </div>

                {active ? (
                  <span className="rounded-full bg-crema-soft px-2 py-0.5 text-[11px] font-semibold text-crema">
                    Live
                  </span>
                ) : (
                  <span className="text-[12px] font-medium text-muted">
                    {clickable ? 'Tap to advance' : step.time}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Barista Telemetry Card */}
        <section
          aria-label="Barista telemetry"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-subtle bg-surface px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-espresso text-[13px] font-bold text-on-dark">
              {order.baristaInitials}
            </span>
            <div>
              <p className="text-[14px] font-semibold leading-[18px] text-primary">
                {order.baristaName}
              </p>
              <p className="text-[12px] leading-4 text-muted">
                {order.baristaRole}
              </p>
            </div>
          </div>

          <span className="font-mono-code rounded-[8px] bg-surface-muted px-3 py-2 text-[11px] font-bold text-primary">
            {order.telemetry}
          </span>
        </section>

        {/* Express Pickup Pass Card */}
        <section
          aria-label="Express pickup pass"
          className="flex items-center gap-4 rounded-[20px] border border-subtle bg-surface p-4"
        >
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[14px] border border-subtle bg-surface p-2 text-primary">
            <PickupQrSvg className="h-20 w-20" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-mono-code text-[11px] font-bold tracking-[0.06em] text-muted">
              EXPRESS PICKUP PASS
            </span>
            <span className="font-mono-code text-[18px] font-bold tracking-[0.06em] text-primary">
              {order.code}
            </span>
            <p className="text-[12px] leading-4 text-secondary">
              Scan or show at counter, no line.
            </p>
          </div>
        </section>

        {/* Single Footer Action Button */}
        {isReady ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleConfirmPickup}
            className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-crema px-6 text-[14px] font-semibold text-on-dark transition-colors hover:bg-[#954218] active:bg-[#8B3D16]"
          >
            {order.drinkStampsEarned > 0
              ? `Confirm Counter Pickup (+${order.drinkStampsEarned} ${order.drinkStampsEarned === 1 ? 'Stamp' : 'Stamps'})`
              : 'Confirm Counter Pickup'}
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onOpenPassport}
            className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-espresso px-6 text-[14px] font-semibold text-on-dark transition-colors hover:bg-espresso-elevated active:bg-[#120D0A]"
          >
            Open Cafe Passport
          </motion.button>
        )}
      </div>
    </div>
  );
}
