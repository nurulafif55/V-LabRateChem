
export interface ExperimentDataPoint {
  time: number;
  volume: number;
}

export enum RibbonSize {
  KECIL = 1,
  SEDANG = 2,
  BESAR = 3
}

export interface ExperimentParams {
  concentration: number;
  temperature: number;
  ribbonSize: RibbonSize;
}

export interface SimulationState {
  isRunning: boolean;
  isComplete: boolean;
  currentVolume: number;
  data: ExperimentDataPoint[];
  elapsedTime: number;
}
