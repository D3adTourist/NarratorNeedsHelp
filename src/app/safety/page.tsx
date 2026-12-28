import styles from "../about/about.module.css";

export default function SafetyPage() {
  return (
    <main id="main" className={styles.page}>
      <p className={styles.kicker}>safety</p>
      <h1 className={styles.title}>The archive can hold a feeling. It cannot keep you safe by itself.</h1>
      <div className={styles.copy}>
        <p>
          If you are in immediate danger, contact local emergency services.
        </p>
        <p>
          If you are thinking about suicide, you can reach a local crisis line.
          In India, AASRA is available at +91 98204 66726. In the United States,
          call or text 988.
        </p>
        <p>
          Do not leave phone numbers, addresses, or other people&apos;s private
          information in the archive. Reports are read by moderators.
        </p>
      </div>
    </main>
  );
}
