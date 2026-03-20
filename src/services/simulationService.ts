import { ReactorState, SimulationResult } from '../types';

// Constants from the theoretical framework
const B_CRIT = 4.4e9; // Schwinger limit in Tesla
const C = 299792458; // Speed of light m/s
const G = 6.67430e-11; // Gravitational constant

export function runSimulation(state: ReactorState): SimulationResult {
  if (!state.isOperational) {
    return { timeDilation: 0, gravitationalWaveAmplitude: 0, efficiency: 0 };
  }

  const omega = 2 * Math.PI * state.rfFrequency * 1e9;
  const Q = state.cavityQualityFactor * 1e10;
  const B0 = state.magneticField;

  // Gertsenshtein conversion efficiency (approximate)
  // eta ~ (B0 / Bcrit) * (1 / omega)
  const efficiency = (B0 / B_CRIT) * (1 / (omega / 1e10)); // Normalized for typical values

  // Gravitational wave amplitude h scales as Q^3
  // Baseline h0 ~ 10^-22 at Q=1
  const h0 = 1e-22;
  const h = h0 * Math.pow(Q / 1e10, 3) * (B0 / 10) * (state.rfPower / 10);

  // Time dilation scales as Q^6
  // Delta t / t ~ 10^-15 at Q=10^10
  const timeDilationBase = 1e-15;
  const timeDilation = timeDilationBase * Math.pow(Q / 1e10, 6) * Math.pow(B0 / 10, 2) * Math.sin(state.phaseDifference);

  return {
    timeDilation: Math.max(0, timeDilation),
    gravitationalWaveAmplitude: h,
    efficiency,
  };
}
