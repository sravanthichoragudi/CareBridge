import React from 'react';
import { motion } from 'framer-motion';

export default function MetricCard({ title, value, icon: Icon, colorClass = "text-slate-400", cardClass, children }) {
  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.01, boxShadow: "0px 15px 30px rgba(0, 0, 0, 0.12)" }}
      className={`p-6 rounded-2xl flex items-center justify-between backdrop-blur-sm border ${cardClass}`}
    >
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{title}</span>
        {value && <span className="text-5xl font-black font-mono block">{value}</span>}
        {children}
      </div>
      {Icon && <div className={`h-12 w-12 rounded-xl border border-slate-700/20 bg-slate-500/5 flex items-center justify-center ${colorClass}`}><Icon size={20}/></div>}
    </motion.div>
  );
}