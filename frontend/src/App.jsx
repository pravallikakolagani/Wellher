import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import HomePage from './pages/Home/HomePage'
import { nutriherRoutes } from './modules/nutriher/routes'
import { femtechRoutes } from './modules/femtech/routes'
import { mentalWellbeingRoutes } from './modules/mental-wellbeing/routes'

function NotFoundPage() {
  return (
    <section className="wh-placeholder-page">
      <div className="wh-container">
        <div className="wh-placeholder-card">
          <span className="wh-badge wh-badge-brand">Page Not Found</span>
          <h1 className="wh-placeholder-title">We couldn&apos;t find that page</h1>
          <p className="wh-placeholder-text">
            The link you opened doesn&apos;t exist inside WellHer. Return home to explore the
            available modules.
          </p>
          <div className="wh-placeholder-actions">
            <Link to="/" className="wh-btn wh-btn-primary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          {nutriherRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
          {femtechRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
          {mentalWellbeingRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
