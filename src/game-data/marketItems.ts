import { z } from "zod";

import type { InventoryItemKey } from "./inventoryItems";

export const marketItemKeys = [
  "barley", "brewingVessels", "bakingTools", "emptyBeerJar", "beer", "bread", "flour", "brewersGroats", "donkey", "dates", "sesame", "oil", "wool", "yarn", "butcherTools"
] as const satisfies readonly InventoryItemKey[];

export const MarketItemKeySchema = z.enum(marketItemKeys);

export type MarketItemKey = z.infer<typeof MarketItemKeySchema>;

const PROCESSED_FOOD_PRICE = 5;

export const MARKET_ITEM_DEFINITIONS = {
  butcherTools: { label: "Butcher tools", storage: { type: "estate_inventory" }, npcMarket: { canBuy: true, canSell: false, buyPrice: 20, sellPrice: 1 }, playerMarket: { canCreateSellOrder: false } },
  wool: { label: "Wool", storage: { type: "estate_inventory" }, npcMarket: { canBuy: true, canSell: true, buyPrice: 6, sellPrice: 3 }, playerMarket: { canCreateSellOrder: true } },
  yarn: { label: "Yarn", storage: { type: "estate_inventory" }, npcMarket: { canBuy: true, canSell: true, buyPrice: 12, sellPrice: 8 }, playerMarket: { canCreateSellOrder: true } },
  oil: {
    label: "Oil", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 8, sellPrice: 8 },
    playerMarket: { canCreateSellOrder: false }
  },
  sesame: {
    label: "Sesame", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 3, sellPrice: 1 },
    playerMarket: { canCreateSellOrder: false }
  },
  dates: {
    label: "Dates", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 5, sellPrice: 2 },
    playerMarket: { canCreateSellOrder: true }
  },
  donkey: {
    label: "Mill donkey", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: false, buyPrice: 30, sellPrice: 1 },
    playerMarket: { canCreateSellOrder: false }
  },
  flour: {
    label: "Flour", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 4, sellPrice: 3 },
    playerMarket: { canCreateSellOrder: true }
  },
  brewersGroats: {
    label: "Brewer's Groats", storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 4, sellPrice: 3 },
    playerMarket: { canCreateSellOrder: true }
  },
  bakingTools: {
    label: "Baking tools",
    storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: false, buyPrice: 6, sellPrice: 1 },
    playerMarket: { canCreateSellOrder: false }
  },
  bread: {
    label: "Bread",
    storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: PROCESSED_FOOD_PRICE, sellPrice: PROCESSED_FOOD_PRICE },
    playerMarket: { canCreateSellOrder: true }
  },
  beer: {
    label: "Beer",
    storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: true, buyPrice: 8, sellPrice: 8 },
    playerMarket: { canCreateSellOrder: true }
  },
  emptyBeerJar: {
    label: "Empty jars",
    storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: false, buyPrice: 2, sellPrice: 1 },
    playerMarket: { canCreateSellOrder: false }
  },
  brewingVessels: {
    // Keep the persisted item key stable for existing inventories and trade records.
    label: "Brewing jars",
    storage: { type: "estate_inventory" },
    npcMarket: { canBuy: true, canSell: false, buyPrice: 6, sellPrice: 1 },
    playerMarket: { canCreateSellOrder: false }
  },
  barley: {
    label: "Barley",
    storage: { type: "barley_storage" },
    npcMarket: {
      canBuy: true,
      canSell: true,
      buyPrice: 2,
      sellPrice: 1
    },
    playerMarket: {
      canCreateSellOrder: true
    }
  }
} as const satisfies Record<
  MarketItemKey,
  {
    readonly label: string;
    readonly storage: { readonly type: "barley_storage" | "estate_inventory" };
    readonly npcMarket: {
      readonly canBuy: boolean;
      readonly canSell: boolean;
      readonly buyPrice: number;
      readonly sellPrice: number;
    };
    readonly playerMarket: {
      readonly canCreateSellOrder: boolean;
    };
  }
>;
