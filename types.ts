export interface TimeState {
  totalMinutes: number; // Minutes from midnight (0 - 1439)
}

export interface Routine {
  id: string;
  name: string;
  emoji: string;
  startHour: number; // 0-23
  endHour: number;   // 0-23
  description: string;
  color: string;
}

export enum GameMode {
  EXPLORE = 'EXPLORE',
  CHALLENGE = 'CHALLENGE'
}

export interface FunFactResponse {
  fact: string;
}
