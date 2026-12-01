import pointsIcon from "../../assets/sprite_assets/pngs/v2/isometric-test/icons/points-tokens-icon.png";
import styles from "../styles/IsometricTest.module.scss";

export default function PointsBalance({ amount }: { readonly amount: number }) {
  return <div className={styles.shekelBalance} aria-label={`${amount.toLocaleString()} points`}>
    <img src={pointsIcon} width={36} height={36} alt="" draggable={false} />
    <span>{amount.toLocaleString()}</span>
  </div>;
}
