import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { IoNotifications, IoPerson } from "react-icons/io5";
import { motion, AnimatePresence } from "motion/react";

const navigation = [
  { label: "Dashboard", path: "/" },
  { label: "Employees", path: "/all-employee" },
  { label: "Manager", path: "/all-manager" },
  { label: "Department", path: "/all-department" },
  { label: "Report", path: "/report" },
];

const NavBarHandler = ({ dashboard = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const notificationItems = [
    { label: "Leave", path: "/admin-notification/leave" },
    { label: "Tasks", path: "/admin-notification/tasks" },
    { label: "Attendance", path: "/admin-notification/attendance" },
    { label: "Announcements", path: "/admin-notification/announcements" },
  ];

  return (
    <div className={dashboard ? "relative z-10 shrink-0 border-b border-sky-200/15 bg-slate-950/55 backdrop-blur-xl" : "w-screen h-[10%]"}>
      <div className={dashboard ? "mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-2 px-2 py-1 sm:px-7 lg:px-10" : "flex h-full items-center justify-between bg-white/5"}>
        {/* Logo */}
        <Link to="/" className="ml-2 pt-2 pb-2 object-cover">
          <img
            src={"/Logo.png"}
            alt="logo"
            className="h-15 w-20 object-cover rounded-lg"
          />
        </Link>

        <nav aria-label="Admin" className={dashboard ? "order-last flex w-full items-center gap-1 overflow-x-auto pb-0.5 sm:order-none sm:w-auto sm:flex-1 sm:justify-center" : "contents"}>
          {navigation.map(({ label, path }) => (
            <Link
              key={path}
              to={path}
              aria-current={location.pathname === path ? "page" : undefined}
              className="relative shrink-0 whitespace-nowrap rounded-md px-2 py-2.5 font-semibold text-white hover:text-cyan-200 sm:px-3"
            >
              {label}
              {location.pathname === path && (
                <motion.div
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-cyan-200"
                  layoutId="underline"
                />
              )}
            </Link>
          ))}
        </nav>

        <div
          className={dashboard ? "relative ml-auto py-2 sm:ml-0" : "relative py-2.5"}
          onMouseEnter={() => setIsNotifOpen(true)}
          onMouseLeave={() => setIsNotifOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setIsNotifOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.querySelector("button")?.focus();
              setIsNotifOpen(false);
            }
          }}
        >
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={isNotifOpen}
            onClick={() => setIsNotifOpen(true)}
            className="relative flex items-center rounded-md p-1 text-white"
          >
            <IoNotifications size={25} className="text-red-500 object-cover" />
            {location.pathname.startsWith("/admin-notification") && (
              <motion.div
                className="absolute left-0 right-0 -bottom-2 h-[2px] bg-red-600"
                layoutId="underline"
              />
            )}
          </button>

          <AnimatePresence>
            {isNotifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 rounded-xl bg-neutral-900/95 backdrop-blur-md border border-white/10 shadow-xl py-2 z-50"
              >
                {notificationItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      navigate(item.path);
                      setIsNotifOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <motion.button
          aria-label="Admin profile"
          onClick={() => navigate("/admin-profile")}
          className="text-white mr-4 rounded-md font-semibold cursor-pointer relative py-2.5"
        >
          <IoPerson className="text-blue-500 text-2xl" />
          {location.pathname === "/admin-profile" && (
            <motion.div
              className="absolute left-0 right-0 bottom-0 mt-2.5 h-[2px] bg-blue-600"
              layoutId="underline"
            />
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default NavBarHandler;
