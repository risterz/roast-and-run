import {
  type CartItem,
  type MenuItem,
  type MilkOption,
  type PassportState,
  type SizeOption,
  TAX_RATE,
} from '../data/menu';

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function computeItemUnitPrice(
  item: MenuItem,
  size?: SizeOption,
  milk?: MilkOption
): number {
  let price = item.basePrice;

  if (size && item.sizes.length > 0) {
    const sizeChoice = item.sizes.find((s) => s.label === size);
    if (sizeChoice) {
      price += sizeChoice.priceDelta;
    }
  }

  if (milk && item.milks.length > 0) {
    const milkChoice = item.milks.find((m) => m.label === milk);
    if (milkChoice) {
      price += milkChoice.priceDelta;
    }
  }

  return Math.max(0, roundCents(price));
}

export function isDrinkEligibleForStamp(item: CartItem): boolean {
  return item.kind === 'drink' && !item.isFreeReward;
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  total: number;
  drinkStampsEarned: number;
  itemCount: number;
}

export function computeCartTotals(items: CartItem[]): CartTotals {
  let rawSubtotal = 0;
  let drinkStampsEarned = 0;
  let itemCount = 0;

  for (const item of items) {
    rawSubtotal += item.unitPrice * item.qty;
    itemCount += item.qty;
    if (isDrinkEligibleForStamp(item)) {
      drinkStampsEarned += item.qty;
    }
  }

  const subtotal = roundCents(rawSubtotal);
  const tax = roundCents(subtotal * TAX_RATE);
  const total = roundCents(subtotal + tax);

  return {
    subtotal,
    tax,
    total,
    drinkStampsEarned,
    itemCount,
  };
}

export function creditStamps(
  passport: PassportState,
  drinkCount: number
): PassportState {
  if (drinkCount <= 0) {
    return passport;
  }

  const combined = passport.stamps + drinkCount;
  const earnedRewards = Math.floor(combined / 10);
  const stamps = combined % 10;

  return {
    stamps,
    freePourOvers: passport.freePourOvers + earnedRewards,
    edition: passport.edition + earnedRewards,
  };
}
