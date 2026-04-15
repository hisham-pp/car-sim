import { Point, Lane, TrafficLightState } from './types';
import { TrafficLight } from './TrafficLight';

export class Car {
  id: string;
  x: number;
  y: number;
  angle: number = 0;
  speed: number = 0;
  targetSpeed: number = 2 + Math.random() * 2;
  acceleration: number = 0.1;
  deceleration: number = 0.2;
  width: number = 30;
  height: number = 16;
  color: string;
  
  currentLane: Lane;
  progress: number = 0; // 0 to 1 along the lane
  
  constructor(id: string, lane: Lane, color: string = '#3b82f6') {
    this.id = id;
    this.currentLane = lane;
    this.color = color;
    
    const start = lane.points[0];
    this.x = start.x;
    this.y = start.y;
    this.angle = lane.direction;
  }

  update(deltaTime: number, others: Car[], lights: { light: TrafficLight, pos: Point }[]) {
    // 1. Distance keeping logic
    let braking = false;
    
    // Check cars ahead in the same lane
    for (const other of others) {
      if (other.id === this.id) continue;
      if (other.currentLane.id !== this.currentLane.id) continue;
      
      const dist = this.getDistanceTo(other);
      if (dist > 0 && dist < 80) {
        braking = true;
        // Match speed if close
        if (dist < 40) {
            this.speed *= 0.8;
        }
      }
    }

    // 2. Traffic light logic
    for (const { light, pos } of lights) {
      const distToLight = this.getDistanceToPoint(pos);
      // Only care about lights ahead of us
      const dot = (pos.x - this.x) * Math.cos(this.angle) + (pos.y - this.y) * Math.sin(this.angle);
      
      if (dot > 0 && distToLight < 100) {
        if (light.state === TrafficLightState.RED || light.state === TrafficLightState.YELLOW) {
          if (distToLight < 40) {
            this.speed = 0;
            braking = true;
          } else if (distToLight < 80) {
            braking = true;
          }
        }
      }
    }

    // 3. Movement
    if (braking) {
      this.speed = Math.max(0, this.speed - this.deceleration);
    } else {
      this.speed = Math.min(this.targetSpeed, this.speed + this.acceleration);
    }

    const dx = Math.cos(this.angle) * this.speed;
    const dy = Math.sin(this.angle) * this.speed;
    
    this.x += dx;
    this.y += dy;

    // Update progress along lane for simple path following
    const start = this.currentLane.points[0];
    const end = this.currentLane.points[1];
    const totalDist = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
    const currentDist = Math.sqrt(Math.pow(this.x - start.x, 2) + Math.pow(this.y - start.y, 2));
    this.progress = currentDist / totalDist;
  }

  private getDistanceTo(other: Car): number {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    // Project distance onto our direction vector
    const dist = dx * Math.cos(this.angle) + dy * Math.sin(this.angle);
    return dist;
  }

  private getDistanceToPoint(p: Point): number {
    const dx = p.x - this.x;
    const dy = p.y - this.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-this.width/2 + 2, -this.height/2 + 2, this.width, this.height);

    // Body
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Windshield
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(this.width/4, -this.height/2 + 2, this.width/4, this.height - 4);

    // Headlights
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#fff';
    ctx.fillRect(this.width/2 - 4, -this.height/2 + 2, 4, 3);
    ctx.fillRect(this.width/2 - 4, this.height/2 - 5, 4, 3);
    ctx.shadowBlur = 0;

    // Brake Lights
    if (this.speed < this.targetSpeed * 0.5) {
      ctx.fillStyle = '#ff0000';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff0000';
      ctx.fillRect(-this.width/2, -this.height/2 + 2, 3, 3);
      ctx.fillRect(-this.width/2, this.height/2 - 5, 3, 3);
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }
}
