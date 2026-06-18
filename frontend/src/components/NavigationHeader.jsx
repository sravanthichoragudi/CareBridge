import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Radio } from 'lucide-react';

export default function NavigationHeader({ isDark, setTheme, lang, setLang, pingLatency }) {
  return (
    <div className={`max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 border p-4 rounded-2xl mb-6 backdrop-blur-md ${isDark ? 'border-slate-800/80 bg-slate-900/60' : 'border-slate-200 bg-white/80 shadow-md'}`}>
      <div className="flex items-center space-x-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center font-black text-white text-xl shadow-lg">QX</div>
        <div>
          <h1 className="font-black text-lg tracking-tight">QueueX Protocol</h1>
          <span className="text-[10px] text-cyan-400 font-mono tracking-widest block uppercase">Telemetry Sync Node Active</span>
        </div>
      </div>

      {/* Real-time Network Telemetry Pipeline */}
      <div className="flex items-center gap-4 text-xs font-mono border border-slate-800/80 bg-slate-950/60 p-2 rounded-xl">
        <div className="flex items-center gap-1.5 border-r pr-3 border-slate-800">
          <Radio size={14} className="text-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-bold">LATENCY STABLE</span>
        </div>
        <div>
          <span className="text-slate-500 text-[9px] block uppercase font-bold">PING</span>
          <span className="text-slate-200 font-bold">{pingLatency} <span className="text-[9px] text-slate-500">ms</span></span>
        </div>
      </div>

      <div className="flex items-center gap-3 p-1.5 rounded-xl border border-slate-800 bg-slate-950/20">
        <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="p-1 text-amber-400">
          {isDark ? <Sun size={16}/> : <Moon size={16}/>}
        </button>
        <button onClick={() => setLang(lang === 'en' ? 'te' : 'en')} className="text-xs font-bold px-2">
          {lang.toUpperCase()}
        </button>
      </div>
    </div>
  );
}