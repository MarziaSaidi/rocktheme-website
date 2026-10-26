import { SoundToggle } from "@/sound/SoundToggle";

import styles from "./FrameSound.module.css";

/**
 * The frame's bottom-right corner: the round sound button, on every page. A
 * phone has it in the menu instead.
 */
export function FrameSound() {
  return (
    <div className={styles.corner} data-frame-sound="">
      <SoundToggle />
    </div>
  );
}
