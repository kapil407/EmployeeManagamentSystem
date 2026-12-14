import LeaveModeControls from "../Auth/LeaveSidebar.jsx";
import { motion } from "motion/react";
import { NavLink, useOutletContext } from "react-router-dom";
import {
  FaCalendarCheck,
  FaCalendarAlt,
  FaTasks,
  FaHome,
  FaUser,
  FaBell,
  FaHeadset,
  FaWallet,
} from "react-icons/fa";

const MotionNavLink = motion.create(NavLink);
const links = [
  { name: "Dashboard", path: "/", icon: FaHome },
  { name: "My Profile", path: "/my-profile", icon: FaUser },
  { name: "Attendence", path: "/my-attendence", icon: FaCalendarCheck },
  { name: "Apply Leave", path: "/apply-leave", icon: FaCalendarAlt },
  { name: "My Salary", path: "/salary", icon: FaWallet },
  { name: "My Tasks", path: "/my-tasks", icon: FaTasks },
  { name: "Notifications", path: "/notification", icon: FaBell },
];

const EmployeeSideBar = () => {
  const context = useOutletContext();
  const visibleLinks = context?.leaveMode
    ? links.filter(link => ["/my-profile", "/apply-leave"].includes(link.path))
    : links;
  const { unread = 0 } = context ?? {};
  
  return (
    <motion.aside className="border border-white/28 backdrop-blur-sm  mt-1 mb-1 mx-2 rounded-xl min-w-[16%] shrink-0 p-1 bg-white/5 justify-between flex flex-col h-[99%]">
      <img
        src="/ManagerLogo.png"
        alt="EmpManage"
        className="rounded-xl h-15  object-cover  bg-center w-full"
      />
      <nav className="flex flex-col   gap-8  mb-1  text-gray-500">
        {visibleLinks.map(({ name, path, icon: Icon }) => (
          <MotionNavLink
            key={path}
            to={path}
            aria-label={path === "/notification" && unread > 0 ? `Notifications, ${unread} unread` : undefined}
            className="relative flex items-center gap-3 rounded-xl px-4 py-2 text-lg font-semibold text-white "
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-white/25  "
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 50,
                    }}
                  />
                )}

                <Icon className="relative z-10" size={25} />
                <span className="relative z-10">{name}</span>
                {path === "/notification" && unread > 0 && (
                  <span aria-hidden="true" className="relative z-10 ml-auto min-w-6 rounded-full bg-rose-600 px-1.5 py-0.5 text-center text-xs font-bold tabular-nums text-white">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </>
            )}
          </MotionNavLink>
        ))}
      </nav>
      {context?.leaveMode && <LeaveModeControls {...context} />}
      <footer className="flex bg-white/15 text-gray-500 font-bold  items-center px-3 py-2 gap-4 text-xl rounded-xl">
        <FaHeadset />
        Need Help ? <br /> Contact Manager
      </footer>
    </motion.aside>
  );
};
export default EmployeeSideBar;
