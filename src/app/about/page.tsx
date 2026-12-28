import styles from "./about.module.css";

export default function AboutPage() {
  return (
    <main id="main" className={styles.page}>
      <p className={styles.kicker}>about the archive</p>
      <h1 className={styles.title}>A place for what did not get said cleanly.</h1>
      <div className={styles.copy}>
        <p>
          NarratorNeedsHelp began as a small collection of stories, thoughts, and
          unfinished sentences written by someone who clearly should have slept
          instead. No moral lessons. No edits.
        </p>
        <p>
          It is not a feed. It is not a contest. Nothing here is ranked by
          attention. The hold keeps fragments in the same room so a stranger
          can encounter them without being asked to perform a reaction.
        </p>
        <p>
          You may remain anonymous, choose a name, or use your own. You may
          write without an account. The original wording stays as it was left.
          Presentation can shift. Storage does not rewrite you.
        </p>
        <p>
          Demonstration fragments are marked as demonstration. The two long
          stories from the first version of this project are marked as origin
          material. They are not presented as anonymous community submissions.
        </p>
        <p>
          Not everything needs an audience. But everything deserves somewhere
          to exist.
        </p>
        <p>
          If a fragment should not be here, it can be reported. Safety notes
          live on the <a href="/safety">safety page</a>.
        </p>
      </div>
    </main>
  );
}
