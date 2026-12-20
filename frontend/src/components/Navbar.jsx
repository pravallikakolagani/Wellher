import { Link, NavLink } from 'react-router-dom'
import wellherLogo from '../assets/wellher-lotus.svg'
import './Navbar.css'

const modulePills = [
  {
    to: '/nutriher',
    title: 'NutriHer',
    subtitle: 'Eat Smart. Live Well.',
    icon: '🍎',
    modifier: 'nutri',
  },
  {
    to: '/femtech',
    title: 'FemTech',
    subtitle: 'Thrive Every Stage',
    icon: '♀',
    modifier: 'fem',
  },
  {
    to: '/mental-wellbeing',
    title: 'Mental Wellbeing',
    subtitle: 'Mind Calm. Life Balanced.',
    icon: '🧠',
    modifier: 'mind',
  },
]

function Navbar({ onToggleSidebar, sidebarOpen }) {
  return (
    <header className="wh-header">
      <div className="wh-topbar-inner">
        <div className="wh-topbar-left">
          <button
            type="button"
            className="wh-menu-toggle"
            aria-label="Toggle sidebar navigation"
            aria-expanded={sidebarOpen}
            onClick={onToggleSidebar}
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>

          <Link to="/" className="wh-brand">
            <img src={wellherLogo} alt="" className="wh-brand-logo" />
            <span className="wh-brand-text">
              <span className="wh-brand-name">WellHer</span>
              <span className="wh-brand-tagline">Healthy You, Happier You ♡</span>
            </span>
          </Link>
        </div>

        <span className="wh-topbar-divider" aria-hidden="true" />

        <nav className="wh-pill-nav" aria-label="Module quick navigation">
          {modulePills.map((pill) => (
            <NavLink
              key={pill.to}
              to={pill.to}
              className={({ isActive }) =>
                ['wh-pill-tab', `wh-pill-tab--${pill.modifier}`, isActive ? 'active' : '']
                  .filter(Boolean)
                  .join(' ')
              }
            >
              <span
                className={`wh-pill-icon wh-pill-icon--${pill.modifier}`}
                aria-hidden="true"
              >
                {pill.icon}
              </span>
              <span className="wh-pill-text">
                <span className="wh-pill-title">{pill.title}</span>
                <span className="wh-pill-sub">{pill.subtitle}</span>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="wh-topbar-right">
          <Link to="/nutriher" className="wh-icon-btn" aria-label="Open NutriHer updates">
            <span aria-hidden="true">🔔</span>
            <span className="wh-notif-dot" aria-hidden="true" />
          </Link>

          <div className="wh-user-chip" aria-label="Active workspace profile">
            <span className="wh-avatar" aria-hidden="true">
              W
            </span>
            <span className="wh-user-name">WellHer</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
