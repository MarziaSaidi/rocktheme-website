import styles from "./LostPath.module.css";

/**
 * The page for a wrong turn or a failure: the entrance as it stands before
 * anyone walks it, lamps out and arch closed. Used by not-found and error.
 */
export function LostPath({
  title,
  body,
  children,
}: Readonly<{ title: string; body: string; children: React.ReactNode }>) {
  return (
    <section className={styles.page} aria-labelledby="lost-title">
      <picture>
        <source
          media="(orientation: portrait)"
          srcSet="/images/lost/path-dark-phone.webp"
          width={780}
          height={1688}
        />
        <img
          className={styles.scene}
          src="/images/lost/path-dark.webp"
          alt=""
          width={1920}
          height={1080}
        />
      </picture>
      <div className={styles.copy}>
        <h1 id="lost-title" className={styles.title}>
          {title}
        </h1>
        <div className={styles.side}>
          <p className={styles.body}>{body}</p>
          <div className={styles.ways}>{children}</div>
        </div>
      </div>
    </section>
  );
}

export { styles as lostStyles };
