import type { FarmSnapshot } from "../../schemas/farm";
import { estateAttention } from "../../game-core/farm/estateAttention";
import styles from "../styles/AttentionBadge.module.scss";

/** Counts the grouped actions shown in Needs attention, not individual fields. */
export default function AttentionBadge({ snapshot, now }: { snapshot: FarmSnapshot | null; now: number }) {
  const count = snapshot ? estateAttention(snapshot, now).length : 0;
  return count > 0 ? <span className={styles.badge} aria-label={`${count} ${count === 1 ? "action needs" : "actions need"} attention`}>{count}</span> : null;
}
