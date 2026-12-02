import { motion } from 'motion/react';
import { HomeIcon, OrderCupIcon, PassportSealIcon } from './Icons';

export type TopTab = 'home' | 'tracker' | 'passport';

interface BottomTabBarProps {
  activeTab: TopTab;
  onSelectTab: (tab: TopTab) => void;
  hasReadyOrder?: boolean;
}

const TABS: {
  id: TopTab;
  label: string;
  Icon: typeof HomeIcon;
}[] = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'tracker', label: 'Order', Icon: OrderCupIcon },
  { id: 'passport', label: 'Passport', Icon: PassportSealIcon },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  hasReadyOrder,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="safe-bottom shrink-0 border-t border-subtle bg-surface px-4 pt-2"
    >
      <div className="grid grid-cols-3 gap-1">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-md py-1 transition-colors"
            >
              <span className="relative flex h-7 w-14 items-center justify-center">
                {isActive && (
                  <motion.span
                    layoutId="tab-active-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-crema-soft"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[18px] w-[20px] transition-colors ${
                    isActive ? 'text-crema' : 'text-muted'
                  }`}
                />
                {id === 'tracker' && hasReadyOrder && !isActive && (
                  <span
                    aria-label="Order ready"
                    className="absolute right-2.5 top-0.5 z-10 h-2 w-2 rounded-full bg-matcha"
                  />
                )}
              </span>
              <span
                className={`text-[12px] leading-4 ${
                  isActive ? 'font-semibold text-crema' : 'font-medium text-muted'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
