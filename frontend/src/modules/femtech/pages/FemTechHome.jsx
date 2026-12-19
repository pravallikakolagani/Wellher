import { Link } from 'react-router-dom'

function FemTechHome() {
  return (
    <section className="wh-placeholder-page">
      <div className="wh-container">
        <div className="wh-placeholder-card wh-placeholder-card--fem">
          <span className="wh-badge wh-badge-fem">FemTech Module</span>
          <div className="wh-placeholder-icon wh-placeholder-icon--fem" aria-hidden="true">
            🌸
          </div>
          <h1 className="wh-placeholder-title">FemTech space reserved</h1>
          <p className="wh-placeholder-text">
            This module is owned by Oggu Shivani (Developer 2, <code>oggushivani</code>). Features,
            pages, and workflows will be added here once agreed upon and built on the FemTech
            branch.
          </p>
          <div className="wh-placeholder-meta">
            <span>
              Branch: <code>feature/femtech</code>
            </span>
            <span>
              Folder: <code>frontend/src/modules/femtech/</code>
            </span>
            <span>
              API prefix: <code>/api/femtech</code>
            </span>
          </div>
          <div className="wh-placeholder-actions">
            <Link to="/" className="wh-btn wh-btn-fem">
              Back to WellHer Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FemTechHome
