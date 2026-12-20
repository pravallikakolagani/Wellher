import { Link, NavLink } from 'react-router-dom'
import wellherLogo from '../assets/wellher-lotus.svg'
import './Sidebar.css'

const nutriherSubItems = [
  { label: 'Food Diary', to: '/nutriher?tab=diary' },
  { label: 'AI Food Scanner', to: '/nutriher?tab=scanner' },
  { label: 'Meal Planner', to: '/nutriher?tab=planner' },
  { label: 'Budget Meals', to: '/nutriher?tab=planner' },
  { label: 'Gap Analyzer', to: '/nutriher?tab=insights' },
  { label: 'Swaps & Pantry', to: '/nutriher?tab=tools' },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      <div
        className={`wh-sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`wh-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Sidebar navigation">
        <nav className="wh-sidebar-nav">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) => `wh-side-link ${isActive ? 'active' : ''}`}
          >
            <span className="wh-side-icon" aria-hidden="true">
              🏠
            </span>
            <span>Home</span>
          </NavLink>

          <div className="wh-side-group">
            <NavLink
              to="/nutriher"
              onClick={onClose}
              className={({ isActive }) => `wh-side-link ${isActive ? 'active' : ''}`}
            >
              <span className="wh-side-icon" aria-hidden="true">
                🥗
              </span>
              <span>NutriHer</span>
              <span className="wh-side-badge">Live</span>
            </NavLink>

            <ul className="wh-side-sublist">
              {nutriherSubItems.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} onClick={onClose} className="wh-side-sublink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <NavLink
            to="/femtech"
            onClick={onClose}
            className={({ isActive }) => `wh-side-link ${isActive ? 'active' : ''}`}
          >
            <span className="wh-side-icon" aria-hidden="true">
              ♀
            </span>
            <span>FemTech</span>
            <span className="wh-side-badge">Soon</span>
          </NavLink>

          <NavLink
            to="/mental-wellbeing"
            onClick={onClose}
            className={({ isActive }) => `wh-side-link ${isActive ? 'active' : ''}`}
          >
            <span className="wh-side-icon" aria-hidden="true">
              🧠
            </span>
            <span>Mental Wellbeing</span>
            <span className="wh-side-badge">Soon</span>
          </NavLink>
        </nav>

        <div className="wh-sidebar-footer-card">
          <img src={wellherLogo} alt="" className="wh-sidebar-lotus" />
          <p className="wh-sidebar-mantra">
            Healthy You,
            <br />
            Happier Tomorrow ♡
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
