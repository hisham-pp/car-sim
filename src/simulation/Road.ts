import { Point, Lane } from './types';

export class Road {
  id: string;
  start: Point;
  end: Point;
  lanes: Lane[] = [];
  laneWidth: number = 30;

  constructor(id: string, start: Point, end: Point, numLanes: number = 2) {
    this.id = id;
    this.start = start;
    this.end = end;
    this.generateLanes(numLanes);
  }

  private generateLanes(numLanes: number) {
    const dx = this.end.x - this.start.x;
    const dy = this.end.y - this.start.y;
    const angle = Math.atan2(dy, dx);
    const length = Math.sqrt(dx * dx + dy * dy);

    // Perpendicular angle for lane offsets
    const perpAngle = angle + Math.PI / 2;

    for (let i = 0; i < numLanes; i++) {
      // Offset lanes from center
      // If 2 lanes, offsets are -15 and 15
      const offset = (i - (numLanes - 1) / 2) * this.laneWidth;
      
      const laneStart = {
        x: this.start.x + Math.cos(perpAngle) * offset,
        y: this.start.y + Math.sin(perpAngle) * offset
      };
      
      const laneEnd = {
        x: this.end.x + Math.cos(perpAngle) * offset,
        y: this.end.y + Math.sin(perpAngle) * offset
      };

      this.lanes.push({
        id: `${this.id}_lane_${i}`,
        roadId: this.id,
        points: [laneStart, laneEnd],
        direction: angle
      });
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = this.laneWidth * this.lanes.length + 10;
    ctx.beginPath();
    ctx.moveTo(this.start.x, this.start.y);
    ctx.lineTo(this.end.x, this.end.y);
    ctx.stroke();

    // Draw lane markings
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([20, 20]);
    ctx.lineWidth = 2;
    
    for (let i = 1; i < this.lanes.length; i++) {
        const offset = (i - this.lanes.length / 2) * this.laneWidth;
        const dx = this.end.x - this.start.x;
        const dy = this.end.y - this.start.y;
        const angle = Math.atan2(dy, dx);
        const perpAngle = angle + Math.PI / 2;

        ctx.beginPath();
        ctx.moveTo(
            this.start.x + Math.cos(perpAngle) * offset,
            this.start.y + Math.sin(perpAngle) * offset
        );
        ctx.lineTo(
            this.end.x + Math.cos(perpAngle) * offset,
            this.end.y + Math.sin(perpAngle) * offset
        );
        ctx.stroke();
    }
    ctx.setLineDash([]);

    // Draw Stop Lines
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    const dx = this.end.x - this.start.x;
    const dy = this.end.y - this.start.y;
    const angle = Math.atan2(dy, dx);
    const perpAngle = angle + Math.PI / 2;
    const length = Math.sqrt(dx * dx + dy * dy);
    const cx = (this.start.x + this.end.x) / 2;
    const cy = (this.start.y + this.end.y) / 2;

    // Stop line should be just before the intersection (center)
    // We'll place it 50px from the center
    const stopDist = 50;
    const stopX = cx - Math.cos(angle) * (length/2 - (length/2 - stopDist));
    const stopY = cy - Math.sin(angle) * (length/2 - (length/2 - stopDist));

    ctx.beginPath();
    ctx.moveTo(
        stopX + Math.cos(perpAngle) * (this.laneWidth * this.lanes.length / 2),
        stopY + Math.sin(perpAngle) * (this.laneWidth * this.lanes.length / 2)
    );
    ctx.lineTo(
        stopX - Math.cos(perpAngle) * (this.laneWidth * this.lanes.length / 2),
        stopY - Math.sin(perpAngle) * (this.laneWidth * this.lanes.length / 2)
    );
    ctx.stroke();

    // Draw Lane Arrows
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    this.lanes.forEach(lane => {
        const start = lane.points[0];
        const end = lane.points[1];
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const angle = Math.atan2(dy, dx);
        
        // Draw arrow every 200px
        const length = Math.sqrt(dx * dx + dy * dy);
        for (let d = 100; d < length - 100; d += 200) {
            const x = start.x + Math.cos(angle) * d;
            const y = start.y + Math.sin(angle) * d;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.lineTo(-5, -5);
            ctx.lineTo(-5, 5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    });
  }
}
