export enum TrafficLightState {
  RED = 'RED',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN'
}

export interface Point {
  x: number;
  y: number;
}

export interface Lane {
  id: string;
  roadId: string;
  points: Point[];
  direction: number; // angle in radians
}

export interface TrafficStats {
  carCount: number;
  avgSpeed: number;
}
