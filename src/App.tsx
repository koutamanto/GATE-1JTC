import { useState, useMemo, useEffect } from 'react';
import { ReactorScene } from './components/ReactorScene';
import { ControlPanel } from './components/ControlPanel';
import { INITIAL_STATE, ReactorState } from './types';
import { runSimulation } from './services/simulationService';
import { motion, AnimatePresence } from 'motion/react';
import { Info, ShieldAlert } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<ReactorState>(INITIAL_STATE);
  const [showInfo, setShowInfo] = useState(false);

  const simulationResult = useMemo(() => runSimulation(state), [state]);

  // Simulate temperature fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        temperature: 2.0 + (Math.random() - 0.5) * 0.01 * (prev.isOperational ? 2 : 1)
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-sans">
      {/* 3D Scene */}
      <ReactorScene state={state} timeDilation={simulationResult.timeDilation} />

      {/* UI Overlay */}
      <ControlPanel 
        state={state} 
        setState={setState} 
        simulationResult={simulationResult} 
      />

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-3 rounded-xl text-white hover:bg-zinc-800 transition-colors"
          >
            <Info size={20} />
          </button>
        </div>

        <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl text-white flex gap-8 pointer-events-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Facility Status</span>
            <span className={`text-sm font-bold ${state.isOperational ? 'text-emerald-400' : 'text-zinc-400'}`}>
              {state.isOperational ? 'OPERATIONAL' : 'STANDBY'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Effect Strength</span>
            <div className="w-32 h-1 bg-zinc-800 rounded-full mt-2 overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-400"
                animate={{ width: `${Math.min(100, (simulationResult.timeDilation * 1e16) * 10)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowInfo(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 border border-white/10 rounded-3xl p-8 max-w-2xl text-zinc-300 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-white mb-4">GATE-1JTC "Yume" Spacetime Reactor</h2>
              <p className="mb-4 leading-relaxed">
                This facility demonstrates artificial local time dilation through asymmetric gravitational wave generation via the Gertsenshtein effect.
              </p>
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div className="space-y-2">
                  <h3 className="text-white font-bold uppercase text-xs tracking-widest">Core Technology</h3>
                  <ul className="list-disc list-inside space-y-1 text-zinc-400">
                    <li>Hemispherical SRF Cavity (Nb/Nb3Sn)</li>
                    <li>Superconducting Solenoid (10-20 T)</li>
                    <li>2K Liquid Helium Cryostat</li>
                    <li>Phase-Controlled Half-Wave Rectification</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h3 className="text-white font-bold uppercase text-xs tracking-widest">Scaling Law</h3>
                  <p className="text-zinc-400 italic">
                    Δt/t ∝ Q⁶
                  </p>
                  <p className="text-zinc-500 text-xs">
                    By maximizing the cavity quality factor (Q), we achieve measurable time dilation within a single-unit reactor.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="mt-8 w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safety Warning */}
      {state.rfPower > 800 && (
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 right-4 bg-red-500/20 border border-red-500/50 backdrop-blur-md p-4 rounded-2xl text-red-400 flex items-center gap-3"
        >
          <ShieldAlert />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-widest">Critical Power Level</span>
            <span className="text-[10px]">Cavity thermal stress approaching limit</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
