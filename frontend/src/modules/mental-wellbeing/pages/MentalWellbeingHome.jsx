import { Link } from 'react-router-dom'

function MentalWellbeingHome() {
  return (
    <section className="wh-placeholder-page">
      <div className="wh-container">
        <div className="wh-placeholder-card wh-placeholder-card--mind">
          <span className="wh-badge wh-badge-mind">Mental Wellbeing Module</span>
          <div className="wh-placeholder-icon wh-placeholder-icon--mind" aria-hidden="true">
            💜
          </div>
          <h1 className="wh-placeholder-title">Mental Wellbeing space reserved</h1>
          <p className="wh-placeholder-text">
            This module is owned by Mahathi (Developer 3, <code>mahathikanneboina-rgb</code>).
            Features, pages, and workflows will be added here once agreed upon and built on the
            Mental Wellbeing branch.
          </p>
          <div className="wh-placeholder-meta">
            <span>
              Branch: <code>feature/mental-wellbeing</code>
            </span>
            <span>
              Folder: <code>frontend/src/modules/mental-wellbeing/</code>
            </span>
            <span>
              API prefix: <code>/api/mental-wellbeing</code>
            </span>
          </div>
          <div className="wh-placeholder-actions">
            <Link to="/" className="wh-btn wh-btn-mind">
              Back to WellHer Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MentalWellbeingHome
