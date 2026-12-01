import Phaser from "phaser";
import { prepareFarmerTexture } from "./farmerTexture";
import grassUrl from "../../../assets/sprite_assets/pngs/v2/isometric-test/sheep/sheep-pen-grass.png";

export const SHEEP_PEN_GRASS_TEXTURE = "sheep-pen-grass";

const assets = import.meta.glob<string>(["../../../assets/sprite_assets/pngs/v2/isometric-test/sheep/sheep-adult-animations/*.png", "../../../assets/sprite_assets/pngs/v2/isometric-test/sheep/sheep-lamb-animations/*.png", "../../../assets/sprite_assets/pngs/v2/isometric-test/sheep/sheep-shorn-animations/*.png"], { eager: true, query: "?url", import: "default" });
const frames = Object.entries(assets).map(([path, url]) => ({ key: path.split("/").at(-1)!.replace(".png", ""), url }));
export const preloadSheepTextures = (scene: Phaser.Scene) => {
  scene.load.image(SHEEP_PEN_GRASS_TEXTURE, grassUrl);
  frames.forEach(({ key, url }) => scene.load.image(`source-${key}`, url));
};
export const sheepFrame = (age: "adult" | "lamb" | "shorn", kind: string, index: number) => `sheep-${age}-${kind}-${String(index + 1).padStart(2, "0")}`;

/** Shared production textures for lamb, woolly and shorn sheep. */
export const prepareSheepTextures = (scene: Phaser.Scene) => {
  for (const { key } of frames) if (!scene.textures.exists(key)) {
    const source = scene.textures.get(`source-${key}`).getSourceImage() as HTMLImageElement;
    scene.textures.addCanvas(key, prepareFarmerTexture(source, undefined,
      { left: 0, top: 0, right: source.width - 1, bottom: source.height - 1 }))?.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
};
