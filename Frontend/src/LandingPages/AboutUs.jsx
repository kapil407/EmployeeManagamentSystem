import { motion } from "motion/react";
import Footer from "./Footer.jsx";

const pillars = [
  {
    title: "Simple",
    desc: "Manage employees, tasks, attendance, and leaves from one easy-to-use platform.",
  },
  {
    title: "Secure",
    desc: "Role-based access and secure authentication help protect organizational data.",
  },
  {
    title: "Organized",
    desc: "Keep employee information, attendance, tasks, and leave management organized in one place.",
  },
];

const AboutUs = () => {
  return (
    <div
      style={{
        backgroundImage: `url('/public.avif')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="min-h-screen w-full flex flex-col justify-between bg-slate-900 overflow-x-hidden"
    >
      <section className="flex-1 flex items-center text-white w-full px-6 md:px-10 py-16">
        <div className="max-w-6xl mx-auto w-full">
          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="text-3xl sm:text-4xl font-bold text-center mb-5"
          >
            About EmpManage
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-slate-300 text-center font-semibold max-w-3xl mx-auto text-base sm:text-lg leading-relaxed"
          >
            EmpManage is a modern employee management system designed to
            simplify how organizations manage their employees and daily
            operations.
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {pillars.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.1,
                  ease: "easeOut",
                }}
                whileHover={{ scale: 1.04 }}
                style={{ boxShadow: "0px 0px 15px rgba(29, 195, 233, 0.35)" }}
                className="bg-white/5 hover:bg-white/10 backdrop-blur-md p-6 rounded-xl border border-slate-600/80 hover:border-cyan-400/60 transition-colors"
              >
                <h2 className="text-xl font-bold text-cyan-400 mb-3">
                  {item.title}
                </h2>
                <p className="text-slate-200 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;