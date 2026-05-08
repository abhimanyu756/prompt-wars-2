import TripForm from '@/components/TripForm';
import styles from './page.module.css';

const FEATURES = [
  { icon: '🧠', title: 'AI-Powered Planning', desc: 'Gemini analyzes your preferences, budget, and accessibility needs to craft the perfect trip.' },
  { icon: '🖼️', title: 'Visual Inspiration', desc: 'Upload photos and let AI match the vibe — architecture, nature, or nightlife.' },
  { icon: '🗺️', title: 'Interactive Maps', desc: 'See your itinerary on Google Maps with Street View previews of every stop.' },
  { icon: '🔄', title: 'Real-Time Detours', desc: 'Plans change? Tell OmniTrip and it adapts your route instantly.' },
  { icon: '♿', title: 'Accessibility-First', desc: 'Every suggestion is checked for wheelchair access and mobility support.' },
  { icon: '📅', title: 'Calendar Sync', desc: 'One click to export your entire trip to Google Calendar.' },
];

const GOOGLE_SERVICES = [
  'Gemini AI', 'Google Maps', 'Places API', 'Routes API',
  'Street View', 'Firebase Auth', 'Firestore', 'Cloud Storage',
  'Calendar API', 'Translation API',
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero} id="hero">
        <div className={styles.hero_bg}>
          <div className={styles.hero_orb1} />
          <div className={styles.hero_orb2} />
          <div className={styles.hero_orb3} />
        </div>
        <div className={`container ${styles.hero_content}`}>
          <div className={styles.hero_badges}>
            <span className="badge badge-blue">✨ Powered by Gemini AI</span>
            <span className="badge badge-green">🌍 10+ Google Services</span>
          </div>
          <h1 className={styles.hero_title}>
            Your AI Travel<br />
            <span className={styles.hero_gradient}>Experience Engine</span>
          </h1>
          <p className={styles.hero_subtitle}>
            Describe your dream trip in plain language. Upload inspiration photos.
            Get a personalized, accessible, minute-by-minute itinerary — plotted on a map and synced to your calendar.
          </p>
          <TripForm />
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features} id="features">
        <div className="container">
          <h2 className={styles.section_title}>Everything You Need, One Engine</h2>
          <p className={styles.section_subtitle}>
            OmniTrip combines 10+ Google services into a single, intelligent travel companion.
          </p>
          <div className={`${styles.features_grid} stagger-children`}>
            {FEATURES.map((feat, i) => (
              <div key={i} className={`card ${styles.feature_card}`}>
                <span className={styles.feature_icon}>{feat.icon}</span>
                <h3 className={styles.feature_title}>{feat.title}</h3>
                <p className={styles.feature_desc}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Google Services Banner */}
      <section className={styles.services_section}>
        <div className="container">
          <h2 className={styles.section_title}>Powered by the Google Ecosystem</h2>
          <div className={styles.services_track}>
            {GOOGLE_SERVICES.map((s, i) => (
              <span key={i} className={styles.service_chip}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <p>Built with ❤️ using Google Antigravity · OmniTrip AI © 2026</p>
        </div>
      </footer>
    </div>
  );
}
