import Link from "next/link";
import type { FestivePhase } from "@/lib/festive-season";
import styles from "./festive-hero.module.css";

const editions = {
  christmas: {
    title: ["Christmas", "under the", "palm trees."],
    artwork: "ella-christmas",
    alt: "Christmas lights on Ella’s Nine Arch Bridge beside a decorated tree and a coconut palm, painted in watercolour.",
    copy: "Wake up to waves on the south coast. Spend a cool evening among the tea gardens of Ella.",
    caption: "Christmas in the hills",
  },
  newyear: {
    title: ["Start the", "new year in", "Sri Lanka."],
    artwork: "ella-new-year",
    alt: "A watercolour of New Year fireworks over Ella’s Nine Arch Bridge, with glowing lanterns in the palms.",
    copy: "Wake up to mist over the tea fields in Ella. Take the long way down to the beaches of Galle.",
    caption: "New Year in the hills",
  },
} as const;

export function FestiveHero({ phase }: { phase: FestivePhase }) {
  const { title, artwork, alt, copy, caption } = editions[phase];
  return (
    <section className={`shell ${styles.hero}`}>
      <div className={styles.heading}>
        <p className="eyebrow">Sri Lanka · Festive edition</p>
        <svg className={styles.stars} viewBox="0 0 90 92" aria-hidden="true" focusable="false">
          <path fill="var(--brand-yellow)" d="M42 8Q46 41 67 44Q46 46 42 81Q39 46 17 44Q39 41 42 8Z"/>
          <path fill="var(--brand-red)" d="M70 0Q71 17 82 18Q71 20 70 36Q68 20 58 18Q68 17 70 0Z"/>
          <path fill="var(--brand-blue)" d="M14 57Q15 70 25 71Q15 73 14 86Q12 73 4 71Q12 70 14 57Z"/>
        </svg>
        <h1>{title[0]} <br/>{title[1]} <br/><em>{title[2]}</em></h1>
      </div>
      <figure className={styles.painting}>
        {/* Keep the watercolour at its original proportions and white paper edges. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/watercolour/${artwork}.webp`} width="1536" height="1024" fetchPriority="high" alt={alt}/>
        <figcaption><span>Ella · Nine Arch Bridge</span><i>{caption}</i></figcaption>
      </figure>
      <div className={styles.planning}>
        <p>{copy}</p>
        <Link className="button button-primary" href="/custom-trip">
          Plan my Sri Lanka trip <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
