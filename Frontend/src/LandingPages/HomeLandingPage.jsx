import { Link, useLocation } from "react-router-dom";
import { FaCircleCheck } from "react-icons/fa6";
import { FaShieldAlt, FaBolt, FaCircle } from "react-icons/fa";
import { IoIosArrowRoundForward } from "react-icons/io";
import { motion } from "motion/react";
import PublicNavbar from "../Home/PublicNavbar";
import FeaturesLandingPage from "./FeaturesPage";
import AboutUs from "./AboutUs";
import { useEffect } from "react";
import { FiCheckCircle } from "react-icons/fi";

const rightHighlights = [
  {
    title: "Structure Your Organization",
    desc: "Create departments, define reporting hierarchies, and assign clear responsibilities across your entire workforce.",
  },
  {
    title: "Automate Daily Operations",
    desc: "Handle shift timings, IST working hour calculations, and leave approvals without manual follow-ups.",
  },
  {
    title: "Track & Optimize Performance",
    desc: "Review department-wise attendance trends, active tasks, and team productivity in one workspace.",
  },
];

const HomeLandingPage = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.state?.scrollTo) {
      const id = location.state.scrollTo;

      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
      }, 120);

      return () => clearTimeout(timer);
    }
  }, [location.state]);

  return (
    <>
      <div
        style={{
          backgroundImage: `url('/public.avif')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
        id="Home"
        className="h-screen w-screen overflow-x-hidden"
      >
        <PublicNavbar />

        <div className="flex justify-between w-full h-full items-center overflow-x-hidden">
          {/* left side box */}
          <div className="w-[45%] h-full text-white flex flex-col justify-evenly items-center">
            <div className="h-[10%]"></div>

            <motion.div
              animate={{
                boxShadow: "0px 0px 20px rgba(15, 127, 239, 0.7)",
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="flex gap-2 items-center border font-bold border-slate-600 px-3 rounded-xl bg-white/5 backdrop-blur-lg text-blue-400 py-2"
            >
              <FaCircle className="text-gray-200" />
              <h1 className="text-gray-200">Employee Management System</h1>
            </motion.div>

            <motion.div
              animate={{
                boxShadow: "0px 0px 15px rgba(22, 142, 201, 0.7)",
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="flex border border-white/5 backdrop-blur-lg flex-col gap-2 p-2.5 rounded-lg"
            >
              <h1 className="text-5xl font-black">Manage Your Team.</h1>
              <h1 className="text-5xl font-black text-cyan-400">
                Simplify Your Work.
              </h1>
            </motion.div>

            <motion.div
              transition={{ duration: 0.8, ease: "easeOut" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-xl text-gray-100 mr-15 backdrop-blur-lg px-2 font-bold rounded-xl">
                One platform to manage employees, attendance, <br /> tasks,
                leaves and departments efficiently
              </h1>
            </motion.div>

            <div className="flex gap-2 justify-evenly w-[50%]">
              <motion.div
                whileHover={{ scale: 1.05 }}
                animate={{
                  boxShadow: "0px 0px 15px rgba(201, 233, 240, 0.4)",
                }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="flex justify-center items-center px-2 bg-blue-600 font-bold rounded-xl"
              >
                <Link to="/" className="px-3 py-2">
                  Get Started
                </Link>
                <IoIosArrowRoundForward size={20} />
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                animate={{
                  boxShadow: "0px 0px 15px rgba(62, 84, 228, 0.7)",
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="flex rounded-xl border-2 justify-center items-center px-4 border-blue-600"
              >
                <Link to="/login" className="px-3 py-2 font-bold">
                  Login
                </Link>
              </motion.div>
            </div>

            <motion.div
              transition={{ duration: 0.8, ease: "easeOut" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="flex gap-4"
            >
              <div className="flex justify-center gap-2 items-center">
                <FaCircleCheck size={38} className="text-green-500" />
                <div className="flex w-auto flex-col justify-center">
                  <h1 className="text-xl">Easy to use</h1>
                  <h1 className="text-gray-400">clean and modern UI</h1>
                </div>
              </div>

              <div className="flex justify-center gap-2 items-center">
                <FaShieldAlt size={38} className="text-purple-500" />
                <div className="flex w-auto flex-col justify-center">
                  <h1 className="text-xl">Secure</h1>
                  <h1 className="text-gray-400">Your data is safe</h1>
                </div>
              </div>

              <div className="flex justify-center gap-2 items-center">
                <FaBolt size={38} className="text-yellow-400" />
                <div className="flex w-auto flex-col justify-center">
                  <h1 className="text-xl">For Every Team</h1>
                  <h1 className="text-gray-400">Admin, Manager, Employee</h1>
                </div>
              </div>
            </motion.div>
          </div>

          {/* right highlights box */}
          <motion.div
            transition={{ duration: 0.8, ease: "easeOut" }}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="w-[53%] mr-8 text-white mt-8 gap-6 h-[82%] flex items-center justify-center flex-col"
          >
            {rightHighlights.map((item) => (
              <motion.div
                key={item.title}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.25 }}
                className="w-full max-w-xl bg-white/5 border border-white/10 hover:border-sky-400/50 p-6 backdrop-blur-md rounded-xl transition-colors"
              >
                <div className="flex items-center gap-4 mb-1.5">
                  <motion.span
                    whileInView={{
                      boxShadow: "0px 0px 27px rgba(241, 244, 245, 0.8)",
                    }}
                    className="rounded-full bg-white/8 p-1"
                  >
                    <FiCheckCircle className="w-5 h-5 text-sky-400 shrink-0" />
                  </motion.span>
                  <h2 className="text-xl font-bold">{item.title}</h2>
                </div>
                <p className="ml-11 text-gray-200 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <div id="Feature" className="overflow-x-hidden w-full">
        <FeaturesLandingPage />
      </div>
      <div id="AboutUs" className="overflow-x-hidden w-full">
        <AboutUs />
      </div>
    </>
  );
};

export default HomeLandingPage;