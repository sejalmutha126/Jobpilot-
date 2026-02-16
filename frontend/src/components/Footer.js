import { useEffect, useState } from "react";

function Footer() {
  const currentYear = new Date().getFullYear();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 200) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Scroll To Top Button */}
      {visible && (
        <button
          onClick={scrollToTop}
          style={{
            position: "fixed",
            bottom: "80px",
            right: "30px",
            backgroundColor: "#198754",
            color: "white",
            border: "none",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            fontSize: "22px",
            cursor: "pointer",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            zIndex: 1000,
          }}
        >
          ↑
        </button>
      )}

      {/* Footer */}
      <footer className="bg-dark text-light text-center py-3 mt-5">
        <div className="container">
          <p className="mb-1">© {currentYear} JobPilot</p>
          <small>Made by <strong>Sejal Mutha</strong></small>
        </div>
      </footer>
    </>
  );
}

export default Footer;
