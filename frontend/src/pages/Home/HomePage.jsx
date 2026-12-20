import { Link } from 'react-router-dom'
import heroWellnessArt from '../../assets/hero-wellness.jpg'
import nutriherCardArt from '../../assets/card-nutriher.jpg'
import femtechCardArt from '../../assets/card-femtech.jpg'
import mindCardArt from '../../assets/card-mind.jpg'
import './HomePage.css'

const TODAY_LABEL = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
}).format(new Date())

const quickActions = [
  {
    to: '/nutriher?tab=diary',
    label: 'Log Nutrition',
    icon: '🥗',
    iconClass: 'wh-quick-icon--nutri',
    featured: true,
  },
  {
    to: '/nutriher?tab=scanner',
    label: 'AI Food Scanner',
    icon: '📸',
    iconClass: 'wh-quick-icon--scan',
  },
  {
    to: '/nutriher?tab=planner',
    label: 'Budget Meals',
    icon: '🪙',
    iconClass: 'wh-quick-icon--budget',
  },
  {
    to: '/femtech',
    label: 'FemTech Space',
    icon: '🌸',
    iconClass: 'wh-quick-icon--fem',
  },
  {
    to: '/mental-wellbeing',
    label: 'Mental Wellbeing',
    icon: '🪷',
    iconClass: 'wh-quick-icon--mind',
  },
]

const moduleCards = [
  {
    id: 'nutriher',
    title: 'NutriHer',
    subtitle: 'Eat Smart. Live Well.',
    description:
      'Get personalised meal ideas, track calories and Indian dishes, spot nutrient gaps, and plan budget-friendly meals.',
    icon: '🥬',
    iconClass: 'wh-mod-icon--nutri',
    cardClass: 'wh-mod-card--nutri',
    ctaClass: 'wh-mod-cta--nutri',
    ctaLabel: 'Explore NutriHer →',
    to: '/nutriher',
    image: nutriherCardArt,
    imageAlt: 'Healthy pastel breakfast bowl with fruit and grains',
  },
  {
    id: 'femtech',
    title: 'FemTech',
    subtitle: 'Thrive Every Stage.',
    description:
      "Dedicated women's health module space inside WellHer. Final features are owned by Oggu Shivani (Developer 2).",
    icon: '♀',
    iconClass: 'wh-mod-icon--fem',
    cardClass: 'wh-mod-card--fem',
    ctaClass: '',
    ctaLabel: 'Explore FemTech →',
    to: '/femtech',
    image: femtechCardArt,
    imageAlt: 'Pastel pink calendar and blossoms illustration',
  },
  {
    id: 'mental-wellbeing',
    title: 'Mental Wellbeing',
    subtitle: 'Mind Calm. Life Balanced.',
    description:
      'Dedicated mental wellness module space inside WellHer. Final features are owned by Mahathi (Developer 3).',
    icon: '🧠',
    iconClass: 'wh-mod-icon--mind',
    cardClass: 'wh-mod-card--mind',
    ctaClass: 'wh-mod-cta--mind',
    ctaLabel: 'Explore Wellbeing →',
    to: '/mental-wellbeing',
    image: mindCardArt,
    imageAlt: 'Calm balancing stones and glowing candle illustration',
  },
]

function HomePage() {
  return (
    <div className="wh-dash">
      <div className="wh-dash-top">
        <div className="wh-dash-main-col">
          {/* Welcome Hero Banner */}
          <section className="wh-hero-card" aria-label="Welcome to WellHer">
            <div className="wh-hero-copy">
              <div className="wh-hero-script">
                <span>Welcome to</span>
                <span className="wh-hero-sparkle" aria-hidden="true">
                  ✦
                </span>
              </div>
              <h1 className="wh-hero-brand">
                WELLHER <span className="wh-hero-heart">♡</span>
              </h1>
              <p className="wh-hero-desc">
                A smarter, kinder and more personal companion for every stage of your wellness
                journey.
              </p>
              <Link to="/nutriher" className="wh-btn wh-btn-primary wh-hero-cta">
                Explore Your Wellness →
              </Link>
            </div>

            <div className="wh-hero-art-wrap">
              <img
                src={heroWellnessArt}
                alt="Serene woman hugging a glowing pink heart surrounded by petals and leaves"
                className="wh-hero-art"
              />
              <div className="wh-hero-note" aria-hidden="true">
                Take care of
                <br />
                yourself ♡
              </div>
            </div>
          </section>

          {/* 5 Quick Action Cards */}
          <section className="wh-quick-row" aria-label="Quick actions">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className={`wh-quick-card ${action.featured ? 'wh-quick-card--featured' : ''}`}
              >
                <span className={`wh-quick-icon ${action.iconClass}`} aria-hidden="true">
                  {action.icon}
                </span>
                <span>{action.label}</span>
              </Link>
            ))}
          </section>
        </div>

        {/* Right Summary Card */}
        <aside className="wh-today-card" aria-label="Today's Wellness">
          <div className="wh-today-head">
            <span className="wh-today-cal" aria-hidden="true">
              📅
            </span>
            <div>
              <h2 className="wh-today-title">Today&apos;s Wellness</h2>
              <p className="wh-today-date">{TODAY_LABEL}</p>
            </div>
          </div>

          <div className="wh-score-ring" aria-label="Sample wellness goal preview: 78 percent">
            <div className="wh-score-ring-inner">
              <span className="wh-score-value">78%</span>
              <span className="wh-score-label">Wellness Goal</span>
            </div>
          </div>

          <div className="wh-today-metrics">
            <div className="wh-metric-row">
              <span aria-hidden="true">🔥</span>
              <span>
                1250 <span className="wh-metric-sub">/ 2000 kcal</span>
              </span>
            </div>
            <div className="wh-metric-row">
              <span aria-hidden="true">💧</span>
              <span>
                1.5 <span className="wh-metric-sub">/ 2.5 L water</span>
              </span>
            </div>
            <div className="wh-metric-row">
              <span aria-hidden="true">🌱</span>
              <span>
                Indian foods <span className="wh-metric-sub">28 ready</span>
              </span>
            </div>
          </div>

          <div className="wh-today-pill">
            <span aria-hidden="true">⭐</span>
            <span>You&apos;re on track! Keep going ♡</span>
          </div>
          <p className="wh-today-preview-note">Preview snapshot — live data connects in NutriHer</p>
        </aside>
      </div>

      {/* 3 Illustrated Module Cards */}
      <section className="wh-mod-row" aria-label="WellHer modules">
        {moduleCards.map((mod) => (
          <article key={mod.id} className={`wh-mod-card ${mod.cardClass}`}>
            <div className="wh-mod-copy">
              <div className="wh-mod-head">
                <span className={`wh-mod-icon ${mod.iconClass}`} aria-hidden="true">
                  {mod.icon}
                </span>
                <div>
                  <h2 className="wh-mod-title">{mod.title}</h2>
                  <p className="wh-mod-sub">{mod.subtitle}</p>
                </div>
              </div>

              <p className="wh-mod-desc">{mod.description}</p>

              <Link to={mod.to} className={`wh-mod-cta ${mod.ctaClass}`}>
                {mod.ctaLabel}
              </Link>
            </div>

            <img src={mod.image} alt={mod.imageAlt} className="wh-mod-art" />
          </article>
        ))}
      </section>

      {/* Bottom Insights Strip */}
      <section className="wh-insights-bar" aria-label="Wellness insights and tip of the day">
        <div className="wh-insight-item">
          <span className="wh-insight-icon" aria-hidden="true">
            ⭐
          </span>
          <div>
            <h3 className="wh-insight-title">Your Personalised Insights</h3>
            <p className="wh-insight-desc">Based on your meal logs and daily goals</p>
          </div>
        </div>

        <div className="wh-insight-item">
          <span className="wh-insight-icon" aria-hidden="true">
            💡
          </span>
          <div>
            <h3 className="wh-insight-title">Tip of the Day</h3>
            <p className="wh-insight-desc">
              &ldquo;Pair iron-rich dal with lemon or guava to boost absorption.&rdquo;
            </p>
          </div>
        </div>

        <div className="wh-insight-item">
          <span className="wh-insight-icon" aria-hidden="true">
            🔥
          </span>
          <div>
            <h3 className="wh-insight-title">Daily Wellness Focus</h3>
            <p className="wh-insight-desc">Log meals &amp; water to build your streak</p>
          </div>
        </div>

        <Link to="/nutriher" className="wh-insight-arrow" aria-label="Open NutriHer">
          ›
        </Link>
      </section>
    </div>
  )
}

export default HomePage
