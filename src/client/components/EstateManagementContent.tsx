import AttentionBadge from "./AttentionBadge";
import attentionStyles from "../styles/AttentionBadge.module.scss";
import woolImage from "../../assets/sprite_assets/pngs/v2/isometric-test/sheep/wool-bundle.png";
import yarnImage from "../../assets/sprite_assets/pngs/v2/isometric-test/wool-workshop/yarn-bundle.png";
import EstateAttention from "./EstateAttention";
import sesameImage from "../../assets/sprite_assets/pngs/v2/isometric-test/sesame/sesame-basket-isometric.png";
import emptyJarImage from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/jar-empty-single.png";
import brewingJarImage from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/brewery-left-bottom-jar.png";
import bakingToolsImage from "../../assets/sprite_assets/pngs/wooden-baking-tools.webp";
import type { ReactNode } from "react";
import { Dialog, Tabs } from "radix-ui";
import { Cross2Icon } from "@radix-ui/react-icons";
import type { FarmLoadState } from "../stores/farmStore";
import FarmerPanel from "./FarmerPanel";
import PorterPanel from "./PorterPanel";
import { FARM_SPRITES } from "../../assets/farmSprites";
import styles from "../styles/GameCanvas.module.scss";
import oilImage from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/jar-oil-single.png";
import flourBagsImage from "../../assets/sprite_assets/pngs/v2/isometric-test/mill-active/mill-flour-bags-isometric.webp";
import groatsImage from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/brewers-groats-icon.webp";
import shekelsImage from "../../assets/sprite_assets/pngs/shekels.webp";
import barleyImage from "../../assets/sprite_assets/pngs/wheat-sheaf.webp";
import breadBasketImage from "../../assets/sprite_assets/pngs/v2/isometric-test/bread-oven-active/bread-basket-isometric.webp";
import beerJarsImage from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/jar-beer-single.png";
import fishImage from "../../assets/sprite_assets/pngs/fish.webp";
import datesImage from "../../assets/sprite_assets/pngs/v2/isometric-test/date-palms/baskets-dates.webp";
import reedImage from "../../assets/sprite_assets/pngs/reed-bundle.webp";
import clayImage from "../../assets/sprite_assets/pngs/brick-pile.webp";
import { estateEmptyJars } from "../../game-core/farm/estateEmptyJars";

/** Shared drawer contents; each renderer supplies its own building placement entry. */
export default function EstateManagementContent({ farmState, storageClock, manageTab, setManageTab, buildContent, decorationsContent, marketRoad }: {
  farmState: FarmLoadState; storageClock: number; manageTab: string;
  setManageTab: (tab: string) => void; buildContent: ReactNode;
  decorationsContent?: ReactNode;
  marketRoad?: { column: number; row: number };
}) {
  const snapshot = farmState.type === "ready" ? farmState.snapshot : null;
  const farmLevel = snapshot?.farm.progression?.level ?? 1;
  const quantity = (key: string) => snapshot?.inventory.find(item => item.itemKey === key)?.quantity ?? 0;
  const availableVessels = quantity("brewingVessels"), availableEmptyBeerJars = snapshot ? estateEmptyJars(snapshot) : 0, availableBakingTools = quantity("bakingTools");
  const totalBarley = quantity("barley") + (snapshot?.buildings.filter(building =>
    (building.type === "granary" || building.type === "warehouse") && Date.parse(building.completesAt) <= storageClock
  ).reduce((sum, building) => sum + building.storedBarley, 0) ?? 0);
  return (
        <Dialog.Portal>
          <Dialog.Overlay className={styles["manage-dialog-overlay"]} />
          <Dialog.Content className={`${styles["manage-dialog-content"]} ${styles["estate-dialog-content"]}`}>
            <Dialog.Title>Manage estate</Dialog.Title>
            <Dialog.Description>
              Review your resources and plan improvements to the farm.
            </Dialog.Description>
            <Tabs.Root value={manageTab} onValueChange={setManageTab} className={styles["manage-tabs"]}>
              <Tabs.List
                className={styles["manage-tabs-list"]}
                aria-label="Estate management sections"
              >
                <Tabs.Trigger
                  className={styles["manage-tabs-trigger"]}
                  value="build"
                >
                  Build
                </Tabs.Trigger>
                <Tabs.Trigger
                  className={`${styles["manage-tabs-trigger"]} ${attentionStyles.host}`}
                  value="resources"
                >
                  Resources
                  <AttentionBadge snapshot={snapshot} now={storageClock} />
                </Tabs.Trigger>
                <Tabs.Trigger
                  className={styles["manage-tabs-trigger"]}
                  value="farmer"
                >
                  Farmer
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content
                className={styles["manage-tabs-content"]}
                value="build"
              >
                {buildContent}
                {farmState.type === "ready" && <PorterPanel
                  marketRoad={marketRoad}
                  snapshot={farmState.snapshot}
                  now={storageClock}
                />}
                {decorationsContent}
              </Tabs.Content>

              <Tabs.Content
                className={styles["manage-tabs-content"]}
                value="resources"
              >
                {snapshot && <EstateAttention snapshot={snapshot} now={storageClock} />}
                <h2>Resources</h2>
                {farmState.type === "ready" ? (
                  <div className={styles["resource-sections"]}>
                    <section>
                      <dl className={styles["resource-list"]}>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img src={barleyImage} alt="" width={32} height={32} draggable={false} />
                            Barley
                          </dt>
                          <dd>{totalBarley}</dd>
                        </div>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img
                              src={shekelsImage}
                              alt=""
                              width={32}
                              height={32}
                              draggable={false}
                            />
                            Shekels
                          </dt>
                          <dd>{farmState.snapshot.player.shekelBalance}</dd>
                        </div>
                      </dl>
                    </section>

                    {farmLevel >= 12 && <section><h3>Wool and yarn</h3><dl className={styles["resource-list"]}>{([{key:"wool", label:"Wool", image:woolImage},{key:"yarn",label:"Yarn",image:yarnImage}] as const).map(item => <div key={item.key}><dt className={styles["resource-title"]}><img src={item.image} alt="" width={32} height={32} />{item.label}</dt><dd>{farmState.snapshot.inventory.find(i=>i.itemKey===item.key)?.quantity ?? 0}</dd></div>)}</dl></section>}
                    <section>
                      <h3>Processed grain</h3>
                      <dl className={styles["resource-list"]}>
                        <div>
                          <dt className={styles["resource-title"]}><img src={groatsImage} alt="" width={32} height={32} draggable={false} />Brewer's Groats</dt>
                          <dd>
                            {farmState.snapshot.inventory.find(
                              i => i.itemKey === "brewersGroats"
                            )?.quantity ?? 0}
                          </dd>
                        </div>
                        <div>
                          <dt className={styles["resource-title"]}><img src={flourBagsImage} alt="" width={32} height={32} draggable={false} />Flour</dt>
                          <dd>
                            {farmState.snapshot.inventory.find(
                              i => i.itemKey === "flour"
                            )?.quantity ?? 0}
                          </dd>
                        </div>
                      </dl>
                    </section>
                    <section>
                      <h3>Food and drink</h3>
                      <dl className={styles["resource-list"]}>
                        {(
                          [
                            {
                              key: "bread",
                              label: "Bread",
                              image: breadBasketImage
                            },
                            {
                              key: "beer",
                              label: "Beer",
                              image: beerJarsImage
                            },
                            { key: "fish", label: "Fish", image: fishImage },
                            ...(farmLevel >= 10 ? [{ key: "sesame" as const, label: "Sesame", image: sesameImage }] : []),
                            ...(farmLevel >= 10 ? [{ key: "oil" as const, label: "Sesame oil", image: oilImage }] : []),
                            ...(farmLevel >= 9
                              ? [
                                  {
                                    key: "dates" as const,
                                    label: "Baskets of dates",
                                    image: datesImage
                                  }
                                ]
                              : [])
                          ] as const
                        ).slice().sort((a, b) => a.label.localeCompare(b.label, "en")).map(item => (
                          <div key={item.key}>
                            <dt className={styles["resource-title"]}>
                              <img
                                src={item.image}
                                alt=""
                                width={32}
                                height={32}
                                draggable={false}
                              />
                              {item.label}
                            </dt>
                            <dd>
                              {farmState.snapshot.inventory.find(
                                entry => entry.itemKey === item.key
                              )?.quantity ?? 0}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                    <section>
                      <h3>Equipment</h3>
                      <dl className={styles["resource-list"]}>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img src={bakingToolsImage} alt="" width={32} height={32} draggable={false} />
                            Baking tools
                          </dt>
                          <dd>{availableBakingTools}</dd>
                        </div>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img src={brewingJarImage} alt="" width={32} height={32} draggable={false} />
                            Brewing jars
                          </dt>
                          <dd>{availableVessels}</dd>
                        </div>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img src={emptyJarImage} alt="" width={32} height={32} draggable={false} />
                            Empty jars
                          </dt>
                          <dd>{availableEmptyBeerJars}</dd>
                        </div>
                      </dl>
                    </section>
                    <section>
                      <h3>Animals</h3>
                      <dl className={styles["resource-list"]}>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img
                              src={FARM_SPRITES.donkey}
                              alt=""
                              width={32}
                              height={32}
                              draggable={false}
                            />
                            Mill donkey
                          </dt>
                          <dd>
                            {farmState.snapshot.inventory.find(
                              item => item.itemKey === "donkey"
                            )?.quantity ?? 0}
                          </dd>
                        </div>
                      </dl>
                    </section>
                    <section>
                      <h3>Building materials</h3>
                      <dl className={styles["resource-list"]}>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img
                              src={clayImage}
                              alt=""
                              width={32}
                              height={32}
                              draggable={false}
                            />
                            Clay
                          </dt>
                          <dd>
                            {farmState.snapshot.inventory.find(
                              i => i.itemKey === "clay"
                            )?.quantity ?? 0}
                          </dd>
                        </div>
                        <div>
                          <dt className={styles["resource-title"]}>
                            <img
                              src={reedImage}
                              alt=""
                              width={32}
                              height={32}
                              draggable={false}
                            />
                            Reed
                          </dt>
                          <dd>
                            {farmState.snapshot.inventory.find(
                              i => i.itemKey === "reed"
                            )?.quantity ?? 0}
                          </dd>
                        </div>
                      </dl>
                    </section>
                  </div>
                ) : (
                  <p>Farm resources are loading…</p>
                )}
              </Tabs.Content>
              <Tabs.Content
                className={styles["manage-tabs-content"]}
                value="farmer"
              >
                {farmState.type === "ready" ? (
                  <>
                    <FarmerPanel
                      snapshot={farmState.snapshot}
                      now={storageClock}
                    />
                  </>
                ) : (
                  <p>Farmer information is loading…</p>
                )}
              </Tabs.Content>
            </Tabs.Root>
            <Dialog.Close asChild>
              <button
                className={styles["manage-dialog-close"]}
                aria-label="Close estate management"
              >
                <Cross2Icon />
              </button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
  );
}
