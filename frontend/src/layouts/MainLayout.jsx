import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function MainLayout() {
  return (
    <div className="wh-app-shell">
      <Navbar />
      <main className="wh-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
