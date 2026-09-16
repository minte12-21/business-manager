import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Shop from './pages/Shop.jsx';
import Transportation from './pages/Transportation.jsx';
import Printing from './pages/Printing.jsx';
import Settings from './pages/Settings.jsx';
import ProtectedLayout from './components/ProtectedLayout.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/transport" element={<Transportation />} />
          <Route path="/printing" element={<Printing />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
