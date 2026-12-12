import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";

const MotionLink = motion(Link);

const NAV_ITEMS = [
  { id: "Home", label: "Home" },
  { id: "Feature", label: "Feature" },
  { id: "AboutUs", label: "About" },
];

const PublicNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("Home");

  useEffect(() => {
    if (location.pathname !== "/") return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180; // Navbar offset

      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  const handleNav = (id) => {
    setActiveSection(id);

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
      return;
    }

    const target = document.getElementById(id);
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  return (
    <nav
      style={{
        backgroundImage: `url('/public.avif')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="fixed top-0 left-0 z-50 flex justify-between items-center h-16 w-full px-4 md:px-2 border-b border-white/10 backdrop-blur-md"
    >
      <button
        type="button"
        onClick={() => handleNav("Home")}
        className="cursor-pointer shrink-0"
      >
        <img
          src="/HomeLogo.png"
          alt="HomeLogo"
          className="h-22 w-auto object-contain"
        />
      </button>

      <div className="flex items-center gap-6 md:gap-8 text-white">
        {NAV_ITEMS.map(({ id, label }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`relative py-1 text-base md:text-lg font-bold transition-colors cursor-pointer ${
                isActive ? "text-cyan-400" : "text-white hover:text-blue-400"
              }`}
            >
              {label}
              {isActive && (
                <motion.div
                  layoutId="activeNavUnderline"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full bg-cyan-400"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <MotionLink
          to="/login"
          className="bg-white/5 px-4 py-1.5 rounded-lg border-2 border-blue-600 text-white font-bold hover:bg-blue-600 transition-colors"
        >
          Login
        </MotionLink>
        {/* <MotionLink
          to="/sign-up"
          className="bg-blue-500 hover:bg-blue-600 px-3.5 py-2 rounded-lg text-white font-bold transition-colors"
        >
          Sign Up
        </MotionLink> */}
      </div>
    </nav>
  );
};

export default PublicNavbar;