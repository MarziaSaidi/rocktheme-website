import { siteContent } from "@/content/site/siteContent";
import { DecodeText } from "@/motion/DecodeText";
import { InShortStory } from "@/motion/InShortStory";

import styles from "./InShort.module.css";

/**
 * The facts, in short: who I am, what I do, the background. The work is not
 * repeated here; it has its own page. Read by the river while the camera
 * holds there: the column is pinned and the rows arrive one at a time (see
 * InShortStory), clear of the moon.
 * Without that motion it is a plain list.
 */
export function InShort() {
  const { inShort } = siteContent;

  return (
    <section
      id="in-short"
      className={styles.section}
      data-river-reading=""
      data-in-short=""
      data-scene-section="about"
      aria-labelledby="in-short-title"
    >
      <InShortStory />
      <div className={styles.track} data-river-hold="">
        <div className={styles.stage}>
          <div className={styles.inner}>
            {/* The bio's step label, with a dash per row. */}
            <h2 id="in-short-title" className={styles.steps}>
              {inShort.label}
              <span className={styles.dashes} aria-hidden="true">
                {inShort.rows.map((row, index) => (
                  <span key={row.label} className={styles.dash} data-dash={index} />
                ))}
              </span>
            </h2>
            <dl className={styles.rows}>
              {inShort.rows.map((row, index) => (
                <div key={row.label} className={styles.row} data-row={index}>
                  <dt className={styles.label}>
                    <DecodeText text={row.label} entrance={false} />
                  </dt>
                  <dd className={styles.items}>
                    {row.items.map((item, itemIndex) => (
                      <p key={itemIndex} className={styles.item}>
                        <span className={styles.text}>{item.text}</span>
                        {"year" in item && item.year ? (
                          <span className={styles.year}>{item.year}</span>
                        ) : null}
                      </p>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
