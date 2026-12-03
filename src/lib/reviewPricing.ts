// Keep the candidate amounts isolated from the legacy checkout catalog.
export const REVIEW_PRICING_ENABLED = process.env.EXPO_PUBLIC_REVIEW_SUBSCRIPTION_PRICING === 'true';

const REVIEW_PRICES = {
  free: { monthly: 0, yearly: 0 },
  balanced: { monthly: 499, yearly: 3999 },
  family: { monthly: 899, yearly: 6999 },
} as const;

type Plan = keyof typeof REVIEW_PRICES;

export function getReviewSubscriptionPrice(plan: Plan, billing: 'monthly' | 'yearly') {
  return REVIEW_PRICES[plan][billing] / 100;
}

export function getReviewAnnualSavings(plan: Plan) {
  const { monthly, yearly } = REVIEW_PRICES[plan];
  return monthly === 0 ? 0 : Math.round(100 * (1 - yearly / (12 * monthly)));
}
