import { TrafficLightState } from './types';

export class TrafficLight {
  state: TrafficLightState = TrafficLightState.RED;
  timer: number = 0;
  durations = {
    [TrafficLightState.GREEN]: 5000,
    [TrafficLightState.YELLOW]: 2000,
    [TrafficLightState.RED]: 5000,
  };

  constructor(initialState: TrafficLightState = TrafficLightState.RED) {
    this.state = initialState;
  }

  update(deltaTime: number) {
    this.timer += deltaTime;
    if (this.timer >= this.durations[this.state]) {
      this.timer = 0;
      this.nextState();
    }
  }

  private nextState() {
    switch (this.state) {
      case TrafficLightState.GREEN:
        this.state = TrafficLightState.YELLOW;
        break;
      case TrafficLightState.YELLOW:
        this.state = TrafficLightState.RED;
        break;
      case TrafficLightState.RED:
        this.state = TrafficLightState.GREEN;
        break;
    }
  }

  toggle() {
    this.nextState();
    this.timer = 0;
  }
}
