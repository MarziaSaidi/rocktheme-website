import { Fragment } from "react";

import { EnvironmentLayer } from "@/components/environment/EnvironmentLayer";
import { sectionAnchors } from "@/config/sections";
import { siteContent } from "@/content/site/siteContent";
import { BioStory } from "@/motion/BioStory";

import { RenderPasses } from "./RenderPasses";

import { AboutArrival } from "./AboutArrival";
import styles from "./Statement.module.css";

type Passage = (typeof siteContent.statement.passages)[number];
/**
 * The title as words the dust can land on. A line break in the content is a
 * real one; the title still reads, selects and copies as one sentence.
 */
function titleWords(passage: Passage) {
  const accent = "accent" in passage ? passage.accent : "";
  const accentLine = "accentLine" in passage ? passage.accentLine : -1;
  return passage.title.split("\n").map((line, row) => (
    <Fragment key={row}>
      {row > 0 ? " " : null}
      <span className={styles.titleLine}>
        {line.split(" ").map((word, index, words) => (
          <Fragment key={index}>
            <span
              className={styles.word}
              data-title-word=""
              data-accent={
                row === accentLine || (accent && word.replace(/[.,;:!?’']+$/u, "") === accent)
                  ? ""
                  : undefined
              }
            >
              {word}
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Fragment>
  ));
}

/** "How I made this", and a dash for each of its three steps with this one lit. */
function StepsLabel({ step }: { step: number }) {
  return (
    <p className={styles.steps} aria-hidden="true">
      {siteContent.statement.stepsLabel}
      <span className={styles.dashes}>
        {[1, 2, 3].map((dash) => (
          <span key={dash} className={styles.dash} data-on={dash <= step ? "" : undefined} />
        ))}
      </span>
    </p>
  );
}

/**
 * Personal statement.
 *
 * Five beats take turns beside the mountain: the name, how it was made
 * (drawn, built, lit, played on the mountain itself by RenderPasses), and
 * the way in. Without motion, all five stack in normal document order.
 */
export function Statement() {
  const { statement } = siteContent;

  return (
    <section id={sectionAnchors.about} className={styles.section} aria-labelledby="about-title">
      <AboutArrival />
      <BioStory />
      <RenderPasses />
      <EnvironmentLayer sectionId="about" />
      <div className={styles.story} data-bio-story>
        <div className={styles.stage}>
          <div className={styles.inner}>
            {statement.passages.map((passage, index) => {
              const Title = index === 0 ? "h2" : "h3";
              return (
                <article
                  key={passage.title}
                  className={styles.passage}
                  data-bio-passage
                  data-moment={passage.moment}
                  data-step={"step" in passage ? passage.step : undefined}
                >
                  {"step" in passage ? <StepsLabel step={passage.step} /> : null}
                  <Title id={index === 0 ? "about-title" : undefined} className={styles.title}>
                    {titleWords(passage)}
                  </Title>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
