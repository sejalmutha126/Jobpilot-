import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Applied from "./pages/Applied";
import AddJob from "./pages/AddJob";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import Wishlist from "./pages/Wishlist";

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/add-job" element={<AddJob />} />
        <Route path="/analyze" element={<ResumeAnalyzer />} />
        {/* Main Routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/applied" element={<Applied />} />
        <Route path="/wishlist" element={<Wishlist />} />
      </Routes>
    </Router>
  );
}

export default App;
