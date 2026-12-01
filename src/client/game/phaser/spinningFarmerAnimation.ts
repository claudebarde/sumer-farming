import Phaser from "phaser";
import { prepareFarmerTexture } from "./farmerTexture";

const assets = import.meta.glob<string>("../../../assets/sprite_assets/pngs/v2/isometric-test/wool-workshop/spinning-frames/spin-*.png", { eager: true, query: "?url", import: "default" });
const frames = Object.entries(assets).sort(([a], [b]) => a.localeCompare(b))
  .map(([, url], index) => ({ key: `spinning-hands-${index}`, url }));

export const preloadSpinningFarmer = (scene: Phaser.Scene) => {
  frames.forEach(({ key, url }) => scene.load.image(`source-${key}`, url));
};

export const prepareSpinningFarmer = (scene: Phaser.Scene) => {
  const sources = frames.map(({ key }) => scene.textures.get(`source-${key}`).getSourceImage() as HTMLImageElement);
  // One crop for the entire sequence: hand movement must never change body scale.
  const bounds = { left: Infinity, top: Infinity, right: -1, bottom: -1 };
  for (const source of sources) {
    const canvas = document.createElement("canvas");
    canvas.width = source.width; canvas.height = source.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(source, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3]! <= 16) continue;
      bounds.left = Math.min(bounds.left, x); bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y); bounds.bottom = Math.max(bounds.bottom, y);
    }
  }
  sources.forEach((source, index) => {
    const key = frames[index]!.key;
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, prepareFarmerTexture(source, undefined, bounds))
      ?.setFilter(Phaser.Textures.FilterMode.LINEAR);
  });
};

/** Three-second out-and-back drafting motion, slowing at either end. */
export const spinningFarmerFrame = (elapsedMs: number, reducedMotion: boolean): string => {
  if (reducedMotion || frames.length === 0) return "spinning-farmer";
  const amount = (1 - Math.cos((elapsedMs % 3000) / 3000 * Math.PI * 2)) / 2;
  return frames[Math.round(amount * (frames.length - 1))]!.key;
};
