import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Explore from './pages/Explore';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ListingDetail from './pages/ListingDetail';
import RequireAuth from './components/auth/RequireAuth';

const Router = ({ homeElement }) => {
  return (
    <Routes>
      <Route path="/" element={homeElement || <Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/explore"
        element={
          <RequireAuth>
            <Explore />
          </RequireAuth>
        }
      />
      <Route
        path="/listings/:listingType/:id"
        element={
          <RequireAuth>
            <ListingDetail />
          </RequireAuth>
        }
      />
    </Routes>
  );
};

export default Router;
