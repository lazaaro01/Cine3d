export type ViewMode = 'seat' | 'me' | 'room';

export type StepIndex = 0 | 1;

export interface Film {
  t: string;
  g: string;
  c: [string, string];
}

export interface Cinema {
  id: string;
  name: string;
  neighborhood: string;
}

export interface SeatPosition {
  x: number;
  y: number;
  z: number;
}

export interface SeatMetrics {
  dist: number;
  h: number;
  fov: number;
  top: number;
  sc: number;
  p: SeatPosition;
}

export interface BestSeatSuggestion {
  s: number;
  r: number;
  c: number;
  k: string;
}

export interface AppState {
  step: StepIndex;
  film: number | null;
  cinema: number | null;
  day: number;
  time: number | null;
  sel: string[];
  act: string | null;
  view: ViewMode;
}
