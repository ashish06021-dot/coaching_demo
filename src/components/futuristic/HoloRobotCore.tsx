import React from 'react';
import { Activity, Cpu, Radar, ShieldCheck } from 'lucide-react';

interface HoloRobotCoreProps {
  variant?: 'hero' | 'compact';
  statusLabel?: string;
  onClick?: () => void;
}

/** Mini 3D-shaded robotic helmet emblem for headers and compact HUD widgets. */
export const MiniRobotEmblem: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="miniShell" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="50%" stopColor="#0b1533" />
        <stop offset="100%" stopColor="#030712" />
      </linearGradient>
      <linearGradient id="miniRim" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#67e8f9" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
    </defs>
    {/* Antennae */}
    <line x1="22" y1="8" x2="22" y2="15" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="22" cy="7" r="2.5" fill="#67e8f9" />
    <line x1="42" y1="8" x2="42" y2="15" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="42" cy="7" r="2.5" fill="#67e8f9" />
    {/* Head Chassis */}
    <rect x="11" y="14" width="42" height="36" rx="13" fill="url(#miniShell)" stroke="url(#miniRim)" strokeWidth="2" />
    {/* Ear Servos */}
    <rect x="6" y="25" width="5" height="14" rx="2.5" fill="#1d4ed8" stroke="#67e8f9" strokeWidth="1.2" />
    <rect x="53" y="25" width="5" height="14" rx="2.5" fill="#1d4ed8" stroke="#67e8f9" strokeWidth="1.2" />
    {/* Dark Visor */}
    <rect x="16" y="21" width="32" height="18" rx="7" fill="#020617" stroke="#22d3ee" strokeOpacity="0.6" strokeWidth="1.2" />
    {/* Glowing Eyes */}
    <rect x="21" y="27" width="8" height="5" rx="2.5" fill="#22d3ee" />
    <rect x="35" y="27" width="8" height="5" rx="2.5" fill="#22d3ee" />
    {/* Mouth / Core Vent */}
    <line x1="24" y1="44" x2="40" y2="44" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
  </svg>
);

export const HoloRobotCore: React.FC<HoloRobotCoreProps> = ({
  variant = 'hero',
  statusLabel = 'AETHER-X1 ROBOT • ONLINE',
  onClick,
}) => {
  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group cyber-corners w-full relative flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-[#0a1736] via-[#060d22] to-[#020510] border border-cyan-400/35 hover:border-cyan-300/75 shadow-glow-cyan transition-all text-left"
      >
        <div className="relative w-13 h-13 p-1 rounded-2xl bg-gradient-to-tr from-blue-600/30 via-cyan-500/20 to-violet-600/30 border border-cyan-400/45 flex items-center justify-center shrink-0">
          <MiniRobotEmblem className="w-10 h-10 drop-shadow-[0_0_10px_rgba(34,211,238,0.65)] group-hover:scale-105 transition-transform" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-wider text-cyan-300 uppercase truncate">
              {statusLabel}
            </span>
          </div>
          <p className="text-xs font-extrabold text-white mt-0.5 truncate">
            Ask AI Robotics Tutor (Hindi + EN)
          </p>
          <p className="text-[11px] text-slate-400 truncate">Neural solver, step proofs &amp; quiz →</p>
        </div>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className="relative flex items-center justify-center w-full max-w-[400px] mx-auto aspect-square select-none cursor-pointer group"
    >
      {/* Ambient Cybernetic Aura */}
      <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-blue-600/30 via-cyan-400/20 to-violet-600/25 blur-3xl" />

      {/* Outer Robotics Telemetry Orbit Ring */}
      <div className="absolute inset-2 rounded-full border border-cyan-400/25 animate-spin-slow">
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_16px_#22d3ee]" />
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
      </div>

      {/* Inner Reverse Servo Orbit Ring */}
      <div className="absolute inset-10 rounded-full border border-dashed border-blue-400/35 animate-spin-reverse">
        <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_12px_#60a5fa]" />
        <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]" />
      </div>

      {/* Sculpted 3D Cybernetic Robot Chassis SVG */}
      <div className="relative z-10 w-[265px] sm:w-[295px] animate-float-slow drop-shadow-[0_24px_45px_rgba(34,211,238,0.28)]">
        <svg viewBox="0 0 320 330" className="w-full h-auto" role="img" aria-label="AETHER-X1 Robotics AI Assistant">
          <defs>
            <linearGradient id="robotTitanium" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="38%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#030712" />
            </linearGradient>
            <linearGradient id="silverBevel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="visorGlass" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="100%" stopColor="#091a42" />
            </linearGradient>
            <linearGradient id="cyanEnergy" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="55%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <radialGradient id="chestCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a5f3fc" />
              <stop offset="45%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
            </radialGradient>
            <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Holographic Projection Pedestal Rings */}
          <ellipse cx="160" cy="306" rx="95" ry="12" fill="#0ea5e9" fillOpacity="0.12" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.5" />
          <ellipse cx="160" cy="306" rx="60" ry="6" fill="none" stroke="#67e8f9" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="6 4" />

          {/* Left & Right Mecha Shoulder Armor */}
          <path d="M52 248 Q64 205 112 200 L126 268 L58 268 Q46 266 52 248 Z" fill="url(#robotTitanium)" stroke="url(#silverBevel)" strokeWidth="2" />
          <path d="M268 248 Q256 205 208 200 L194 268 L262 268 Q274 266 268 248 Z" fill="url(#robotTitanium)" stroke="url(#silverBevel)" strokeWidth="2" />

          {/* Glowing Servo Shoulder Joints */}
          <circle cx="78" cy="236" r="14" fill="#040816" stroke="#22d3ee" strokeWidth="2.5" filter="url(#neonGlow)" />
          <circle cx="78" cy="236" r="6" fill="url(#cyanEnergy)" />
          <circle cx="242" cy="236" r="14" fill="#040816" stroke="#22d3ee" strokeWidth="2.5" filter="url(#neonGlow)" />
          <circle cx="242" cy="236" r="6" fill="url(#cyanEnergy)" />

          {/* Central Torso / Chest Armor Chassis */}
          <path d="M104 198 L216 198 L228 286 Q160 302 92 286 Z" fill="url(#robotTitanium)" stroke="url(#silverBevel)" strokeWidth="2.2" />
          {/* Torso Armor Vent Lines */}
          <line x1="118" y1="218" x2="138" y2="218" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.55" />
          <line x1="182" y1="218" x2="202" y2="218" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.55" />

          {/* Glowing Quantum Chest Reactor */}
          <circle cx="160" cy="246" r="34" fill="url(#chestCore)" opacity="0.45" />
          <circle cx="160" cy="246" r="22" fill="#020617" stroke="#22d3ee" strokeWidth="2.5" filter="url(#neonGlow)" />
          <circle cx="160" cy="246" r="13" fill="none" stroke="#a5f3fc" strokeWidth="2" strokeDasharray="7 4" />
          <circle cx="160" cy="246" r="6" fill="#67e8f9" filter="url(#neonGlow)" />

          {/* Articulated Hydraulic Neck Pistons */}
          <rect x="136" y="170" width="48" height="30" rx="8" fill="#060d20" stroke="#475569" strokeWidth="2" />
          <line x1="145" y1="173" x2="145" y2="197" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.6" />
          <line x1="160" y1="173" x2="160" y2="197" stroke="#22d3ee" strokeWidth="2.5" />
          <line x1="175" y1="173" x2="175" y2="197" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.6" />

          {/* Dual Cybernetic Neural Antennae */}
          <line x1="112" y1="28" x2="118" y2="56" stroke="url(#silverBevel)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="111" cy="24" r="6" fill="#22d3ee" filter="url(#neonGlow)" />
          <line x1="208" y1="28" x2="202" y2="56" stroke="url(#silverBevel)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="209" cy="24" r="6" fill="#22d3ee" filter="url(#neonGlow)" />

          {/* Ear Communication Modules */}
          <rect x="66" y="96" width="16" height="44" rx="7" fill="#0b1736" stroke="#22d3ee" strokeWidth="2" />
          <line x1="74" y1="106" x2="74" y2="130" stroke="#67e8f9" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="238" y="96" width="16" height="44" rx="7" fill="#0b1736" stroke="#22d3ee" strokeWidth="2" />
          <line x1="246" y1="106" x2="246" y2="130" stroke="#67e8f9" strokeWidth="2.5" strokeLinecap="round" />

          {/* Sculpted Obsidian & Silver Head Shell */}
          <rect x="80" y="52" width="160" height="126" rx="44" fill="url(#robotTitanium)" stroke="url(#silverBevel)" strokeWidth="2.8" />
          {/* Forehead Armor Ridge & Top Beacon */}
          <path d="M122 52 L198 52 L188 66 L132 66 Z" fill="#172554" stroke="#38bdf8" strokeOpacity="0.6" strokeWidth="1.2" />
          <rect x="148" y="56" width="24" height="5" rx="2.5" fill="#22d3ee" filter="url(#neonGlow)" />

          {/* Holographic Glass Visor Screen */}
          <rect x="96" y="76" width="128" height="72" rx="24" fill="url(#visorGlass)" stroke="#22d3ee" strokeWidth="2" strokeOpacity="0.75" />

          {/* Visor Scan Grid Line */}
          <line x1="104" y1="92" x2="216" y2="92" stroke="#22d3ee" strokeOpacity="0.2" strokeWidth="1" />

          {/* Expressive Glowing Robotic Optics */}
          <rect x="115" y="96" width="32" height="18" rx="9" fill="url(#cyanEnergy)" filter="url(#neonGlow)" />
          <ellipse cx="127" cy="102" rx="5" ry="2.5" fill="#ecfeff" opacity="0.9" />
          <rect x="173" y="96" width="32" height="18" rx="9" fill="url(#cyanEnergy)" filter="url(#neonGlow)" />
          <ellipse cx="185" cy="102" rx="5" ry="2.5" fill="#ecfeff" opacity="0.9" />

          {/* Cyber Voice / Neural Waveform Bars inside Visor */}
          <g fill="#38bdf8" opacity="0.95">
            <rect x="134" y="130" width="4" height="7" rx="2" />
            <rect x="142" y="125" width="4" height="12" rx="2" />
            <rect x="150" y="127" width="4" height="10" rx="2" />
            <rect x="158" y="122" width="4" height="15" rx="2" fill="#67e8f9" />
            <rect x="166" y="126" width="4" height="11" rx="2" />
            <rect x="174" y="124" width="4" height="13" rx="2" />
            <rect x="182" y="129" width="4" height="8" rx="2" />
          </g>

          {/* Chin Servo Telemetry Strip */}
          <rect x="128" y="156" width="64" height="12" rx="6" fill="#020617" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1" />
          <circle cx="142" cy="162" r="2.2" fill="#10b981" />
          <circle cx="154" cy="162" r="2.2" fill="#22d3ee" />
          <circle cx="166" cy="162" r="2.2" fill="#22d3ee" />
          <circle cx="178" cy="162" r="2.2" fill="#a78bfa" />
        </svg>

        {/* Bottom Chassis Badge */}
        <div className="mx-auto -mt-3 w-fit px-4 py-1.5 rounded-full bg-[#040a1a]/95 border border-cyan-400/50 shadow-glow-cyan flex items-center gap-3 text-[10px] font-mono font-bold">
          <span className="flex items-center gap-1 text-cyan-300">
            <Cpu className="w-3 h-3" />
            <span>AETHER-X1 CORE</span>
          </span>
          <span className="w-px h-3 bg-white/15" />
          <span className="flex items-center gap-1 text-emerald-400">
            <Activity className="w-3 h-3" />
            <span>99.4% SYNC</span>
          </span>
        </div>
      </div>

      {/* Non-Overlapping Floating Robotics HUD Chips */}
      <div className="hidden sm:flex absolute left-0 top-3 z-20 px-3 py-1.5 rounded-xl bg-[#060f26]/95 border border-cyan-400/40 backdrop-blur-xl text-[11px] font-mono font-bold text-cyan-200 shadow-lg items-center gap-1.5">
        <Radar className="w-3.5 h-3.5 text-cyan-400" />
        <span>ROBOTICS AI • 1–12</span>
      </div>
      <div className="hidden sm:flex absolute right-0 bottom-4 z-20 px-3 py-1.5 rounded-xl bg-[#060f26]/95 border border-violet-400/40 backdrop-blur-xl text-[11px] font-mono font-bold text-slate-100 shadow-lg items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>CBSE • BSEB ENGINE</span>
      </div>
    </div>
  );
};
