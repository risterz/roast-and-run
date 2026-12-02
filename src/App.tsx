import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { STORES, type MenuItem } from './data/menu';
import { computeItemUnitPrice } from './state/pricing';
import { AppProvider, useAppState } from './state/store';
import { BottomTabBar, type TopTab } from './components/BottomTabBar';
import { StorePickerSheet } from './components/StorePickerSheet';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { CustomizerScreen } from './screens/CustomizerScreen';
import { CartScreen } from './screens/CartScreen';
import { TrackerScreen } from './screens/TrackerScreen';
import { PassportScreen } from './screens/PassportScreen';

type ScreenName =
  | 'welcome'
  | 'home'
  | 'customizer'
  | 'cart'
  | 'tracker'
  | 'passport';

const SPRING_NAV = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
};

function RoastAndRunShell() {
  const { state, dispatch } = useAppState();
  const [history, setHistory] = useState<ScreenName[]>(['welcome']);
  const [direction, setDirection] = useState<'forward' | 'back' | 'tab'>('forward');
  const [selectedDrinkId, setSelectedDrinkId] = useState(
    'iced-brown-sugar-cortado'
  );
  const [storePickerOpen, setStorePickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const currentScreen = history[history.length - 1];
  const showTabBar =
    currentScreen === 'home' ||
    currentScreen === 'tracker' ||
    currentScreen === 'passport';

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const pushScreen = useCallback((next: ScreenName) => {
    setDirection('forward');
    setHistory((prev) => [...prev, next]);
  }, []);

  const goBack = useCallback(() => {
    setDirection('back');
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
  }, []);

  const selectTab = useCallback((tab: TopTab) => {
    setDirection('tab');
    setHistory([tab]);
  }, []);

  const handleQuickAdd = useCallback(
    (drink: MenuItem) => {
      const unitPrice = computeItemUnitPrice(
        drink,
        drink.defaultSize,
        drink.defaultMilk
      );
      const subtitleParts: string[] = [];
      if (drink.defaultSize) subtitleParts.push(drink.defaultSize);
      if (drink.defaultMilk) subtitleParts.push(drink.defaultMilk);
      if (drink.supportsIce && drink.defaultIce) {
        subtitleParts.push(`${drink.defaultIce} Ice`);
      }

      dispatch({
        type: 'ADD_TO_CART',
        payload: {
          itemId: drink.id,
          name: drink.name,
          subtitle: subtitleParts.join(' · ') || drink.shortNotes,
          image: drink.image,
          unitPrice,
          qty: 1,
          kind: 'drink',
          size: drink.defaultSize,
          milk: drink.defaultMilk,
          ice: drink.supportsIce ? drink.defaultIce : undefined,
          origin: drink.origin,
          tastingNotes: drink.tastingNotes,
        },
      });
      showToast(`Added ${drink.name} to bag`);
    },
    [dispatch, showToast]
  );

  const screenVariants = {
    initial: (dir: 'forward' | 'back' | 'tab') =>
      dir === 'tab'
        ? { opacity: 0.4, x: 0 }
        : dir === 'forward'
          ? { opacity: 0.85, x: 24 }
          : { opacity: 0.85, x: -24 },
    animate: { opacity: 1, x: 0 },
    exit: (dir: 'forward' | 'back' | 'tab') =>
      dir === 'tab'
        ? {
            opacity: 0,
            pointerEvents: 'none' as const,
            transition: { duration: 0.12, ease: 'easeOut' as const },
          }
        : dir === 'forward'
          ? {
              opacity: 0,
              x: -16,
              pointerEvents: 'none' as const,
              transition: { duration: 0.14, ease: 'easeOut' as const },
            }
          : {
              opacity: 0,
              x: 16,
              pointerEvents: 'none' as const,
              transition: { duration: 0.14, ease: 'easeOut' as const },
            },
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-canvas sm:bg-[#1A1715] sm:p-6">
      <main className="relative flex h-dvh w-full flex-col overflow-hidden bg-canvas sm:h-[min(852px,94dvh)] sm:w-[393px] sm:rounded-[36px] sm:border sm:border-white/10 sm:shadow-2xl">
        <div className="relative flex flex-1 flex-col overflow-hidden">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={currentScreen}
              custom={direction}
              variants={screenVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={
                direction === 'tab'
                  ? { duration: 0.18, ease: 'easeOut' }
                  : SPRING_NAV
              }
              className="absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-canvas"
            >
              {currentScreen === 'welcome' && (
                <WelcomeScreen
                  onExplore={() => selectTab('home')}
                  onSignIn={() => selectTab('passport')}
                />
              )}

              {currentScreen === 'home' && (
                <HomeScreen
                  onOpenStorePicker={() => setStorePickerOpen(true)}
                  onOpenBag={() => pushScreen('cart')}
                  onOpenPassport={() => selectTab('passport')}
                  onSelectDrink={(id) => {
                    setSelectedDrinkId(id);
                    pushScreen('customizer');
                  }}
                  onQuickAdd={handleQuickAdd}
                />
              )}

              {currentScreen === 'customizer' && (
                <CustomizerScreen
                  drinkId={selectedDrinkId}
                  onBack={goBack}
                  onAddedToBag={() => {
                    showToast('Added to your bag');
                    pushScreen('cart');
                  }}
                />
              )}

              {currentScreen === 'cart' && (
                <CartScreen
                  onBack={goBack}
                  onBrowseMenu={() => selectTab('home')}
                  onOrderPlaced={() => {
                    showToast('Order sent to Express Bar');
                    selectTab('tracker');
                  }}
                />
              )}

              {currentScreen === 'tracker' && (
                <TrackerScreen
                  onOpenPassport={() => selectTab('passport')}
                  onStartNewOrder={() => selectTab('home')}
                  onPickupConfirmed={(stampsCredited) => {
                    showToast(
                      stampsCredited > 0
                        ? `Pickup confirmed · +${stampsCredited} ${stampsCredited === 1 ? 'stamp' : 'stamps'} added`
                        : 'Pickup confirmed'
                    );
                    selectTab('passport');
                  }}
                />
              )}

              {currentScreen === 'passport' && (
                <PassportScreen
                  onRedeemFreePourOver={() => {
                    dispatch({ type: 'REDEEM_FREE_POUROVER' });
                    showToast('Free pour-over added to bag');
                    pushScreen('cart');
                  }}
                  onResetDemo={() => {
                    dispatch({ type: 'RESET_DEMO' });
                    showToast('Demo state restored');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {showTabBar && (
          <BottomTabBar
            activeTab={currentScreen}
            onSelectTab={selectTab}
            hasReadyOrder={state.activeOrder?.stage === 4}
          />
        )}

        {/* Accessible Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute inset-x-5 bottom-24 z-40 flex justify-center"
            >
              <span className="rounded-full bg-espresso px-4 py-2 text-[12px] font-semibold text-on-dark shadow-lg">
                {toast}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Accessible Slide-Up Store Picker Sheet */}
        <StorePickerSheet
          open={storePickerOpen}
          stores={STORES}
          selectedId={state.storeId}
          onSelect={(storeId) => {
            dispatch({ type: 'SET_STORE', payload: storeId });
            const chosen = STORES.find((s) => s.id === storeId);
            if (chosen) showToast(`Pickup set to ${chosen.name}`);
          }}
          onClose={() => setStorePickerOpen(false)}
        />
      </main>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <RoastAndRunShell />
      </AppProvider>
    </MotionConfig>
  );
}
