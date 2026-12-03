import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Explore from './pages/Explore'
import Contact from './pages/Contact'

const Router = ({ homeElement }) => {
  return (
    <Routes>
        <Route path="/" element={homeElement || <Home />}/>
        <Route path="/about" element={<About />}/>
        <Route path="/explore" element={<Explore />}/>
        <Route path="/contact" element={<Contact />}/>
    </Routes>
  )
}

export default Router