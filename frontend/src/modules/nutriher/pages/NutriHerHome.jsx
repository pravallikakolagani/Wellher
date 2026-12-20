import { Link } from 'react-router-dom'

function NutriHerHome() {
  return (
    <section className="wh-placeholder-page">
      <div className="wh-container">
        <div className="wh-placeholder-card wh-placeholder-card--nutri">
          <span className="wh-badge wh-badge-nutri">NutriHer Module</span>
          <div className="wh-placeholder-icon wh-placeholder-icon--nutri" aria-hidden="true">
            🥗
          </div>
          <h1 className="wh-placeholder-title">Food intelligence, ready to build</h1>
          <p className="wh-placeholder-text">
            The NutriHer workspace shell is ready. In the upcoming stages, we will connect this
            module to Supabase and Express and build the food diary, macro and water tracking,
            meal planner, nutrition charts, AI Food Scanner, Budget Meal Generator, Nutrient Gap
            Analyzer, Indian food intelligence, substitutions, and Pantry-to-Meal tools.
          </p>
          <div className="wh-placeholder-meta">
            <span>
              Branch: <code>feature/nutriher</code>
            </span>
            <span>
              API prefix: <code>/api/nutriher</code>
            </span>
          </div>
          <div className="wh-placeholder-actions">
            <Link to="/" className="wh-btn wh-btn-nutri">
              Back to WellHer Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NutriHerHome
