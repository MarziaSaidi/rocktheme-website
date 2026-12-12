import { DisplayHeading } from "@/components/primitives/DisplayHeading";
import { DotArrow } from "@/components/primitives/DotArrow";
import { EnvironmentLayer } from "@/components/environment/EnvironmentLayer";
import { pageLandmarkIds, sectionAnchors } from "@/config/sections";
import { siteContent } from "@/content/site/siteContent";
import { ContactListen } from "@/motion/ContactListen";
import { CueEmitter } from "@/motion/CueEmitter";
import { RippleHeading } from "@/motion/RippleHeading";

import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const { contact, email, linkedIn, github, footer } = siteContent;
  const socialLinks = [email, linkedIn, github];

  return (
    <footer id={sectionAnchors.footer} className={styles.footer} aria-labelledby="contact-title">
      {/* Reaching out answers with a chime. Hovering is silent. */}
      <CueEmitter
        sectionId={sectionAnchors.footer}
        selector="[data-contact-cta], [data-contact-primary]"
        activateEvent="contact:open"
      />

      <EnvironmentLayer sectionId="footer" />
      {/* The invitation arrives on a ripple each time it comes into view. */}
      <RippleHeading targetId="contact-title" trigger="view" />
      {/* Afterwards the headline answers the pointer. */}
      <ContactListen targetId="contact-title" />

      {/* PROTOTYPE underwater: the scroll the camera sinks through the river on. */}
      <div className={styles.dive} data-footer-dive="" aria-hidden="true" />

      <div className={styles.stage} data-footer-stage="">
        <div className={styles.inner}>
          <div className={styles.invitation}>
            <DisplayHeading
              id="contact-title"
              size="xl"
              className={styles.headline}
              lines={contact.displayLines}
              accessibleText={contact.accessibleHeading}
              sceneAnchor="heading"
            />
            <p className={styles.lead}>{contact.lead}</p>
          </div>

          <div className={styles.conversation}>
            {/* The site's link-button, as on Work: label, dot arrow, a hairline under. */}
            <a
              className={styles.cta}
              href={email.href}
              data-contact-cta=""
              data-scene-anchor="plane"
            >
              {contact.planeLabel}
              <DotArrow className={styles.ctaArrow} />
            </a>
          </div>
        </div>

        {/* The few particles that drift in front of the type and the plane. */}
        <canvas className={styles.frontParticles} data-scene-front-layer="" aria-hidden="true" />

        <div className={styles.baseline} data-footer-baseline="">
          <p className={styles.copyright}>{footer.copyright}</p>

          <nav className={styles.social} aria-label="Contact and profiles">
            <ul className={styles.socialList}>
              {socialLinks.map((link) => (
                <li key={link.href} className={styles.socialItem}>
                  <a
                    className={styles.socialLink}
                    href={link.href}
                    {...(link.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer noopener" }
                      : {})}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a className={styles.backToTop} href={`#${pageLandmarkIds.top}`}>
            <DotArrow direction="up" className={styles.backDots} />
            {footer.backToTopLabel}
          </a>
        </div>
      </div>
    </footer>
  );
}
