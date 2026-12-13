import { Skyline } from "./RecapCitySlide";
import { noBreak } from "./profile";
import { Props } from "./ShowSet";
import styles from "./new-year.module.css";

export default function FarewellSlide({ name, index, active = false }: { name: string; index?: number; active?: boolean }) {
  return <section className={styles.slide} data-variant="call" data-index={index}>
    <i className={styles.drapeSide} aria-hidden="true" />
    <i className={styles.drapeSide} data-right aria-hidden="true" />
    <div className={styles.slideCard}>
      <strong className={styles.farewellTitle}>Баярлалаа, {noBreak(name)}!</strong>
      <p className={styles.farewellNote}>Ирэх жил дахин уулзацгаая ✦</p>
      <Props />
    </div>
    <Skyline n={index === undefined ? 5 : index + 1} growing={index !== undefined} active={active} />
  </section>;
}
