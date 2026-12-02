import { motion } from 'motion/react';

interface WelcomeScreenProps {
  onExplore: () => void;
  onSignIn: () => void;
}

export function WelcomeScreen({ onExplore, onSignIn }: WelcomeScreenProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-espresso">
      <img
        src="/images/welcome-hero.webp"
        alt="Freshly extracted espresso with golden crema"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(30,22,18,0.20) 0%, rgba(30,22,18,0.52) 42%, rgba(30,22,18,0.92) 70%, rgba(30,22,18,1) 100%)',
        }}
      />

      <div className="safe-bottom relative z-10 flex flex-col gap-3 px-5 pb-6 pt-12">
        <p className="font-mono-code text-[12px] font-bold tracking-[0.14em] text-brass">
          ROAST &amp; RUN · CEDAR ST.
        </p>

        <h1 className="font-display text-[34px] font-bold leading-[40px] tracking-[-0.015em] text-on-dark">
          Small-batch espresso, pulled when you&apos;re two blocks away.
        </h1>

        <p className="text-[14px] leading-[21px] text-on-dark-muted">
          Order ahead from Cedar St. Roastery and earn stamps toward single-origin pour-overs.
        </p>

        <div className="mt-4 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onExplore}
            className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-crema px-6 text-[14px] font-semibold text-on-dark transition-colors hover:bg-[#954218] active:bg-[#8B3D16]"
          >
            Explore Today&apos;s Roast
          </motion.button>

          <button
            type="button"
            onClick={onSignIn}
            className="flex min-h-[44px] w-full items-center justify-center rounded-full text-[13px] font-medium text-on-dark transition-opacity hover:opacity-85"
          >
            Have a passport? Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
