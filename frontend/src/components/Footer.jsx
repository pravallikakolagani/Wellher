import { Link } from 'react-router-dom'
import wellherLogo from '../assets/wellher-lotus.svg'
import './Footer.css'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="wh-footer">
      <div className="wh-container">
        <div className="wh-footer-inner">
          <div className="wh-footer-brand">
            <span className="wh-footer-brand-row">
              <img src={wellherLogo} alt="" className="wh-footer-logo" />
              <span className="wh-footer-title">WellHer</span>
            </span>
            <p className="wh-footer-note">
              One unified platform for nutrition, women&apos;s health, and mental wellbeing.
            </p>
          </div>

          <div className="wh-footer-links">
            <Link to="/">Home</Link>
            <Link to="/nutriher">NutriHer</Link>
            <Link to="/femtech">FemTech</Link>
            <Link to="/mental-wellbeing">Mental Wellbeing</Link>
          </div>
        </div>

        <div className="wh-footer-bottom">
          <span>© {CURRENT_YEAR} WellHer. Built collaboratively by a 3-developer team.</span>
          <span>Nutritional estimates are informational and not medical advice.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
