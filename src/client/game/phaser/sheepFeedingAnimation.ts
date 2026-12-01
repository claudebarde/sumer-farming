import type Phaser from "phaser";
import type { Livestock } from "../../../game-data/livestock";
import { farmerPlantTexture, FARMER_PLANT_CYCLE, FARMER_PLANT_FRAME_MS } from "./farmerPlant";


/** Sample the saved stop, including a reload halfway through it. */
export const feedingWorkElapsed = (feeding: NonNullable<Livestock["feeding"]>, now: number): number | null => {
  const arrivesAt = feeding.startedAt + (feeding.path.length - 1) * feeding.stepMs;
  return now >= arrivesAt && now < feeding.completesAt ? now - arrivesAt : null;
};

/** Presentation only: render the real worker without advancing the feeding job. */
export const createSheepFeedingAnimation = (scene: Phaser.Scene) => {
  const straw = scene.add.graphics();
  return {
    clear() { straw.clear(); },
    render(actor: Phaser.GameObjects.Image, p: { x: number; y: number }, direction: number, elapsed: number, reduced: boolean) {
      const animationTime = reduced ? 0 : elapsed;
      const cycle = animationTime % (FARMER_PLANT_CYCLE.length * FARMER_PLANT_FRAME_MS);
      actor.setVisible(true).setPosition(p.x, p.y).setFlipX(direction < 0).setDepth(p.y + 1)
        .setTexture(farmerPlantTexture(animationTime)).setDisplaySize(64, 64);
      straw.clear().setDepth(p.y + 2);
      // A small tuft at the extended palm, followed by short drifting strands.
      const release = reduced ? -1 : (cycle - 2 * FARMER_PLANT_FRAME_MS) / 580;
      if (release < 0 || release > 1) return;
      const t = reduced ? 0 : release;
      for (let i = 0; i < 7; i++) {
        const x = p.x + direction * (17 + t * (5 + i * .6)) + Math.sin(t * 4 + i) * t * 2;
        const y = p.y - 23 + (i % 3 - 1) * 1.5 + t * t * 17;
        const angle = -.7 + i * .24 + t * .5;
        const length = 5 + i % 3;
        const dx = Math.cos(angle) * length * direction, dy = Math.sin(angle) * length;
        straw.lineStyle(1.8, 0x99702e, 1 - t * .7).lineBetween(x, y, x + dx, y + dy);
        straw.lineStyle(.8, 0xe3bf69, 1 - t * .7).lineBetween(x, y - .4, x + dx, y + dy - .4);
      }
    },
    destroy() { straw.destroy(); }
  };
};
