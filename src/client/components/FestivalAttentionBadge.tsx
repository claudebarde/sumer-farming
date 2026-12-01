import styles from "../styles/AttentionBadge.module.scss";

import { needsFestivalRegistration, type FestivalRegistrationStatus } from "../../game-core/farm/festivalAttention";

/** Unknown registration state must not create a misleading notification. */
export default function FestivalAttentionBadge({ status, now }: {
  status: FestivalRegistrationStatus | null;
  now: number;
}) {
  return needsFestivalRegistration(status, now)
    ? <span className={styles.badge} aria-label="1 festival open for registration">1</span>
    : null;
}
