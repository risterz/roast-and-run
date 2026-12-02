import { beforeEach, describe, expect, it } from 'vitest';
import { INITIAL_APP_STATE, PASTRY_ITEM } from '../data/menu';
import { appReducer, loadPersistedState, STORAGE_KEY } from './store';

describe('appReducer', () => {
  it('merges identical cart items and separates distinct customizations', () => {
    const s1 = appReducer(INITIAL_APP_STATE, {
      type: 'ADD_TO_CART',
      payload: {
        itemId: PASTRY_ITEM.id,
        name: PASTRY_ITEM.name,
        subtitle: 'Warmed · Pearl Sugar',
        image: PASTRY_ITEM.image,
        unitPrice: 4.5,
        qty: 1,
        kind: 'pastry',
      },
    });
    const bun = s1.cart.find((c) => c.itemId === PASTRY_ITEM.id)!;
    expect(bun.qty).toBe(2);
    expect(s1.cart.length).toBe(2);

    const s2 = appReducer(s1, {
      type: 'ADD_TO_CART',
      payload: {
        itemId: 'iced-brown-sugar-cortado',
        name: 'Iced Brown Sugar Cortado',
        subtitle: '16 oz · Almond · Less Ice',
        image: '/images/cortado-hero.webp',
        unitPrice: 7.1,
        qty: 1,
        kind: 'drink',
        size: '16 oz',
        milk: 'Almond',
        ice: 'Less',
        origin: 'Ethiopia Guji · Washed',
        tastingNotes: 'Bergamot · Peach · Honey',
      },
    });
    expect(s2.cart.length).toBe(3);
  });

  it('redeems a free pour-over to cart at $0 and refunds reward if removed', () => {
    const withReward = {
      ...INITIAL_APP_STATE,
      passport: { stamps: 2, freePourOvers: 1, edition: 5 },
    };
    const redeemed = appReducer(withReward, { type: 'REDEEM_FREE_POUROVER' });
    expect(redeemed.passport.freePourOvers).toBe(0);
    const freeLine = redeemed.cart.find((c) => c.isFreeReward);
    expect(freeLine).toBeDefined();
    expect(freeLine?.unitPrice).toBe(0);

    // No-op when freePourOvers is 0
    const noOp = appReducer(redeemed, { type: 'REDEEM_FREE_POUROVER' });
    expect(noOp.passport.freePourOvers).toBe(0);
    expect(noOp.cart.length).toBe(redeemed.cart.length);

    // Removing the free line refunds the reward
    const refunded = appReducer(redeemed, {
      type: 'UPDATE_CART_QTY',
      payload: { key: freeLine!.key, delta: -1 },
    });
    expect(refunded.passport.freePourOvers).toBe(1);
    expect(refunded.cart.some((c) => c.isFreeReward)).toBe(false);
  });

  it('refunds a free pour-over reward when decrementing stacked qty from 2 to 1', () => {
    const withTwo = {
      ...INITIAL_APP_STATE,
      passport: { stamps: 0, freePourOvers: 2, edition: 6 },
    };
    const r1 = appReducer(withTwo, { type: 'REDEEM_FREE_POUROVER' });
    const r2 = appReducer(r1, { type: 'REDEEM_FREE_POUROVER' });
    expect(r2.passport.freePourOvers).toBe(0);
    const freeLine = r2.cart.find((c) => c.isFreeReward)!;
    expect(freeLine.qty).toBe(2);

    // Decrement 2 -> 1 must refund 1 free pour-over
    const dec1 = appReducer(r2, {
      type: 'UPDATE_CART_QTY',
      payload: { key: freeLine.key, delta: -1 },
    });
    expect(dec1.cart.find((c) => c.isFreeReward)?.qty).toBe(1);
    expect(dec1.passport.freePourOvers).toBe(1);

    // Decrement 1 -> 0 removes line and refunds second free pour-over
    const dec2 = appReducer(dec1, {
      type: 'UPDATE_CART_QTY',
      payload: { key: freeLine.key, delta: -1 },
    });
    expect(dec2.cart.some((c) => c.isFreeReward)).toBe(false);
    expect(dec2.passport.freePourOvers).toBe(2);
  });

  it('places order at stage 1, advances through stage 4, and confirms pickup idempotently', () => {
    const placed = appReducer(INITIAL_APP_STATE, { type: 'PLACE_ORDER' });
    expect(placed.cart).toEqual([]);
    expect(placed.activeOrder?.code).toBe('#RR-409');
    expect(placed.activeOrder?.stage).toBe(1);
    expect(placed.activeOrder?.drinkStampsEarned).toBe(1);

    // Confirming before stage 4 is a safe no-op
    const tooEarly = appReducer(placed, { type: 'CONFIRM_PICKUP' });
    expect(tooEarly.activeOrder).not.toBeNull();
    expect(tooEarly.passport.stamps).toBe(7);

    // Advance 1 -> 2 -> 3 -> 4 -> clamped 4
    let curr = appReducer(placed, { type: 'ADVANCE_ORDER_STAGE' });
    curr = appReducer(curr, { type: 'ADVANCE_ORDER_STAGE' });
    curr = appReducer(curr, { type: 'ADVANCE_ORDER_STAGE' });
    expect(curr.activeOrder?.stage).toBe(4);
    curr = appReducer(curr, { type: 'ADVANCE_ORDER_STAGE' });
    expect(curr.activeOrder?.stage).toBe(4);

    // Confirm pickup once
    const picked = appReducer(curr, { type: 'CONFIRM_PICKUP' });
    expect(picked.activeOrder).toBeNull();
    expect(picked.lastCompletedOrder?.code).toBe('#RR-409');
    expect(picked.passport.stamps).toBe(8);
    expect(picked.journal.length).toBe(INITIAL_APP_STATE.journal.length + 1);

    // Second rapid CONFIRM_PICKUP is idempotent no-op
    const doubleTap = appReducer(picked, { type: 'CONFIRM_PICKUP' });
    expect(doubleTap.passport.stamps).toBe(8);
    expect(doubleTap.journal.length).toBe(picked.journal.length);
  });

  it('toggles favorites and resets demo cleanly', () => {
    const faved = appReducer(INITIAL_APP_STATE, {
      type: 'TOGGLE_FAVORITE',
      payload: 'iced-brown-sugar-cortado',
    });
    expect(faved.favorites).toContain('iced-brown-sugar-cortado');
    const unfaved = appReducer(faved, {
      type: 'TOGGLE_FAVORITE',
      payload: 'iced-brown-sugar-cortado',
    });
    expect(unfaved.favorites).not.toContain('iced-brown-sugar-cortado');

    const reset = appReducer(faved, { type: 'RESET_DEMO' });
    expect(reset).toEqual(INITIAL_APP_STATE);
  });
});

describe('loadPersistedState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('recovers cleanly from corrupt JSON or missing fields in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json');
    expect(loadPersistedState()).toEqual(INITIAL_APP_STATE);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: 'broken' }));
    expect(loadPersistedState()).toEqual(INITIAL_APP_STATE);

    // Out-of-bounds passport stamps
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...INITIAL_APP_STATE,
        passport: { stamps: 15, freePourOvers: 0, edition: 4 },
      })
    );
    expect(loadPersistedState()).toEqual(INITIAL_APP_STATE);

    // Malformed activeOrder missing primaryOrigin
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...INITIAL_APP_STATE,
        activeOrder: { code: '#RR-999', stage: 2 },
      })
    );
    expect(loadPersistedState()).toEqual(INITIAL_APP_STATE);

    // Malformed cart element shape
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...INITIAL_APP_STATE,
        cart: [{ key: 'bad', itemId: 'x', unitPrice: 'NaN', qty: 1 }],
      })
    );
    expect(loadPersistedState()).toEqual(INITIAL_APP_STATE);
  });

  it('hydrates valid persisted state', () => {
    const custom = {
      ...INITIAL_APP_STATE,
      passport: { stamps: 9, freePourOvers: 1, edition: 5 },
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    expect(loadPersistedState().passport).toEqual({
      stamps: 9,
      freePourOvers: 1,
      edition: 5,
    });
  });
});
