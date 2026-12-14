/**
 * LinkDR's public price list (linkdr.com/pricing): one price per link by the
 * publisher's Domain Rating, each tier with an enforced organic-traffic floor.
 * Orders in the data files carry their own totals; this is the reference the
 * pricing chart draws.
 */

export interface LinkdrTier {
  tier: string;
  unitUsd: number;
  /** Minimum monthly organic visits a publisher must have to qualify. */
  trafficFloor: string;
}

export const LINKDR_TIERS: LinkdrTier[] = [
  { tier: "DR 30+", unitUsd: 180, trafficFloor: "1,000+" },
  { tier: "DR 40+", unitUsd: 290, trafficFloor: "1,000+" },
  { tier: "DR 50+", unitUsd: 400, trafficFloor: "2,000+" },
  { tier: "DR 60+", unitUsd: 520, trafficFloor: "5,000+" },
];

export const LINKDR_MONTHLY_DISCOUNT_PCT = 5;
export const LINKDR_URL = "https://linkdr.com";
