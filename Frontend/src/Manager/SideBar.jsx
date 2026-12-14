import LeaveModeControls from "../Auth/LeaveSidebar.jsx";
import { motion } from "motion/react";
import { NavLink, useOutletContext } from "react-router-dom";
import {
  FaUsers,
  FaCalendarCheck,
  FaCalendarAlt,
  FaTasks,
  FaHome,
  FaUser,
  FaBell,
  FaHeadset,
} from "react-icons/fa";
import ManagerLogo from '../../public/ManagerLogo.png'

const MotionNavLink = motion.create(NavLink);
const links = [
  { name: "Dashboard", path: "/", icon: FaHome },
  { name: "My Profile", path: "/my-profile", icon: FaUser },
  { name: "Team Member", path: "/team-member", icon: FaUsers },
  { name: "Team Attendence", path: "/attendence", icon: FaCalendarCheck },
  { name: "Team Leave", path: "/leave", icon: FaCalendarAlt },
  { name: "Tasks", path: "/my-tasks", icon: FaTasks },
  { name: "Notifications", path: "/notification", icon: FaBell },
  {name:"Apply Leave", path:'/apply-leave', icon:FaCalendarAlt}
];

const SideBar = () => {
  const context = useOutletContext();
  const visibleLinks = context?.leaveMode
    ? links.filter(link => ["/my-profile", "/apply-leave"].includes(link.path))
    : links;
  const { counts = {} } = context ?? {};
  const unread = Object.values(counts).reduce((total, count) => total + count, 0);
  return (
    <motion.aside className="border border-slate-700 mt-1 mb-1 mx-2  backdrop-blur-sm rounded-xl min-w-[16%] shrink-0 p-1 bg-white/5 justify-evenly flex flex-col">
      <img
        src={ManagerLogo}
        alt="#logo"
        className="rounded-xl h-15 mb-4 object-cover bg-center w-full"
      />
      <nav className="flex flex-col mb-3 text-white  gap-5 ">
        {visibleLinks.map(({ name, path, icon: Icon }) => (
          <MotionNavLink
            key={path}
            to={path}
            aria-label={path === "/notification" && unread > 0 ? `Notifications, ${unread} unread` : undefined}
            className="relative flex items-center gap-3 rounded-xl px-4 py-2 text-lg font-semibold text-gray-300"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-white/8 "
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
                  <span aria-hidden="true" className="relative z-10 ml-auto rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </>
            )}
          </MotionNavLink>
        ))}
        
      </nav>
      {context?.leaveMode && <LeaveModeControls {...context} />}
      <footer className="flex bg-white/5 backdrop-blur-xl text-white items-center px-3 py-2  gap-4 text-xl rounded-xl">
        <FaHeadset />
        Need Help ? <br /> Contact HR
      </footer>
    </motion.aside>
  );
};
export default SideBar;
