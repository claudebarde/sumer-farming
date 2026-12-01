import { useState } from "react";
import { useFestival } from "./useFestival";
import { submitFestival } from "../api/festival";
import { fetchDevelopmentFarm } from "../api/developmentPlayer";
import { farmStore } from "../stores/farmStore";
import { festivalOccurrence, FESTIVAL_OFFERING } from "../../game-data/festivals";
import actions from "../styles/BuildingActionButton.module.scss";
import { Dialog } from "radix-ui";
import { Cross2Icon } from "@radix-ui/react-icons";
import BuildingActionIcon from "./BuildingActionIcon";
import RulesLink from "./RulesLink";
import common from "../styles/GameCanvas.module.scss";
import styles from "../styles/FestivalDialog.module.scss";

const offerings = [
  { key: "bread", name: "Bread", quantity: 6 },
  { key: "beer", name: "Beer", quantity: 6 },
  { key: "dates", name: "Date baskets", quantity: 4 }
] as const;
const localDate = (timestamp: number) => new Intl.DateTimeFormat(undefined, {
  weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short"
}).format(timestamp);

/** Saved festival registration and upcoming/active information. */
export default function FestivalDialog({ stock, contributor, onOpenChange, farmId, now }: {
  farmId: string; now: number;
  stock: Readonly<Record<"bread" | "beer" | "dates", number>>;
  contributor: boolean; onOpenChange: (open: boolean) => void;
}) {
  const festival = useFestival(farmId);
  const status = festival?.status;
  const serverNow = now + (festival?.offset ?? 0);
  const occurrence = status ?? festivalOccurrence(serverNow);
  const registrationOpen = serverNow >= occurrence.opensAt && serverNow < occurrence.closesAt;
  const active = serverNow >= occurrence.startsAt && serverNow < occurrence.endsAt;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const enough = offerings.every(item => stock[item.key] >= FESTIVAL_OFFERING[item.key]);
  const register = async () => {
    if (pending || !status) return;
    setPending(true); setError(null);
    try { await submitFestival(status.opensAt); void fetchDevelopmentFarm().then(snapshot => farmStore.getState().setReady(snapshot)).catch(() => undefined); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Please retry registration."); }
    finally { setPending(false); }
  };
  return <Dialog.Root open onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className={common["market-dialog-overlay"]} />
      <Dialog.Content className={`${common["market-dialog-content"]} ${styles.dialog}`}>
        <header className={common["market-dialog-header"]}>
          <Dialog.Title className={styles.title}><BuildingActionIcon kind="barley" />Festival of growth</Dialog.Title>
          <RulesLink section="ziggurat" />
          <Dialog.Close asChild><button className={common["market-dialog-close"]} aria-label="Close festival"><Cross2Icon /></button></Dialog.Close>
        </header>
        <div className={`${common["market-dialog-body"]} ${styles.body}`}>
          <Dialog.Description className={styles.preview}>{active ? "Festival of growth is underway." : status?.registered ? "You’re registered for the festival." : "Prepare your offering for the next festival."}</Dialog.Description>
          <div className={styles.summary}>
            <div><strong>Registration opens on</strong><p>{localDate(occurrence.opensAt)}</p></div>
            <div><strong>Festival begins on</strong><p>{localDate(occurrence.startsAt)}</p></div>
          </div>
          <div className={styles.benefit}>
            <BuildingActionIcon kind="barley" /><BuildingActionIcon kind="sesame" />
            <div><strong>25% faster crop growth</strong><p>For 24 hours</p></div>
          </div>
          <section>
            <h3>Required offering</h3>
            <div className={styles.offerings}>{offerings.map(item => <div key={item.key} className={styles.offering} data-insufficient={stock[item.key] < item.quantity}>
              <BuildingActionIcon kind={item.key} />
              <strong>{item.quantity} {item.name}</strong>
              <progress className={styles.stockProgress} max={item.quantity}
                value={Math.min(stock[item.key], item.quantity)}
                aria-label={`${item.name} available for offering`}
                aria-valuetext={`${stock[item.key]} available, ${item.quantity} required`} />
              <small>{Math.min(stock[item.key], item.quantity)}/{item.quantity}</small>
            </div>)}</div>
          </section>
          <div className={styles.reward}><strong>+{status?.points ?? (contributor ? 136 : 124)} points</strong>{contributor && <small>Includes 10% bonus for helping build the ziggurat</small>}</div>
          {active && <p>{status?.registered ? "Your lyre musician is visiting your estate." : "You did not register for this festival."} Ends {localDate(occurrence.endsAt)}.</p>}
          {registrationOpen && !status?.registered && <button className={actions.button} disabled={!status?.eligible || !enough || pending} onClick={() => void register()}>
            {pending ? "Registering…" : !status?.eligible ? "Level 12 and completed ziggurat required" : !enough ? "Not enough offerings" : "Contribute & register"}
          </button>}
          {error && <p role="alert">{error}</p>}
          <div className={styles.schedule}>
            <p>Registration stays open for 48 hours. Submit the full offering together.</p>
            <p>Level 12 required. Festival participation is reserved for registered players.</p>
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
