import Link from "next/link";
import DiagnosticSession from "./diagnostic-session";

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            r
          </span>
          <span>rootly</span>
        </Link>
        <span className="header-note">A calmer way to troubleshoot</span>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Everyday tech, made easier
          </p>
          <h1 id="page-title">Let’s figure it out, one step at a time.</h1>
          <p className="intro-text">
            Tell Rootly what’s going wrong. It will ask clear questions, suggest
            a safe next step, and check whether that helped.
          </p>
          <div className="trust-note">
            <span className="trust-icon" aria-hidden="true">✓</span>
            <span>Patient guidance. Plain language. You stay in control.</span>
          </div>
        </div>

        <div className="conversation-card">
          <div className="card-heading">
            <div>
              <p className="card-kicker">First guided journey</p>
              <h2>Home Wi-Fi connected, no internet</h2>
            </div>
            <span className="prototype-pill">Local preview</span>
          </div>
          <DiagnosticSession />
          <p className="privacy-note">
            Local preview. Session details stay temporarily in server memory; they are not
            saved to a database or sent to an AI provider. Use fictional details. Refreshing
            or closing this tab loses your place. The server copy expires after 60 minutes
            without activity, and ending the session or starting a new check closes it sooner.
          </p>
        </div>
      </section>

      <section className="how-it-works" aria-labelledby="how-title">
        <div className="section-heading">
          <p className="eyebrow">A little more clarity</p>
          <h2 id="how-title">Help that moves at your pace</h2>
        </div>
        <div className="steps-row">
          <article className="step-card">
            <span className="step-number">01</span>
            <h3>Tell us what’s wrong</h3>
            <p>Use your own words. You don’t need to know the technical terms.</p>
          </article>
          <article className="step-card">
            <span className="step-number">02</span>
            <h3>Look at what might be happening</h3>
            <p>Rootly asks a few useful questions before suggesting a fix.</p>
          </article>
          <article className="step-card">
            <span className="step-number">03</span>
            <h3>Try one safe next step</h3>
            <p>Then Rootly checks with you to see whether it worked.</p>
          </article>
        </div>
      </section>

      <footer className="site-footer">
        <span>Rootly</span>
        <span>Start with the simple checks. You choose what happens next.</span>
      </footer>
    </main>
  );
}
