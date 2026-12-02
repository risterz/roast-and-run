import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import {
  FREE_POUROVER_ITEM,
  INITIAL_APP_STATE,
  PAYMENT_METHODS,
  PICKUP_SLOTS,
  STORES,
  type ActiveOrder,
  type AppState,
  type CartItem,
  type CompletedOrderSummary,
  type IceOption,
  type TastingEntry,
  type MilkOption,
  type OrderStage,
  type PassportState,
  type SizeOption,
} from '../data/menu';
import {
  computeCartTotals,
  creditStamps,
  type CartTotals,
} from './pricing';

export const STORAGE_KEY = 'roast-and-run:v1';

export type AppAction =
  | {
      type: 'ADD_TO_CART';
      payload: Omit<CartItem, 'key'>;
    }
  | {
      type: 'UPDATE_CART_QTY';
      payload: { key: string; delta: number };
    }
  | { type: 'SET_STORE'; payload: string }
  | { type: 'SET_PICKUP_SLOT'; payload: string }
  | { type: 'SET_PAYMENT_METHOD'; payload: string }
  | { type: 'SET_BARISTA_NOTE'; payload: string }
  | { type: 'TOGGLE_FAVORITE'; payload: string }
  | { type: 'PLACE_ORDER' }
  | { type: 'ADVANCE_ORDER_STAGE' }
  | { type: 'CONFIRM_PICKUP' }
  | { type: 'REDEEM_FREE_POUROVER' }
  | { type: 'RESET_DEMO' };

function buildCartKey(
  itemId: string,
  size?: SizeOption,
  milk?: MilkOption,
  ice?: IceOption,
  isFreeReward?: boolean
): string {
  return [
    itemId,
    size ?? '',
    milk ?? '',
    ice ?? '',
    isFreeReward ? 'free' : 'paid',
  ].join('|');
}

function formatShortTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNonNegativeFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.key === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.subtitle === 'string' &&
    typeof value.image === 'string' &&
    isNonNegativeFinite(value.unitPrice) &&
    typeof value.qty === 'number' &&
    Number.isInteger(value.qty) &&
    value.qty >= 1 &&
    (value.kind === 'drink' || value.kind === 'pastry') &&
    (value.isFreeReward === undefined || typeof value.isFreeReward === 'boolean')
  );
}

function isValidPassport(value: unknown): value is PassportState {
  if (!isRecord(value)) return false;
  return (
    typeof value.stamps === 'number' &&
    Number.isInteger(value.stamps) &&
    value.stamps >= 0 &&
    value.stamps <= 9 &&
    typeof value.freePourOvers === 'number' &&
    Number.isInteger(value.freePourOvers) &&
    value.freePourOvers >= 0 &&
    typeof value.edition === 'number' &&
    Number.isInteger(value.edition) &&
    value.edition >= 1
  );
}

function isValidJournalEntry(value: unknown): value is TastingEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.origin === 'string' &&
    typeof value.notes === 'string' &&
    typeof value.date === 'string' &&
    typeof value.score === 'string'
  );
}

function isValidActiveOrder(value: unknown): value is ActiveOrder {
  if (!isRecord(value)) return false;
  return (
    typeof value.code === 'string' &&
    typeof value.storeName === 'string' &&
    typeof value.barName === 'string' &&
    (value.stage === 1 || value.stage === 2 || value.stage === 3 || value.stage === 4) &&
    typeof value.isAutoAdvancing === 'boolean' &&
    isNonNegativeFinite(value.drinkStampsEarned) &&
    typeof value.primaryOrigin === 'string' &&
    typeof value.primaryNotes === 'string' &&
    typeof value.baristaName === 'string' &&
    typeof value.baristaInitials === 'string' &&
    typeof value.baristaRole === 'string' &&
    typeof value.telemetry === 'string' &&
    typeof value.placedTime === 'string' &&
    typeof value.readyTime === 'string' &&
    isNonNegativeFinite(value.etaMinutes) &&
    isNonNegativeFinite(value.total) &&
    typeof value.itemSummary === 'string'
  );
}

function isValidCompletedOrder(value: unknown): value is CompletedOrderSummary {
  if (!isRecord(value)) return false;
  return (
    typeof value.code === 'string' &&
    typeof value.storeName === 'string' &&
    typeof value.itemSummary === 'string' &&
    isNonNegativeFinite(value.stampsCredited) &&
    typeof value.completedAt === 'string'
  );
}

export function loadPersistedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return INITIAL_APP_STATE;

    const validCart =
      Array.isArray(parsed.cart) && parsed.cart.every(isValidCartItem);
    const validPassport = isValidPassport(parsed.passport);
    const validJournal =
      Array.isArray(parsed.journal) &&
      parsed.journal.every(isValidJournalEntry);
    const validFavorites =
      Array.isArray(parsed.favorites) &&
      parsed.favorites.every((id) => typeof id === 'string');
    const validActiveOrder =
      parsed.activeOrder === null || isValidActiveOrder(parsed.activeOrder);
    const validLastCompleted =
      parsed.lastCompletedOrder === null ||
      parsed.lastCompletedOrder === undefined ||
      isValidCompletedOrder(parsed.lastCompletedOrder);

    if (
      !validCart ||
      !validPassport ||
      !validJournal ||
      !validFavorites ||
      !validActiveOrder ||
      !validLastCompleted
    ) {
      return INITIAL_APP_STATE;
    }

    return {
      storeId:
        typeof parsed.storeId === 'string' &&
        STORES.some((s) => s.id === parsed.storeId)
          ? parsed.storeId
          : INITIAL_APP_STATE.storeId,
      pickupSlot:
        typeof parsed.pickupSlot === 'string' &&
        (PICKUP_SLOTS as readonly string[]).includes(parsed.pickupSlot)
          ? parsed.pickupSlot
          : INITIAL_APP_STATE.pickupSlot,
      paymentMethodId:
        typeof parsed.paymentMethodId === 'string' &&
        PAYMENT_METHODS.some((m) => m.id === parsed.paymentMethodId)
          ? parsed.paymentMethodId
          : INITIAL_APP_STATE.paymentMethodId,
      baristaNote:
        typeof parsed.baristaNote === 'string'
          ? parsed.baristaNote
          : INITIAL_APP_STATE.baristaNote,
      cart: parsed.cart as CartItem[],
      favorites: parsed.favorites as string[],
      activeOrder: parsed.activeOrder as ActiveOrder | null,
      lastCompletedOrder:
        (parsed.lastCompletedOrder as CompletedOrderSummary | null | undefined) ??
        null,
      nextOrderNumber:
        typeof parsed.nextOrderNumber === 'number' &&
        Number.isInteger(parsed.nextOrderNumber) &&
        parsed.nextOrderNumber >= 409
          ? parsed.nextOrderNumber
          : INITIAL_APP_STATE.nextOrderNumber,
      passport: parsed.passport as PassportState,
      journal: parsed.journal as TastingEntry[],
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const p = action.payload;
      const key = buildCartKey(p.itemId, p.size, p.milk, p.ice, p.isFreeReward);
      const existing = state.cart.find((item) => item.key === key);
      const cart = existing
        ? state.cart.map((item) =>
            item.key === key ? { ...item, qty: item.qty + p.qty } : item
          )
        : [...state.cart, { ...p, key }];
      return { ...state, cart };
    }

    case 'UPDATE_CART_QTY': {
      const { key, delta } = action.payload;
      const target = state.cart.find((item) => item.key === key);
      if (!target || delta === 0) return state;

      if (target.isFreeReward && delta > 0) {
        return state;
      }

      const refundRewards =
        target.isFreeReward && delta < 0 ? Math.min(target.qty, -delta) : 0;
      const passport =
        refundRewards > 0
          ? {
              ...state.passport,
              freePourOvers: state.passport.freePourOvers + refundRewards,
            }
          : state.passport;

      const nextQty = target.qty + delta;
      if (nextQty <= 0) {
        const cart = state.cart.filter((item) => item.key !== key);
        return { ...state, cart, passport };
      }

      const cart = state.cart.map((item) =>
        item.key === key ? { ...item, qty: nextQty } : item
      );
      return { ...state, cart, passport };
    }

    case 'SET_STORE':
      return { ...state, storeId: action.payload };

    case 'SET_PICKUP_SLOT':
      return { ...state, pickupSlot: action.payload };

    case 'SET_PAYMENT_METHOD':
      return { ...state, paymentMethodId: action.payload };

    case 'SET_BARISTA_NOTE':
      return { ...state, baristaNote: action.payload };

    case 'TOGGLE_FAVORITE': {
      const exists = state.favorites.includes(action.payload);
      return {
        ...state,
        favorites: exists
          ? state.favorites.filter((id) => id !== action.payload)
          : [...state.favorites, action.payload],
      };
    }

    case 'REDEEM_FREE_POUROVER': {
      if (state.passport.freePourOvers <= 0) return state;
      const key = buildCartKey(
        FREE_POUROVER_ITEM.id,
        undefined,
        undefined,
        undefined,
        true
      );
      const existing = state.cart.find((item) => item.key === key);
      const cart = existing
        ? state.cart.map((item) =>
            item.key === key ? { ...item, qty: item.qty + 1 } : item
          )
        : [
            ...state.cart,
            {
              key,
              itemId: FREE_POUROVER_ITEM.id,
              name: FREE_POUROVER_ITEM.name,
              subtitle: 'Single-Origin · Passport Reward',
              image: FREE_POUROVER_ITEM.image,
              unitPrice: 0,
              qty: 1,
              kind: 'drink' as const,
              isFreeReward: true,
              origin: FREE_POUROVER_ITEM.origin,
              tastingNotes: FREE_POUROVER_ITEM.tastingNotes,
            },
          ];

      return {
        ...state,
        cart,
        passport: {
          ...state.passport,
          freePourOvers: state.passport.freePourOvers - 1,
        },
      };
    }

    case 'PLACE_ORDER': {
      if (state.cart.length === 0) return state;
      const totals = computeCartTotals(state.cart);
      const store = STORES.find((s) => s.id === state.storeId) ?? STORES[0];
      const firstDrink = state.cart.find((c) => c.kind === 'drink');
      const now = new Date();
      const readyDate = new Date(now.getTime() + store.waitMinutes * 60_000);
      const summary = state.cart.map((c) => c.name).join(' + ');

      const activeOrder: ActiveOrder = {
        code: `#RR-${state.nextOrderNumber}`,
        storeName: store.name,
        barName: store.barName,
        stage: 1,
        isAutoAdvancing: true,
        drinkStampsEarned: totals.drinkStampsEarned,
        primaryOrigin: firstDrink?.origin ?? 'Ethiopia Guji · Washed',
        primaryNotes: firstDrink?.tastingNotes ?? 'Bergamot · Peach · Honey',
        baristaName: 'Maya K.',
        baristaInitials: 'MK',
        baristaRole: 'Head Barista',
        telemetry: '93°C · 28s · 18g',
        placedTime: formatShortTime(now),
        readyTime: `~${formatShortTime(readyDate)}`,
        etaMinutes: store.waitMinutes,
        total: totals.total,
        itemSummary: summary,
      };

      return {
        ...state,
        cart: [],
        activeOrder,
        nextOrderNumber: state.nextOrderNumber + 1,
      };
    }

    case 'ADVANCE_ORDER_STAGE': {
      if (!state.activeOrder || state.activeOrder.stage >= 4) return state;
      const nextStage = Math.min(4, state.activeOrder.stage + 1) as OrderStage;
      const nextEta =
        nextStage === 4 ? 0 : Math.max(1, 5 - nextStage);
      return {
        ...state,
        activeOrder: {
          ...state.activeOrder,
          stage: nextStage,
          etaMinutes: nextEta,
          isAutoAdvancing: nextStage < 4 ? state.activeOrder.isAutoAdvancing : false,
        },
      };
    }

    case 'CONFIRM_PICKUP': {
      if (!state.activeOrder || state.activeOrder.stage < 4) return state;
      const order = state.activeOrder;
      const nextPassport = creditStamps(state.passport, order.drinkStampsEarned);
      const now = new Date();
      const shouldLogJournal = order.drinkStampsEarned > 0;
      const nextJournal = shouldLogJournal
        ? [
            {
              id: `j-${order.code}-${now.getTime()}`,
              origin: order.primaryOrigin,
              notes: order.primaryNotes,
              date: formatShortDate(now),
              score: '5.0 / 5',
            },
            ...state.journal,
          ].slice(0, 6)
        : state.journal;

      return {
        ...state,
        activeOrder: null,
        lastCompletedOrder: {
          code: order.code,
          storeName: order.storeName,
          itemSummary: order.itemSummary,
          stampsCredited: order.drinkStampsEarned,
          completedAt: formatShortTime(now),
        },
        passport: nextPassport,
        journal: nextJournal,
      };
    }

    case 'RESET_DEMO':
      return INITIAL_APP_STATE;

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  totals: CartTotals;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage restrictions in private browsing
    }
  }, [state]);

  const totals = useMemo(() => computeCartTotals(state.cart), [state.cart]);

  const value = useMemo(
    () => ({ state, dispatch, totals }),
    [state, totals]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppProvider');
  }
  return ctx;
}
