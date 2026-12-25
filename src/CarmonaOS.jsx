import { useState, useEffect } from "react";

// ─── HERO COPY (locked) ─────────────────────────────────────────────────────
// v1 (results-led) is the default again since Oct 15, 2026: it converted ad
// visitors to App Store taps at ~35-43% vs ~18-23% for v2. v2 stays at ?v=2.
// v3 (Dec 2026) keeps v1's buttons and page structure, leads with
// "Progression you can see." alone, and carries that message through the copy.
// Baseline to beat: v1's Tap_v1 / View_v1 of ~27-31%. v1 stays at ?v=1.
const DEFAULT_VARIANT = 3;
const VARIANTS = {
  1: {
    headline: "Results you can't miss.",
    headlineMuted: "A physique people notice.",
    sub: "A training system that learns from the work you actually complete, whether you train the full session or have 45 minutes.",
    credit: "By Matthew Carmona, NASM-certified trainer, competitive bodybuilder, and 9\u20115er.",
    cta: "Download Carmona OS",
    navCta: "Download",
    note: "Your first six workouts are free. No account needed to start.",
  },
  // Progression-led test page (?v=2). Mirrors the winning ad message from
  // Meta test T1 ("Progression you can see") and puts the free trial up front.
  2: {
    headline: "Progression you can see.",
    headlineMuted: "Every session adapts.",
    sub: "Carmona OS learns from every set you complete, sets your next weights, and shows you what changed and why.",
    credit: "By Matthew Carmona, NASM-certified trainer, competitive bodybuilder, and 9\u20115er.",
    cta: "Start your 6 free workouts",
    navCta: "Start free",
    note: "Free on the App Store. No account needed to start.",
  },
  // Single headline: the line that won ad test T1. The sub is the approved
  // T8/T9 ad copy.
  3: {
    headline: "Progression you can see.",
    sub: "Every set and every weight is planned for you. Log what you lift, and your next session adjusts: the weight goes up when you earn it.",
    credit: "By Matthew Carmona, NASM-certified trainer, competitive bodybuilder, and 9\u20115er.",
    cta: "Download Carmona OS",
    navCta: "Download",
    note: "Your first six workouts are free. No account needed to start.",
    progressTitle: "The weight goes up when you earn it.",
    promiseIntro: "Your next session is built from your last one. Choose Precision or Essentials, then train the full session or switch to 45 Min when time is tight.",
  },
};

// Feature cards. v2 leads with progression, then 45 Min.
const FEATURES = {
  program: {
    title: "A program that knows what comes next.",
    body: "Every session gives you the exercises, sets, reps, rest and starting weights. Choose Precision, a five-day pre-fatigue split for experienced lifters, or Essentials, a push, pull, legs foundation you can run three to six days a week.",
  },
  time: {
    title: "Full session or a focused 45.",
    body: "Short on time? Switch to 45 Min. The work you complete still counts, and the exercises you don't reach are not held against you.",
  },
  progress: {
    title: "Progress that explains itself.",
    body: "Carmona OS learns from the work you actually complete. Strong sessions can earn you a heavier weight; a near miss holds the weight so you can try again. After every workout, your receipt shows what changed and why.",
  },
  nutrition: {
    title: "Targets you can use today.",
    body: "Personal daily nutrition targets, plus practical playbooks for eating out, lunch and cooking at home.",
  },
};
const FEATURE_ORDER = {
  1: ["program", "time", "progress", "nutrition"],
  2: ["progress", "time", "program", "nutrition"],
  3: ["progress", "program", "time", "nutrition"],
};

// "How it adapts" steps (v2 only).
const ADAPT_STEPS = [
  {
    title: "You train.",
    body: "Every session gives you the exercises, sets, reps, rest and starting weights. Train the full session or switch to 45 Min.",
  },
  {
    title: "It learns.",
    body: "Carmona OS reads the work you actually complete. A strong session can earn a heavier weight; a near miss holds the weight so you can try again.",
  },
  {
    title: "You see why.",
    body: "After every workout, your summary shows what changed. The Engine shows where you're progressing and where the app is still learning.",
  },
];

// ─── CONFIG ─────────────────────────────────────────────────────────────────
// App Store Connect campaign link: pt = provider token, ct = campaign.
// ct comes from the visitor's utm_source (plus utm_content, when set, as
// "source-content") so App Analytics can split downloads and paying users by
// channel and ad. Visitors without a source are "website". An explicitly
// requested non-default page variant (e.g. ?v=1) is appended as "-v1" so
// landing-page tests can be read in App Analytics too.
const APP_STORE_PROVIDER_TOKEN = "128604529";

function campaignToken() {
  const params = new URLSearchParams(window.location.search);
  const source = params.get("utm_source") || (params.has("fbclid") ? "meta" : "website");
  const content = params.get("utm_content");
  const variant = params.get("v");
  let token = content ? `${source}-${content}` : source;
  if (variant && variant !== String(DEFAULT_VARIANT)) token += `-v${variant}`;
  return token.toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 30) || "website";
}

const APP_STORE_URL = `https://apps.apple.com/us/app/carmona-os/id6759835736?pt=${APP_STORE_PROVIDER_TOKEN}&ct=${campaignToken()}&mt=8`;

const IMAGES = {
  hero: "/hero-cover.jpg",
};

// ─── APP STORE BUTTON ──────────────────────────────────────────────────────
function trackDownload(placement) {
  // Kept on the "Lead" event so ad sets optimizing for it keep working.
  if (typeof window.fbq !== "undefined") {
    window.fbq("track", "Lead", {
      content_name: "app_store_click",
      content_category: placement,
    });
    // Meta strips custom parameters for this pixel, so the page variant is
    // carried in the event name, which Events Manager does show.
    window.fbq("trackCustom", `Tap_${placement.split("-").pop()}`);
  }
  // OpenAI Ads pixel: "App Store click" conversion (base event Lead created).
  if (typeof window.oaiq !== "undefined") {
    window.oaiq("measure", "lead_created", { type: "customer_action" });
  }
}

function AppStoreButton({ placement, label = "Download Carmona OS" }) {
  return (
    <a className="button" href={APP_STORE_URL} onClick={() => trackDownload(placement)}>
      {label}
    </a>
  );
}

function AndroidNote() {
  return (
    <p className="small">
      On iPhone now. Android coming soon: <a href="/android?utm_source=website">join the waitlist</a>
    </p>
  );
}

const SCREENS = [
  { src: "/app-1-home-next-workout.jpg", label: "Your next workout, ready when you are." },
  { src: "/app-2-workouts-full-or-45.jpg", label: "Full session or a focused 45." },
  { src: "/app-3-active-set.jpg", label: "Sets, reps and starting weights for every lift." },
  { src: "/app-4-trustworthy-receipt.jpg", label: "A receipt after every workout: what changed and why." },
  { src: "/app-5-engine-progress.jpg", label: "The Engine shows where you're progressing." },
  { src: "/app-6-nutrition-daily-targets.jpg", label: "Daily targets and playbooks for eating out." },
];

// ─── STYLES ─────────────────────────────────────────────────────────────────
// Bold DM Sans on flat black, left-aligned. Playfair is only for the C mark.
const CSS = `
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%; }
  body { background: #0C0B08; color: #C9C5BC; font: 400 17px/1.55 'DM Sans', system-ui, sans-serif; overflow-x: hidden; }
  img { display: block; max-width: 100%; }
  a { color: #fff; }
  :focus-visible { outline: 2px solid #D9BE96; outline-offset: 3px; }
  .wrap { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 24px; }
  h1, h2, h3, blockquote { color: #fff; font-weight: 700; text-wrap: balance; }
  h1 { font-size: clamp(50px, 7.2vw, 92px); line-height: .96; letter-spacing: -.045em; }
  h1 .second { display: block; color: #A8A49B; }
  h2 { font-size: clamp(36px, 5vw, 60px); line-height: 1.02; letter-spacing: -.035em; max-width: 14em; }
  h2.big { font-size: clamp(54px, 9vw, 116px); line-height: .94; letter-spacing: -.05em; max-width: 9em; }
  h3 { font-size: 23px; line-height: 1.2; letter-spacing: -.02em; }
  .lead { font-size: 19px; line-height: 1.5; max-width: 34em; margin-top: 20px; }
  .body { max-width: 38em; margin-top: 24px; font-size: 18px; line-height: 1.6; }
  .note { color: #fff; font-size: 16px; margin-top: 16px; }
  .small { font-size: 15px; line-height: 1.5; color: #A8A49B; margin-top: 6px; }
  .credit { margin-top: 22px; max-width: 32em; }
  .button { display: inline-block; margin-top: 28px; padding: 17px 28px; border-radius: 14px; background: #F3EEE3; color: #0C0B08; font-weight: 700; font-size: 17px; line-height: 1.2; text-decoration: none; }
  .button:hover, .nav-cta:hover { background: #fff; }

  .nav { position: sticky; top: 0; z-index: 2; padding: 12px 0; background: #0C0B08; }
  .nav-row { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 10px; color: #fff; font-size: 16px; font-weight: 500; }
  .mark { width: 30px; height: 30px; border-radius: 7px; background: #F3EEE3; color: #0C0B08; display: grid; place-items: center; font: 500 18px/1 'Playfair Display', Georgia, serif; }
  .nav-cta { padding: 11px 18px; border-radius: 10px; background: #F3EEE3; color: #0C0B08; font-size: 15px; font-weight: 700; line-height: 1.2; text-decoration: none; }

  .hero { position: relative; }
  .hero-photo { width: 100%; height: 38vh; height: 38svh; min-height: 220px; object-fit: cover; object-position: 50% 8%; }
  .hero-row { padding-top: 24px; }

  .section { padding-top: 104px; }
  .rows { margin-top: 44px; }
  .row { padding: 24px 0; border-top: 1px solid #34322d; }
  .row p { margin-top: 8px; max-width: 38em; }
  .offer { margin-top: 24px; }
  .strip { display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x proximity; padding: 4px max(24px, calc((100vw - 1072px) / 2)) 16px; scroll-padding-left: max(24px, calc((100vw - 1072px) / 2)); scrollbar-width: none; }
  .strip::-webkit-scrollbar { display: none; }
  figure { flex: 0 0 272px; scroll-snap-align: start; }
  figure img { width: 100%; height: auto; border-radius: 34px; border: 2px solid #3b3a37; }
  figcaption { margin-top: 14px; font-size: 16px; line-height: 1.4; color: #fff; }
  blockquote { font-size: clamp(30px, 4.2vw, 50px); line-height: 1.1; letter-spacing: -.03em; max-width: 20em; margin-bottom: 20px; }
  .last { padding-bottom: 104px; }

  footer { border-top: 1px solid #34322d; padding: 28px 0; font-size: 14px; color: #A8A49B; }
  .footer-row { display: flex; flex-wrap: wrap; gap: 14px 28px; justify-content: space-between; }
  .footer-links { display: flex; flex-wrap: wrap; gap: 22px; }
  footer a { color: inherit; }

  @media (min-width: 800px) {
    .hero-photo { position: absolute; top: 0; right: 0; width: 44%; height: 100%; }
    .hero-row { min-height: max(640px, calc(100vh - 64px)); display: flex; align-items: center; padding-top: 40px; padding-bottom: 40px; }
    .hero-copy { width: 53%; }
    .section { padding-top: 144px; }
    .last { padding-bottom: 144px; }
    .row { display: grid; grid-template-columns: 5fr 7fr; gap: 40px; padding: 30px 0; }
    .row p { margin-top: 0; }
    h3 { font-size: 26px; }
  }
`;

// ─── MAIN PAGE ──────────────────────────────────────────────────────────────
export default function CarmonaOS() {
  const [v, setV] = useState(DEFAULT_VARIANT);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const variant = parseInt(params.get("v"));
    const resolved = variant && VARIANTS[variant] ? variant : DEFAULT_VARIANT;
    setV(resolved);
    if (typeof window.fbq !== "undefined") window.fbq("trackCustom", `View_v${resolved}`);
    // Lets Clarity recordings and heatmaps be filtered by page variant.
    if (typeof window.clarity !== "undefined") window.clarity("set", "variant", `v${resolved}`);
  }, []);

  const hero = VARIANTS[v];

  return (
    <>
      <style>{CSS}</style>

      <nav className="nav">
        <div className="wrap nav-row">
          <span className="brand"><span className="mark">C</span>Carmona OS</span>
          <a className="nav-cta" href={APP_STORE_URL} onClick={() => trackDownload(`nav-v${v}`)}>{hero.navCta}</a>
        </div>
      </nav>

      <main>
        <section className="hero">
          <img className="hero-photo" src={IMAGES.hero} alt="Matthew Carmona in the gym" fetchPriority="high" />
          <div className="wrap hero-row">
            <div className="hero-copy">
              <h1>
                {hero.headline}
                {hero.headlineMuted && <span className="second">{hero.headlineMuted}</span>}
              </h1>
              <p className="lead">{hero.sub}</p>
              <AppStoreButton placement={`hero-v${v}`} label={hero.cta} />
              <p className="note">{hero.note}</p>
              <AndroidNote />
              <p className="small credit">{hero.credit}</p>
            </div>
          </div>
        </section>

        {/* v2 only */}
        {v === 2 && (
          <section className="wrap section">
            <h2>Your next session is built from your last one.</h2>
            <p className="lead">
              No guessing what weight to use next, and no random workouts. Set your baseline, and then the app tells you what's next based on what you actually lift.
            </p>
            <div className="rows">
              {ADAPT_STEPS.map((step) => (
                <div className="row" key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              ))}
            </div>
            <div className="offer">
              <p>Your first six workouts are free. Then $14.99 a month or $119.99 a year. No account needed to start.</p>
              <AppStoreButton placement={`adapt-v${v}`} label={hero.cta} />
            </div>
          </section>
        )}

        <section className="wrap section">
          <h2>A real program for lifters.</h2>
          <p className="lead">
            {hero.promiseIntro || "Built around one question: what should I do next? Choose Precision or Essentials, then train the full session or switch to 45 Min when time is tight."}
          </p>
          <div className="rows">
            {FEATURE_ORDER[v].map((key) => (
              <div className="row" key={key}>
                <h3>{(key === "progress" && hero.progressTitle) || FEATURES[key].title}</h3>
                <p>{FEATURES[key].body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section screens" aria-label="App screens">
          <div className="strip" tabIndex={0} role="group" aria-label="App screenshots, scroll sideways for more">
            {SCREENS.map((s) => (
              <figure key={s.src}>
                <img src={s.src} alt={s.label} width="720" height="1560" loading="lazy" />
                <figcaption>{s.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="wrap section">
          <h2>I built the app that I wanted to use.</h2>
          <p className="body">
            I didn't want another PDF or a set of random workouts with no throughline. I wanted programming that evolved with me and that reflects how I plan my own workouts. Carmona OS is what I built. It offers real programming, real progression, and a receipt after every workout that explains what changed. And the workouts adapt to my schedule: full workouts when I have time, 45 Min mode when I don't.
          </p>
          <p className="small">Matthew Carmona</p>
        </section>

        <section className="wrap section">
          <blockquote>
            “It really feels like having a personal trainer. I don’t want to research. I just want someone to tell me what to do.”
          </blockquote>
          <p className="small">Cody, Carmona OS subscriber</p>
        </section>

        <section id="download" className="wrap section last">
          <h2 className="big">Your first six workouts are free.</h2>
          <p className="lead">Download it, pick your program, and start Workout 1 today.</p>
          <AppStoreButton placement={`bottom-v${v}`} label={hero.cta} />
          <p className="note">Free on the App Store. No account needed to start.</p>
          <AndroidNote />
          <p className="small credit">
            After your six free workouts, continue from Workout 7 with Carmona OS Premium, $14.99 a month or $119.99 a year.
          </p>
        </section>
      </main>

      <footer>
        <div className="wrap footer-row">
          <span>© {new Date().getFullYear()} Carmona OS LLC</span>
          <span className="footer-links">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="https://www.instagram.com/carmona" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="mailto:support@carmonaos.com">Support</a>
          </span>
        </div>
      </footer>
    </>
  );
}
