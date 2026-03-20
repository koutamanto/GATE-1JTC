import React from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Magnet, 
  Thermometer, 
  Activity, 
  Clock, 
  Power,
  RotateCw,
  Gauge
} from 'lucide-react';
import { ReactorState } from '../types';

interface ControlPanelProps {
  state: ReactorState;
  setState: React.Dispatch<React.SetStateAction<ReactorState>>;
  simulationResult: {
    timeDilation: number;
    gravitationalWaveAmplitude: number;
  };
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ state, setState, simulationResult }) => {
  const updateState = (key: keyof ReactorState, value: any) => {
    setState(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="absolute top-4 left-4 w-80 flex flex-col gap-4 z-10">
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold tracking-tighter flex items-center gap-2">
            <Activity className="text-emerald-400" />
            GATE-1JTC "Yume"
          </h1>
          <button 
            onClick={() => updateState('isOperational', !state.isOperational)}
            className={`p-2 rounded-full transition-all ${state.isOperational ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-zinc-700'}`}
          >
            <Power size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* RF Power */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1"><Zap size={12} /> RF POWER</span>
              <span>{state.rfPower} kW</span>
            </div>
            <input 
              type="range" min="0" max="1000" step="10"
              value={state.rfPower}
              onChange={(e) => updateState('rfPower', Number(e.target.value))}
              className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>

          {/* Magnetic Field */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1"><Magnet size={12} /> MAGNETIC FIELD</span>
              <span>{state.magneticField} T</span>
            </div>
            <input 
              type="range" min="0" max="30" step="0.5"
              value={state.magneticField}
              onChange={(e) => updateState('magneticField', Number(e.target.value))}
              className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-400"
            />
          </div>

          {/* Phase Difference */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1"><RotateCw size={12} /> PHASE DIFF (Δφ)</span>
              <span>{(state.phaseDifference / Math.PI).toFixed(2)} π</span>
            </div>
            <input 
              type="range" min="0" max={Math.PI} step="0.01"
              value={state.phaseDifference}
              onChange={(e) => updateState('phaseDifference', Number(e.target.value))}
              className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
          </div>

          {/* Quality Factor */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1"><Gauge size={12} /> CAVITY Q</span>
              <span>{state.cavityQualityFactor} × 10¹⁰</span>
            </div>
            <input 
              type="range" min="0.1" max="10" step="0.1"
              value={state.cavityQualityFactor}
              onChange={(e) => updateState('cavityQualityFactor', Number(e.target.value))}
              className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-3">
            <Thermometer className={state.temperature < 2.2 ? "text-blue-400" : "text-red-400"} size={16} />
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Cryogenic Temp</span>
              <span className="text-sm font-mono">{state.temperature.toFixed(3)} K</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-white shadow-2xl"
      >
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Clock size={14} /> Metrology Data
        </h2>
        <div className="space-y-4">
          <div>
            <span className="text-[10px] text-zinc-500 uppercase block mb-1">Local Time Dilation (Δt/t)</span>
            <div className="text-2xl font-mono text-emerald-400 overflow-hidden text-ellipsis">
              {simulationResult.timeDilation.toExponential(4)}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 uppercase block mb-1">GW Amplitude (h)</span>
            <div className="text-lg font-mono text-blue-400">
              {simulationResult.gravitationalWaveAmplitude.toExponential(4)}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
