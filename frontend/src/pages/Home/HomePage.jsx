import { Link } from 'react-router-dom'
import './HomePage.css'

const modules = [
  {
    id: 'nutriher',
    name: 'NutriHer',
    badge: 'Food & Nutrition',
    icon: '🥗',
    description:
      'Food intelligence and daily nutrition management featuring Indian food awareness, meal tracking, smart planning, nutrient gap analysis, and budget-friendly ideas.',
    owner: 'Developer 1 (Pravallika) • Active build',
    to: '/nutriher',
    cta: 'Open NutriHer',
    cardClass: 'wh-module-card--nutri',
    badgeClass: 'wh-badge-nutri',
    iconClass: 'wh-pillar-icon--nutri',
    btnClass: 'wh-btn-nutri',
  },
  {
    id: 'femtech',
    name: 'FemTech',
    badge: "Women's Health",
    icon: '🌸',
    description:
      "Dedicated space for women's health features inside WellHer. Specific tools and workflows will be added once finalised by Oggu Shivani (Developer 2).",
    owner: 'Developer 2 (Oggu Shivani) • Requirements pending',
    to: '/femtech',
    cta: 'View FemTech Space',
    cardClass: 'wh-module-card--fem',
    badgeClass: 'wh-badge-fem',
    iconClass: 'wh-pillar-icon--fem',
    btnClass: 'wh-btn-fem',
  },
  {
    id: 'mental-wellbeing',
    name: 'Mental Wellbeing',
    badge: 'Mind & Calm',
    icon: '💜',
    description:
      'Dedicated space for mental wellness features inside WellHer. Specific tools and workflows will be added once finalised by Mahathi (Developer 3).',
    owner: 'Developer 3 (Mahathi) • Requirements pending',
    to: '/mental-wellbeing',
    cta: 'View Wellbeing Space',
    cardClass: 'wh-module-card--mind',
    badgeClass: 'wh-badge-mind',
    iconClass: 'wh-pillar-icon--mind',
    btnClass: 'wh-btn-mind',
  },
]

const nutriHighlights = [
  { title: 'AI Food Scanner', desc: 'Upload a meal photo for estimated items & macros' },
  { title: 'Budget Meal Generator', desc: 'Affordable meal ideas tuned to your budget' },
  { title: 'Indian Food Intelligence', desc: 'Dosa, idli, dal, roti, rice & regional dishes' },
  { title: 'Nutrient Gap Analyzer', desc: 'Spot missing nutrients with simple additions' },
  { title: 'Food Diary & Water', desc: 'Track meals, calories, macros, and hydration' },
  { title: 'Smart Planner & Pantry', desc: 'Meal plans, swaps & recipes from home ingredients' },
]

function HomePage() {
  return (
    <>
      <section className="wh-hero">
        <div className="wh-container">
          <div className="wh-hero-banner">
            <div className="wh-hero-grid">
              <div>
                <span className="wh-badge wh-badge-brand">Healthy You, Happier You</span>
                <h1 className="wh-hero-title">
                  Thoughtful care for <span className="wh-hero-accent">every side</span> of you.
                </h1>
                <p className="wh-hero-subtitle">
                  WellHer brings nutrition intelligence, women&apos;s health, and mental wellbeing
                  together in one calm, connected platform — powered by one shared backend and
                  database.
                </p>
                <div className="wh-hero-actions">
                  <Link to="/nutriher" className="wh-btn wh-btn-primary">
                    Explore NutriHer
                  </Link>
                  <a href="#modules" className="wh-btn wh-btn-secondary">
                    View All Modules
                  </a>
                </div>
              </div>

              <div className="wh-hero-visual" aria-label="WellHer module summary">
                <Link to="/nutriher" className="wh-pillar-preview wh-pillar-preview--nutri">
                  <span className="wh-pillar-icon wh-pillar-icon--nutri" aria-hidden="true">
                    🥗
                  </span>
                  <div>
                    <h3>NutriHer</h3>
                    <p>Daily nutrition, Indian food intelligence &amp; AI meal scanning.</p>
                  </div>
                </Link>

                <Link to="/femtech" className="wh-pillar-preview wh-pillar-preview--fem">
                  <span className="wh-pillar-icon wh-pillar-icon--fem" aria-hidden="true">
                    🌸
                  </span>
                  <div>
                    <h3>FemTech</h3>
                    <p>Women&apos;s health module — owned by Oggu Shivani.</p>
                  </div>
                </Link>

                <Link
                  to="/mental-wellbeing"
                  className="wh-pillar-preview wh-pillar-preview--mind"
                >
                  <span className="wh-pillar-icon wh-pillar-icon--mind" aria-hidden="true">
                    💜
                  </span>
                  <div>
                    <h3>Mental Wellbeing</h3>
                    <p>Mental wellness module — owned by Mahathi.</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="modules" className="wh-section">
        <div className="wh-container">
          <div className="wh-section-head">
            <span className="wh-badge wh-badge-brand">Three Connected Modules</span>
            <h2 className="wh-section-title">One platform, three distinct identities</h2>
            <p className="wh-section-subtitle">
              Each module has its own gentle colour identity while sharing navigation, design
              language, API architecture, and a single Supabase PostgreSQL database.
            </p>
          </div>

          <div className="wh-module-grid">
            {modules.map((mod) => (
              <article key={mod.id} className={`wh-module-card ${mod.cardClass}`}>
                <div className="wh-module-top">
                  <span className={`wh-pillar-icon ${mod.iconClass}`} aria-hidden="true">
                    {mod.icon}
                  </span>
                  <span className={`wh-badge ${mod.badgeClass}`}>{mod.badge}</span>
                </div>

                <h3 className="wh-module-title">{mod.name}</h3>
                <p className="wh-module-desc">{mod.description}</p>
                <div className="wh-module-meta">{mod.owner}</div>

                <Link to={mod.to} className={`wh-btn ${mod.btnClass}`}>
                  {mod.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wh-section wh-principles-band">
        <div className="wh-container">
          <div className="wh-principles-grid">
            <div className="wh-principle-card">
              <h3>Shared Architecture</h3>
              <p>
                Built as one React + Vite frontend and one Node.js + Express backend backed by a
                shared Supabase PostgreSQL database.
              </p>
            </div>
            <div className="wh-principle-card">
              <h3>Transparent Guidance</h3>
              <p>
                AI-powered nutrition estimates are clearly marked as approximate and editable, never
                presented as medical measurements.
              </p>
            </div>
            <div className="wh-principle-card">
              <h3>Designed for Clarity</h3>
              <p>
                Soft pastel themes, readable typography, and responsive layouts keep every screen
                calm and easy to navigate on any device.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="wh-section">
        <div className="wh-container">
          <div className="wh-spotlight">
            <div>
              <span className="wh-badge wh-badge-nutri">Starting With NutriHer</span>
              <h2>Smart, realistic food intelligence built for everyday meals</h2>
              <p>
                From logging dosa, idli, dal, and roti to scanning a lunch plate and suggesting
                affordable nutritional additions, NutriHer focuses on practical daily choices.
              </p>
              <Link to="/nutriher" className="wh-btn wh-btn-nutri">
                Go to NutriHer Shell
              </Link>
            </div>

            <ul className="wh-spotlight-list">
              {nutriHighlights.map((item) => (
                <li key={item.title} className="wh-spotlight-item">
                  {item.title}
                  <span>{item.desc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="wh-tip-ribbon" role="note">
            <span className="wh-tip-icon" aria-hidden="true">
              ⭐
            </span>
            <span>
              <strong>Smart Tip:</strong> Pair iron-rich dals and leafy greens with vitamin C foods
              like lemon or guava to help your body absorb nutrients better.
            </span>
          </div>
        </div>
      </section>
    </>
  )
}

export default HomePage
