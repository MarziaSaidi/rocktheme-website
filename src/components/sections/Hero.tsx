import { DisplayHeading } from "@/components/primitives/DisplayHeading";
import { DotArrow } from "@/components/primitives/DotArrow";
import { EnvironmentLayer } from "@/components/environment/EnvironmentLayer";
import { sectionAnchors } from "@/config/sections";
import { siteContent } from "@/content/site/siteContent";
import { DecodeText } from "@/motion/DecodeText";
import { HeroField } from "@/motion/HeroField";
import { RippleHeading } from "@/motion/RippleHeading";

import styles from "./Hero.module.css";

export function Hero() {
  const { hero } = siteContent;

  return (
    <section id={sectionAnchors.hero} className={styles.hero} aria-labelledby="hero-title">
      {/*
       * On desktop the section is a runway and this stage holds still in it,
       * so the camera can travel to a second view while the copy is read.
       */}
      <div className={styles.stage}>
        <EnvironmentLayer sectionId="hero" />

        <div className={styles.inner}>
          <div className={styles.statement}>
            {/* What I am, set above the headline as its label. */}
            <p className={styles.role}>
              <DecodeText text={siteContent.role} />
            </p>
            {/* The headline arrives on a ripple once the visitor is through the doorway. */}
            <RippleHeading targetId="hero-title" trigger="entry" />
            {/* Afterwards, the letters answer the pointer while the camera is here. */}
            <HeroField targetId="hero-title" />
            <DisplayHeading
              id="hero-title"
              as="h1"
              size="xl"
              className={styles.headline}
              sceneObstacle
              lines={hero.displayLines}
              accessibleText={hero.accessibleHeading}
            />
            <p className={styles.lead} data-scene-obstacle="">
              {hero.lead}
            </p>
          </div>
        </div>

        {/* The frame's cue; it leaves first, as the camera sets off. */}
        <p className={styles.scroll} aria-hidden="true">
          <DotArrow direction="down" className={styles.scrollDots} />
          Scroll down
        </p>
      </div>
    </section>
  );
}
