import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import wellherLogo from '../assets/wellher-lotus.svg'
import './Navbar.css'

const navItems = [
  { to: '/', label: 'Home', end: true, modifier: '' },
  { to: '/nutriher', label: 'NutriHer', end: false, modifier: 'nutri' },
  { to: '/femtech', label: 'FemTech', end: false, modifier: 'fem' },
  {
    to: '/mental-wellbeing',
    label: 'Mental Wellbeing',
    end: false,
    modifier: 'mind',
  },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleClose = () => setMenuOpen(false)

  return (
    <header className="wh-header">
      <div className="wh-container wh-nav-inner">
        <Link to="/" className="wh-brand" onClick={handleClose}>
          <img src={wellherLogo} alt="" className="wh-brand-logo" />
          <span className="wh-brand-text">
            <span className="wh-brand-name">WellHer</span>
            <span className="wh-brand-tagline">Healthy You, Happier You</span>
          </span>
        </Link>

        <button
          type="button"
          className="wh-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav aria-label="Primary navigation">
          <ul className={`wh-nav-links ${menuOpen ? 'is-open' : ''}`}>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={handleClose}
                  className={({ isActive }) =>
                    [
                      'wh-nav-link',
                      item.modifier ? `wh-nav-link--${item.modifier}` : '',
                      isActive ? 'active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')
                  }
                >
                  {item.modifier && (
                    <span
                      className={`wh-nav-dot wh-nav-dot--${item.modifier}`}
                      aria-hidden="true"
                    />
                  )}
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
