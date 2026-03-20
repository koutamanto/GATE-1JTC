export interface ReactorState {
  rfFrequency: number; // GHz
  rfPower: number; // kW
  magneticField: number; // Tesla
  phaseDifference: number; // radians
  cavityQualityFactor: number; // Q (10^10)
  isOperational: boolean;
  temperature: number; // Kelvin
}

export const INITIAL_STATE: ReactorState = {
  rfFrequency: 1.3,
  rfPower: 10,
  magneticField: 10,
  phaseDifference: Math.PI / 2,
  cavityQualityFactor: 2, // 2 * 10^10
  isOperational: false,
  temperature: 2.0,
};

export interface SimulationResult {
  timeDilation: number; // Delta t / t
  gravitationalWaveAmplitude: number; // h
  efficiency: number; // eta
}
