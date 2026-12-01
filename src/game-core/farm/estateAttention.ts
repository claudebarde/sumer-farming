import type { FarmSnapshot } from "../../schemas/farm";
import { BARLEY_CLEARING_MS, BARLEY_WITHERING_MS, barleyHasExpired, barleyHarvestYield } from "./barleyDecay";
import { CROP_DEFINITIONS } from "../../game-data/crops";
import { FEED_GRACE_MS } from "../../game-data/livestock";

export type AttentionRow = Readonly<{
  id: string;
  resource: "barley" | "sesame" | "dates" | "sheep" | "bread" | "beer" | "oil" | "yarn" | "flour" | "brewersGroats";
  label: string;
  count: number;
  unit?: string;
  timer?: Readonly<{ label: string; endsAt: number; duration: number }>;
}>;
type AttentionState = Pick<FarmSnapshot, "crops"> & {
  farm: Pick<FarmSnapshot["farm"], "production"> & Partial<Pick<FarmSnapshot["farm"], "millGoods">>;
};

/** Read-only reminders sampled from saved timelines, including between server refreshes. */
export function estateAttention(snapshot: AttentionState, now: number): readonly AttentionRow[] {
  const production = snapshot.farm.production;
  const reserved = new Set([production.cropWork, ...(production.cropWorkQueue ?? [])]
    .filter(job => job && !job.settled).map(job => job!.cropId));
  const groups = new Map<string, AttentionRow>();
  for (const crop of snapshot.crops) {
    const ripeAt = Date.parse(crop.growthCompletesAt);
    if (ripeAt > now || crop.harvestStartedAt || reserved.has(crop.id) || barleyHasExpired(crop, now)) continue;
    if (crop.cropKey !== "barley" && crop.cropKey !== "sesame" && crop.cropKey !== "datePalm") continue;
    const withered = crop.cropKey === "barley" && crop.decayEligible && now >= ripeAt + BARLEY_WITHERING_MS;
    const id = `${crop.cropKey}-${withered ? "withered" : "ripe"}`;
    const timer = crop.cropKey === "barley" && crop.decayEligible ? {
      label: withered ? "Clears in" : "Withers in",
      endsAt: ripeAt + (withered ? BARLEY_CLEARING_MS : BARLEY_WITHERING_MS),
      duration: withered ? BARLEY_CLEARING_MS - BARLEY_WITHERING_MS : BARLEY_WITHERING_MS
    } : undefined;
    const previous = groups.get(id);
    groups.set(id, {
      id, resource: crop.cropKey === "datePalm" ? "dates" : crop.cropKey,
      label: withered ? "Harvest withered barley" : `Harvest ${crop.cropKey === "datePalm" ? "dates" : crop.cropKey}`,
      count: (previous?.count ?? 0) + (crop.cropKey === "barley" ? barleyHarvestYield(crop, now) : CROP_DEFINITIONS[crop.cropKey].harvestYield),
      unit: crop.cropKey === "datePalm" ? "baskets" : "units",
      timer: previous?.timer && timer && previous.timer.endsAt < timer.endsAt ? previous.timer : timer
    });
  }
  // Pending piles contain only uncollected output; farmer/porter deliveries
  // have already removed their load, so do not count it again here.
  const products = {
    bread: { label: "Collect bread", unit: "bread" },
    beer: { label: "Collect beer", unit: "jars" },
    oil: { label: "Collect oil", unit: "jars" },
    yarn: { label: "Collect yarn", unit: "bundles" },
    flour: { label: "Collect flour", unit: "bags" },
    brewersGroats: { label: "Collect groats", unit: "bags" }
  } as const;
  const addOutput = (resource: keyof typeof products, quantity: number) => {
    if (quantity <= 0) return;
    const id = `collect-${resource}`;
    groups.set(id, { id, resource, ...products[resource], count: (groups.get(id)?.count ?? 0) + quantity });
  };
  for (const pile of Object.values(production.pending)) addOutput(pile.itemKey, pile.quantity);
  for (const bags of Object.values(snapshot.farm.millGoods?.pending ?? {})) {
    addOutput("flour", bags.flour);
    addOutput("brewersGroats", bags.brewersGroats);
  }
  const livestock = production.livestock;
  if (livestock && !(livestock.feeding && livestock.feeding.completesAt > now)) {
    const hungry = livestock.animals.filter(animal => animal.arrivesAt <= now &&
      (animal.care?.needsFeedAt ?? animal.arrivesAt) <= now &&
      (animal.care?.needsFeedAt ?? animal.arrivesAt) + FEED_GRACE_MS > now);
    if (hungry.length) groups.set("feed", {
      id: "feed", resource: "sheep", label: "Feed flock", count: hungry.length,
      timer: { label: "Feed within", endsAt: Math.min(...hungry.map(a => (a.care?.needsFeedAt ?? a.arrivesAt) + FEED_GRACE_MS)), duration: FEED_GRACE_MS }
    });
  }
  return [...groups.values()].sort((a, b) => (a.timer?.endsAt ?? Infinity) - (b.timer?.endsAt ?? Infinity) || a.label.localeCompare(b.label));
}
