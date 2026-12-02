import { describe, expect, it } from 'vitest';
import {
  FREE_POUROVER_ITEM,
  INITIAL_APP_STATE,
  MENU_ITEMS,
  PASTRY_ITEM,
} from '../data/menu';
import {
  computeCartTotals,
  computeItemUnitPrice,
  creditStamps,
} from './pricing';

describe('computeItemUnitPrice', () => {
  it('computes Iced Brown Sugar Cortado prices with size and milk deltas', () => {
    const cortado = MENU_ITEMS.find((m) => m.id === 'iced-brown-sugar-cortado')!;
    expect(computeItemUnitPrice(cortado, '12 oz', 'Oat')).toBe(6.35);
    expect(computeItemUnitPrice(cortado, '8 oz', 'Whole')).toBe(5.25);
    expect(computeItemUnitPrice(cortado, '16 oz', 'Almond')).toBe(7.1);
  });

  it('includes Oat milk at $0 for Honey Oat Flat White and charges Almond +$0.60', () => {
    const flatWhite = MENU_ITEMS.find((m) => m.id === 'honey-oat-flat-white')!;
    expect(flatWhite.supportsIce).toBe(false);
    expect(computeItemUnitPrice(flatWhite, '12 oz', 'Oat')).toBe(5.5);
    expect(computeItemUnitPrice(flatWhite, '12 oz', 'Whole')).toBe(5.5);
    expect(computeItemUnitPrice(flatWhite, '12 oz', 'Almond')).toBe(6.1);
  });

  it('ignores milk on non-dairy Yuzu Espresso Tonic and applies 16 oz upcharge', () => {
    const yuzu = MENU_ITEMS.find((m) => m.id === 'yuzu-espresso-tonic')!;
    expect(yuzu.milks.length).toBe(0);
    expect(computeItemUnitPrice(yuzu, '12 oz', undefined)).toBe(6.0);
    expect(computeItemUnitPrice(yuzu, '16 oz', undefined)).toBe(6.75);
  });

  it('applies Single -$0.75 and Double $0 for Single-Origin Double Espresso', () => {
    const esp = MENU_ITEMS.find((m) => m.id === 'single-origin-espresso')!;
    expect(esp.milks.length).toBe(0);
    expect(esp.supportsIce).toBe(false);
    expect(computeItemUnitPrice(esp, 'Single', undefined)).toBe(3.5);
    expect(computeItemUnitPrice(esp, 'Double', undefined)).toBe(4.25);
  });

  it('returns base price for pastries and $0 for free reward item', () => {
    expect(computeItemUnitPrice(PASTRY_ITEM)).toBe(4.5);
    expect(computeItemUnitPrice(FREE_POUROVER_ITEM)).toBe(0);
  });
});

describe('computeCartTotals', () => {
  it('matches exact FigCraft seeded cart totals ($10.85 subtotal, $0.92 tax, $11.77 total, +1 stamp)', () => {
    const totals = computeCartTotals(INITIAL_APP_STATE.cart);
    expect(totals.subtotal).toBe(10.85);
    expect(totals.tax).toBe(0.92);
    expect(totals.total).toBe(11.77);
    expect(totals.drinkStampsEarned).toBe(1);
    expect(totals.itemCount).toBe(2);
  });

  it('earns 0 stamps and adds $0 for free reward pour-over items', () => {
    const totals = computeCartTotals([
      {
        key: 'free-pourover',
        itemId: FREE_POUROVER_ITEM.id,
        name: FREE_POUROVER_ITEM.name,
        subtitle: 'Single-Origin · Passport Reward',
        image: FREE_POUROVER_ITEM.image,
        unitPrice: 0,
        qty: 1,
        kind: 'drink',
        isFreeReward: true,
        origin: FREE_POUROVER_ITEM.origin,
        tastingNotes: FREE_POUROVER_ITEM.tastingNotes,
      },
    ]);
    expect(totals.subtotal).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(0);
    expect(totals.drinkStampsEarned).toBe(0);
    expect(totals.itemCount).toBe(1);
  });
});

describe('creditStamps', () => {
  it('increments stamps without rollover when total stays below 10', () => {
    expect(creditStamps({ stamps: 7, freePourOvers: 0, edition: 4 }, 1)).toEqual({
      stamps: 8,
      freePourOvers: 0,
      edition: 4,
    });
  });

  it('rolls excess stamps past 10 into freePourOvers and increments edition', () => {
    expect(creditStamps({ stamps: 9, freePourOvers: 0, edition: 4 }, 3)).toEqual({
      stamps: 2,
      freePourOvers: 1,
      edition: 5,
    });
  });

  it('handles exact multiple of 10 rollover cleanly', () => {
    expect(creditStamps({ stamps: 8, freePourOvers: 0, edition: 4 }, 2)).toEqual({
      stamps: 0,
      freePourOvers: 1,
      edition: 5,
    });
  });

  it('returns identical passport when drinkCount is 0 or negative', () => {
    const start = { stamps: 7, freePourOvers: 1, edition: 4 };
    expect(creditStamps(start, 0)).toEqual(start);
    expect(creditStamps(start, -2)).toEqual(start);
  });
});
