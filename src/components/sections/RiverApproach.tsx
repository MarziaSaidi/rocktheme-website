import styles from "./RiverApproach.module.css";

/**
 * Open river between the hero and the bio: the scroll the camera needs to
 * come up the water to the mountain (measured in SceneCanvas). It holds no
 * words, so it is kept short.
 */
export function RiverApproach() {
  return <div className={styles.approach} data-river-approach="" aria-hidden="true" />;
}
