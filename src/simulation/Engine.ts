import { Road } from './Road';
import { Car } from './Car';
import { TrafficLight } from './TrafficLight';
import { TrafficLightState, TrafficStats } from './types';

export class Engine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  roads: Road[] = [];
  cars: Car[] = [];
  trafficLights: { light: TrafficLight, x: number, y: number, roadId: string }[] = [];
  
  isRunning: boolean = false;
  lastTime: number = 0;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.setupNetwork();
  }

  setupNetwork() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    // Create a 4-way intersection with two-way traffic
    // Horizontal roads
    this.roads.push(new Road('h1', { x: 0, y: cy + 15 }, { x: w, y: cy + 15 }, 1)); // Left to Right
    this.roads.push(new Road('h2', { x: w, y: cy - 15 }, { x: 0, y: cy - 15 }, 1)); // Right to Left
    
    // Vertical roads
    this.roads.push(new Road('v1', { x: cx - 15, y: 0 }, { x: cx - 15, y: h }, 1)); // Top to Bottom
    this.roads.push(new Road('v2', { x: cx + 15, y: h }, { x: cx + 15, y: 0 }, 1)); // Bottom to Top

    // Traffic Lights
    const hLight = new TrafficLight(TrafficLightState.GREEN);
    const vLight = new TrafficLight(TrafficLightState.RED);

    // Alignment: Place lights precisely at the stop lines
    // Horizontal lights (h1: L->R, h2: R->L)
    this.trafficLights.push({ light: hLight, x: cx - 65, y: cy + 45, roadId: 'h1' });
    this.trafficLights.push({ light: hLight, x: cx + 65, y: cy - 45, roadId: 'h2' });

    // Vertical lights (v1: T->B, v2: B->T)
    this.trafficLights.push({ light: vLight, x: cx - 45, y: cy - 65, roadId: 'v1' });
    this.trafficLights.push({ light: vLight, x: cx + 45, y: cy + 65, roadId: 'v2' });
  }

  addCar() {
    const road = this.roads[Math.floor(Math.random() * this.roads.length)];
    const lane = road.lanes[Math.floor(Math.random() * road.lanes.length)];
    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    const car = new Car(`car_${Date.now()}_${Math.random()}`, lane, color);
    this.cars.push(car);
  }

  start() {
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  pause() {
    this.isRunning = false;
  }

  reset() {
    this.cars = [];
    this.trafficLights.forEach(tl => {
        tl.light.timer = 0;
    });
  }

  private loop(time: number) {
    if (!this.isRunning) return;
    
    const deltaTime = time - this.lastTime;
    this.lastTime = time;

    this.update(deltaTime);
    this.draw();

    requestAnimationFrame((t) => this.loop(t));
  }

  update(deltaTime: number) {
    // Update lights (only once per unique light object)
    const uniqueLights = new Set(this.trafficLights.map(tl => tl.light));
    uniqueLights.forEach(light => light.update(deltaTime));

    // Update cars
    this.cars.forEach(car => {
      const relevantLights = this.trafficLights
        .filter(tl => tl.roadId === car.currentLane.roadId)
        .map(tl => ({ light: tl.light, pos: { x: tl.x, y: tl.y } }));
        
      car.update(deltaTime, this.cars, relevantLights);
    });

    // Remove cars that reached the end
    this.cars = this.cars.filter(car => car.progress < 0.98);
    
    // Auto-spawn cars occasionally
    if (this.cars.length < 15 && Math.random() < 0.02) {
        this.addCar();
    }
  }

  draw() {
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw roads
    this.roads.forEach(road => road.draw(this.ctx));

    // Draw traffic lights
    this.trafficLights.forEach(tl => {
      this.drawTrafficLight(tl);
    });

    // Draw cars
    this.cars.forEach(car => car.draw(this.ctx));
  }

  private drawTrafficLight(tl: { light: TrafficLight, x: number, y: number }) {
    const { light, x, y } = tl;
    const size = 12;
    
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(x - size, y - size * 2.5, size * 2, size * 5);
    
    // Red
    const isRed = light.state === TrafficLightState.RED;
    this.ctx.fillStyle = isRed ? '#ef4444' : '#451a1a';
    if (isRed) {
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#ef4444';
    }
    this.ctx.beginPath();
    this.ctx.arc(x, y - size * 1.5, size * 0.8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
    
    // Yellow
    const isYellow = light.state === TrafficLightState.YELLOW;
    this.ctx.fillStyle = isYellow ? '#eab308' : '#453b1a';
    if (isYellow) {
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#eab308';
    }
    this.ctx.beginPath();
    this.ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
    
    // Green
    const isGreen = light.state === TrafficLightState.GREEN;
    this.ctx.fillStyle = isGreen ? '#22c55e' : '#1a452a';
    if (isGreen) {
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#22c55e';
    }
    this.ctx.beginPath();
    this.ctx.arc(x, y + size * 1.5, size * 0.8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  getStats(): TrafficStats {
    const avgSpeed = this.cars.length > 0 
        ? this.cars.reduce((acc, car) => acc + car.speed, 0) / this.cars.length 
        : 0;
    return {
      carCount: this.cars.length,
      avgSpeed: Number(avgSpeed.toFixed(2))
    };
  }
}
