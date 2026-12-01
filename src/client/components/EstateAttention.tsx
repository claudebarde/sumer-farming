import bread from "../../assets/sprite_assets/pngs/v2/isometric-test/bread-oven-active/bread-basket-isometric.webp";
import beer from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/jar-beer-single.png";
import oil from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/jar-oil-single.png";
import yarn from "../../assets/sprite_assets/pngs/v2/isometric-test/wool-workshop/yarn-bundle.png";
import flour from "../../assets/sprite_assets/pngs/v2/isometric-test/mill-active/mill-flour-bags-isometric.webp";
import brewersGroats from "../../assets/sprite_assets/pngs/v2/isometric-test/brewery/brewers-groats-icon.webp";
import type { FarmSnapshot } from "../../schemas/farm";
import { estateAttention } from "../../game-core/farm/estateAttention";
import { minuteCountdownLabel } from "./countdownLabel";
import barley from "../../assets/sprite_assets/pngs/wheat-sheaf.webp";
import sesame from "../../assets/sprite_assets/pngs/v2/isometric-test/sesame/sesame-basket-isometric.png";
import dates from "../../assets/sprite_assets/pngs/v2/isometric-test/date-palms/baskets-dates.webp";
import sheep from "../../assets/sprite_assets/pngs/v2/isometric-test/sheep/sheep-adult-idle-test.png";
import styles from "../styles/EstateAttention.module.scss";
import progress from "../styles/ProductionProgress.module.scss";

const icons = { barley, sesame, dates, sheep, bread, beer, oil, yarn, flour, brewersGroats };
export default function EstateAttention({ snapshot, now }: { snapshot: FarmSnapshot; now: number }) {
  const rows = estateAttention(snapshot, now);
  return <section className={styles.section} aria-label="Needs attention">
    <h2>Needs attention</h2>
    {rows.length === 0 ? <p>Nothing needs attention.</p> : <table className={styles.table}>
      <thead className={styles.srOnly}><tr><th>Activity</th><th>Count</th><th>Time remaining (earliest deadline)</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        <th scope="row"><span className={styles.activity}><img src={icons[row.resource]} alt="" draggable={false} />{row.label}</span></th>
        <td>{row.count} {row.unit ? (row.count === 1 && row.unit.endsWith("s") ? row.unit.slice(0, -1) : row.unit) : row.resource === "sheep" ? (row.count === 1 ? "animal" : "animals") : row.resource === "dates" ? (row.count === 1 ? "palm" : "palms") : (row.count === 1 ? "field" : "fields")}</td>
        <td>{row.timer ? <div className={progress.progress}>
          <span className={styles.countdown}>{row.timer.label} {minuteCountdownLabel((row.timer.endsAt - now) / 60_000)}</span>
          <progress max={row.timer.duration} value={Math.max(0, row.timer.endsAt - now)} aria-label={`${row.label}: time remaining until earliest deadline`} />
        </div> : <span>Ready</span>}</td>
      </tr>)}</tbody>
    </table>}
  </section>;
}
