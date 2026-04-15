import { useEffect, useRef, useState } from 'react';
import { Engine } from './simulation/Engine';
import { TrafficStats } from './simulation/types';
import { Play, Pause, RotateCcw, Plus, Activity, Cpu, Bell, Shield, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<TrafficStats>({ carCount: 0, avgSpeed: 0 });
  const [history, setHistory] = useState<{ time: string, count: number }[]>([]);
  const [logs, setLogs] = useState<{ id: string, msg: string, time: string, type: 'info' | 'warn' | 'alert' }[]>([]);

  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      const engine = new Engine(canvasRef.current);
      engineRef.current = engine;
      engine.start();
      setIsRunning(true);
      addLog('System initialized. Grid online.', 'info');
    }

    const interval = setInterval(() => {
      if (engineRef.current) {
        const currentStats = engineRef.current.getStats();
        setStats(currentStats);
        
        setHistory(prev => {
          const newHistory = [...prev, { time: new Date().toLocaleTimeString(), count: currentStats.carCount }];
          return newHistory.slice(-20); // Keep last 20 points
        });

        // Proactive alerts
        if (currentStats.carCount > 12) {
          addLog('High traffic density detected.', 'warn');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const addLog = (msg: string, type: 'info' | 'warn' | 'alert') => {
    setLogs(prev => {
      const newLog = { id: Math.random().toString(), msg, time: new Date().toLocaleTimeString(), type };
      // Avoid duplicate logs
      if (prev.length > 0 && prev[0].msg === msg) return prev;
      return [newLog, ...prev].slice(0, 5);
    });
  };

  const toggleSimulation = () => {
    if (!engineRef.current) return;
    if (isRunning) {
      engineRef.current.pause();
      addLog('Simulation suspended.', 'warn');
    } else {
      engineRef.current.start();
      addLog('Simulation resumed.', 'info');
    }
    setIsRunning(!isRunning);
  };

  const resetSimulation = () => {
    if (!engineRef.current) return;
    engineRef.current.reset();
    setHistory([]);
    addLog('System reset. Grid cleared.', 'alert');
  };

  const addCar = () => {
    if (!engineRef.current) return;
    engineRef.current.addCar();
    addLog('Vehicle injected into grid.', 'info');
  };

  return (
    <div className="app-container">
      <header>
        <div className="flex items-center gap-3">
          <Cpu size={24} className="text-[#3b82f6] animate-pulse" />
          <h1 className="text-lg font-bold tracking-tight">
            SIMUGRID <span className="font-light opacity-70">TRAFFIC OS</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-xs font-mono opacity-60">
            <span className="flex items-center gap-1"><Zap size={12} /> 1.2ms</span>
            <span className="flex items-center gap-1"><Shield size={12} /> SECURE</span>
          </div>
          <div className="status-badge">
            <div className="dot"></div> SYSTEM LIVE
          </div>
        </div>
      </header>

      <main>
        <aside id="sidebar">
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4">
              <div className="stat-card relative overflow-hidden">
                <div className="stat-label">Active Vehicles</div>
                <div className="data-value">{stats.carCount}</div>
                <div className="absolute bottom-0 left-0 h-1 bg-blue-500/30" style={{ width: `${(stats.carCount / 20) * 100}%` }}></div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Avg Speed (km/h)</div>
                <div className="data-value">{(stats.avgSpeed * 10).toFixed(1)}</div>
              </div>
            </div>

            <div className="stat-card h-48">
              <div className="stat-label mb-4">Traffic Density History</div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={[0, 20]} />
                  <Tooltip 
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontSize: '10px' }}
                    itemStyle={{ color: '#3b82f6' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-2">
              <div className="stat-label">System Logs</div>
              <div className="flex flex-col gap-2 bg-black/20 p-3 rounded-lg border border-slate-800 min-h-[120px]">
                <AnimatePresence mode="popLayout">
                  {logs.map(log => (
                    <motion.div 
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className={`text-[10px] font-mono flex justify-between gap-2 ${
                        log.type === 'warn' ? 'text-yellow-500' : 
                        log.type === 'alert' ? 'text-red-500' : 'text-slate-400'
                      }`}
                    >
                      <span>{log.msg}</span>
                      <span className="opacity-40">{log.time.split(' ')[0]}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="legend mt-auto">
            <div className="legend-item">
              <div className="box bg-[#3b82f6]"></div> Sedan
            </div>
            <div className="legend-item">
              <div className="box bg-[#f59e0b]"></div> Transport
            </div>
            <div className="legend-item">
              <div className="box bg-[#22c55e]"></div> Signal Clear
            </div>
          </div>
        </aside>

        <div id="viewport-container">
          <canvas 
            ref={canvasRef} 
            width={800} 
            height={600}
            id="simCanvas"
          />
          
          <AnimatePresence>
            {!isRunning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center pointer-events-none z-20"
              >
                <div className="text-4xl font-bold tracking-tighter opacity-40 uppercase flex items-center gap-4">
                  <Pause size={48} /> Simulation Suspended
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <div id="controls">
        <div className="flex items-center gap-4">
          <button className={`primary w-48 justify-center`} onClick={toggleSimulation}>
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            {isRunning ? 'STOP SIMULATION' : 'START SIMULATION'}
          </button>
          <button onClick={addCar}>
            <Plus size={16} /> SPAWN VEHICLE
          </button>
          <button className="danger" onClick={resetSimulation}>
            <RotateCcw size={16} /> RESET GRID
          </button>
        </div>
        
        <div className="ml-auto flex items-center gap-8">
          <div className="flex flex-col items-end">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">Grid Load</div>
            <div className="text-sm font-bold text-blue-400">{(stats.carCount * 5).toFixed(0)}%</div>
          </div>
          <div className="h-8 w-[1px] bg-slate-800"></div>
          <div className="text-[#94a3b8] text-[10px] font-mono text-right">
            COORD_SYS: 800x600<br />
            SCALE_RATIO: 1:10
          </div>
        </div>
      </div>
    </div>
  );
}
