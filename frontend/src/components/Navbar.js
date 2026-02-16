import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark shadow-sm sticky-top"
      style={{
        background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)"
      }}
    >
      <div className="container-fluid px-4">

        {/* Brand */}
        <Link
          className="navbar-brand fw-bold fs-4 d-flex align-items-center"
          to="/dashboard"
          style={{ letterSpacing: "0.5px" }}
        >
          <span className="me-2" style={{ fontSize: "1.5rem" }}>🚀</span>
          <span className="bg-gradient-text">JobPilot</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-sm"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Links */}
        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">

            <li className="nav-item mx-1">
              <Link
                className={`nav-link px-3 py-2 rounded ${
                  isActive("/dashboard")
                    ? "bg-light bg-opacity-10 text-warning fw-bold"
                    : "text-light"
                }`}
                to="/dashboard"
              >
                📊 Dashboard
              </Link>
            </li>

            <li className="nav-item mx-1">
              <Link
                className={`nav-link px-3 py-2 rounded ${
                  isActive("/applied")
                    ? "bg-light bg-opacity-10 text-warning fw-bold"
                    : "text-light"
                }`}
                to="/applied"
              >
                📋 Applied
              </Link>
            </li>

            <li className="nav-item mx-1">
              <Link
                className={`nav-link px-3 py-2 rounded ${
                  isActive("/wishlist")
                    ? "bg-light bg-opacity-10 text-warning fw-bold"
                    : "text-light"
                }`}
                to="/wishlist"
              >
                ⭐ Wishlist
              </Link>
            </li>

            <li className="nav-item mx-1">
              <Link
                className={`nav-link px-3 py-2 rounded ${
                  isActive("/profile")
                    ? "bg-light bg-opacity-10 text-warning fw-bold"
                    : "text-light"
                }`}
                to="/profile"
              >
                👤 Profile
              </Link>
            </li>

            {/* NEW Resume Analyzer */}
            <li className="nav-item mx-1">
              <Link
                className={`nav-link px-3 py-2 rounded ${
                  isActive("/analyze")
                    ? "bg-light bg-opacity-10 text-warning fw-bold"
                    : "text-light"
                }`}
                to="/analyze"
              >
                🧠 Resume Analyzer
              </Link>
            </li>

          </ul>

          {/* Logout */}
          <div className="d-flex align-items-center">
            <button
              className="btn btn-outline-light px-4 py-2 rounded-pill fw-semibold"
              onClick={logout}
              style={{
                transition: "all 0.3s ease",
                borderWidth: "2px"
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .navbar-nav .nav-link:not(.active):hover {
          background-color: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }

        .bg-gradient-text {
          background: linear-gradient(90deg, #fff, #e0e0e0);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </nav>
  );
}

export default Navbar;
