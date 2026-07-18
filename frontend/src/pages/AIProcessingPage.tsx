import React, { useEffect, useState, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "../components/layout/Navbar";
import { useTrip } from "../hooks/useTrip";
import type { AgentState } from "../hooks/useTrip";

const AGENT_EMOJIS: Record<string, string> = {
  "Planner Agent": "🗺️",
  "Budget Agent": "💰",
  "Weather Agent": "🌤️",
  "Stay Agent": "🏨",
  "Food Agent": "🍷",
  "Attractions Agent": "🧭",
  "Trip Strategist Agent": "🎬",
};

export default function AIProcessingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const tripContextParams = location.state?.tripContext;

  const { 
    startStreaming, 
    retryStream, 
    connectionStatus, 
    error, 
    tripContext, 
    overallProgress, 
    agentStates, 
    liveLogs, 
    tripData
  } = useTrip();

  // Redirect if no context
  useEffect(() => {
    if (!tripContextParams && !tripContext) {
      navigate('/create');
      return;
    }
  }, [tripContextParams, tripContext, navigate]);

  // Start streaming
  useEffect(() => {
    if (tripContextParams && connectionStatus === 'disconnected' && !error) {
      startStreaming(tripContextParams);
    }
  }, [tripContextParams, connectionStatus, error, startStreaming]);

  // If stream completed, wait a sec then go to recommendations
  useEffect(() => {
    if (connectionStatus === 'completed' && tripData) {
      const timer = setTimeout(() => {
        navigate('/recommendations');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [connectionStatus, tripData, navigate]);

  const activeContext = tripContext || tripContextParams;

  // --- ETA Calculation ---
  const etaDisplay = useMemo(() => {
    const completedAgents = agentStates.filter(a => a.status === 'completed');
    const remainingAgentsCount = agentStates.length - completedAgents.length;
    
    if (completedAgents.length === 0 || remainingAgentsCount === 0) {
      if (remainingAgentsCount === 0) return "Complete";
      return "Calculating...";
    }

    let totalExecTime = 0;
    completedAgents.forEach(a => {
      // Assuming executionTime is a number or easily parsable string
      const time = parseFloat(String(a.executionTime || '0'));
      totalExecTime += (isNaN(time) ? 0 : time);
    });

    const averageTime = totalExecTime / completedAgents.length;
    const etaSeconds = Math.round(averageTime * remainingAgentsCount);
    
    return `~${etaSeconds} seconds`;
  }, [agentStates]);

  // --- Active Agent ---
  const activeAgent = useMemo(() => {
    const running = agentStates.find(a => a.status === 'running');
    if (running) return running;
    const failed = agentStates.find(a => a.status === 'failed');
    if (failed) return failed;
    return agentStates[agentStates.length - 1]; // Fallback to last
  }, [agentStates]);

  // --- Current Agent Log ---
  const currentAgentLog = useMemo(() => {
    if (!activeAgent) return null;
    const agentLogs = liveLogs.filter(log => log.message.includes(activeAgent.name) || log.message.toLowerCase().includes(activeAgent.name.split(' ')[0].toLowerCase()));
    if (agentLogs.length > 0) {
      return agentLogs[0]; // Newest first
    }
    // Fallback if no direct match
    return liveLogs[0];
  }, [activeAgent, liveLogs]);

  // --- Accordion State ---
  const [logsExpanded, setLogsExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-[#060811] relative overflow-x-hidden flex flex-col font-sans">
      <Navbar />
      
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] mix-blend-screen opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-tertiary/5 rounded-full blur-[150px] mix-blend-screen opacity-50"></div>
      </div>

      {/* Sticky Header - Trip Context */}
      <div className="sticky top-20 mt-24 z-40 bg-[#0a0d18]/90 backdrop-blur-xl border-y border-white/5 py-3 px-6 lg:px-12 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-6 overflow-x-auto custom-scrollbar whitespace-nowrap">
          {activeContext ? (
            <>
              <CompactContext icon="location_on" label="DESTINATION" value={activeContext.destination} />
              <CompactContext icon="calendar_month" label="DURATION" value={`${activeContext.days} Days`} />
              <CompactContext icon="payments" label="BUDGET" value={`${activeContext.budget}`} />
              <CompactContext icon="group" label="TRAVELERS" value={activeContext.travelers} />
              <CompactContext icon="favorite" label="STYLE" value={activeContext.style} />
            </>
          ) : (
            <span className="text-white/40 text-sm">Initializing trip context...</span>
          )}
        </div>
      </div>

      <main className="relative flex-1 pt-8 pb-12 px-6 lg:px-12 z-10 flex flex-col max-w-[1400px] mx-auto w-full gap-8">
        
        {/* Top: Telemetry */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-2">
              <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${
                connectionStatus === 'streaming' ? 'bg-secondary animate-pulse text-secondary' : 
                connectionStatus === 'completed' ? 'bg-green-500 text-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 text-yellow-500' : 'bg-red-500 text-red-500'
              }`}></span>
              <span className="font-label-caps text-[10px] text-white/80 tracking-widest uppercase">
                {connectionStatus === 'streaming' ? 'SYSTEM LIVE' :
                 connectionStatus === 'completed' ? 'ORCHESTRATION COMPLETE' :
                 connectionStatus === 'connecting' ? 'CONNECTING...' : 'OFFLINE'}
              </span>
            </div>
            <h1 className="font-display-lg text-3xl md:text-4xl text-white font-bold tracking-tight">
              Mission Control
            </h1>
          </div>
          
          <div className="grid grid-cols-2 md:flex md:items-center gap-4">
            <TelemetryBox label="ACTIVE AGENT" value={activeAgent?.name || "Initializing..."} />
            <TelemetryBox label="ETA" value={etaDisplay} />
            <div className="col-span-2 md:col-span-1 flex flex-col justify-end bg-white/5 border border-white/10 rounded-2xl px-6 py-3 backdrop-blur-md min-w-[200px]">
              <span className="font-label-caps text-[10px] text-white/40 tracking-wider mb-1">OVERALL PROGRESS</span>
              <div className="flex items-center gap-3">
                <span className="font-bold text-xl text-white leading-none">{overallProgress}%</span>
                <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-primary to-tertiary"
                    initial={{ width: 0 }}
                    animate={{ width: `${overallProgress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-error/10 border border-error/30 rounded-xl flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3 text-error">
              <span className="material-symbols-outlined">warning</span>
              <p className="font-body-md text-sm">{error}</p>
            </div>
            <button onClick={() => retryStream(activeContext)} className="px-4 py-1.5 bg-error/20 hover:bg-error/30 text-error rounded-lg text-sm font-bold transition-colors">
              RETRY
            </button>
          </div>
        )}

        {/* Horizontal Timeline */}
        <div className="w-full bg-[#0f111a]/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 overflow-x-auto custom-scrollbar">
          <div className="flex items-start min-w-max pt-2">
            {agentStates.map((agent, index) => {
              const isRunning = agent.status === 'running';
              const isCompleted = agent.status === 'completed';
              const isFailed = agent.status === 'failed';
              const isWaiting = agent.status === 'waiting';

              return (
                <React.Fragment key={agent.id}>
                  {/* Node */}
                  <div className="flex flex-col items-center relative w-24">
                    <motion.div 
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl z-10 border transition-all duration-300 ${
                        isRunning ? 'bg-primary/20 border-primary shadow-[0_0_20px_rgba(37,99,235,0.4)]' :
                        isCompleted ? 'bg-green-500/10 border-green-500/30' :
                        isFailed ? 'bg-error/20 border-error' :
                        'bg-black/40 border-white/5 opacity-50'
                      }`}
                      animate={isRunning ? { y: [0, -5, 0] } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {isCompleted ? (
                        <span className="material-symbols-outlined text-green-400 text-lg">check</span>
                      ) : isFailed ? (
                        <span className="material-symbols-outlined text-error text-lg">close</span>
                      ) : (
                        AGENT_EMOJIS[agent.name] || "🤖"
                      )}
                    </motion.div>
                    <span className={`mt-3 text-[10px] font-bold tracking-wider uppercase text-center ${
                      isRunning ? 'text-primary' : isCompleted ? 'text-white/80' : isFailed ? 'text-error' : 'text-white/30'
                    }`}>
                      {agent.name.replace(' Agent', '')}
                    </span>
                    {agent.executionTime && (
                      <span className="text-[9px] text-white/30 font-mono mt-1">{agent.executionTime}s</span>
                    )}
                  </div>
                  
                  {/* Connector */}
                  {index < agentStates.length - 1 && (
                    <div className="flex-1 h-0.5 min-w-[40px] mx-1 mt-6 bg-white/5 relative overflow-hidden rounded-full">
                      {isCompleted && (
                        <motion.div 
                          className="absolute inset-0 bg-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 0.5 }}
                        />
                      )}
                      {isRunning && (
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(37,99,235,0.8)] w-[50%]"
                          initial={{ x: "-200%" }}
                          animate={{ x: "300%" }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        />
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Center: Large Active Agent Card */}
        <div className="flex-1 flex flex-col justify-center items-center min-h-[300px]">
          <AnimatePresence mode="wait">
            {activeAgent && (
              <motion.div
                key={activeAgent.name}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.05, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={`w-full max-w-2xl bg-[#0f111a]/80 backdrop-blur-2xl border ${
                  activeAgent.status === 'failed' ? 'border-error/40 shadow-[0_0_40px_rgba(239,68,68,0.1)]' :
                  activeAgent.status === 'completed' ? 'border-green-500/20 shadow-[0_0_40px_rgba(34,197,94,0.05)]' :
                  'border-white/10 shadow-[0_0_50px_rgba(37,99,235,0.1)]'
                } rounded-[32px] p-8 md:p-12 relative overflow-hidden`}
              >
                {activeAgent.status === 'running' && (
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-tertiary/5"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                <div className="relative z-10 flex flex-col items-center text-center w-full">
                  <div className="text-6xl md:text-7xl mb-6 filter drop-shadow-2xl">
                    {AGENT_EMOJIS[activeAgent.name] || "🤖"}
                  </div>
                  
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">
                    {activeAgent.name}
                  </h2>
                  <p className="w-full max-w-md mx-auto text-white/60 text-sm md:text-base mb-8">
                    {activeAgent.desc}
                  </p>

                  <div className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 md:p-6 text-left">
                    <span className="font-label-caps text-[10px] text-white/40 tracking-wider mb-2 block">
                      {activeAgent.status === 'completed' ? 'COMPLETED TASK' : 'CURRENT TASK / REASONING'}
                    </span>
                    <div className="flex items-start gap-3">
                      {activeAgent.status === 'running' && (
                        <span className="material-symbols-outlined text-primary animate-spin text-lg shrink-0 mt-0.5">sync</span>
                      )}
                      {activeAgent.status === 'completed' && (
                        <span className="material-symbols-outlined text-green-400 text-lg shrink-0 mt-0.5">check_circle</span>
                      )}
                      {activeAgent.status === 'failed' && (
                        <span className="material-symbols-outlined text-error text-lg shrink-0 mt-0.5">error</span>
                      )}
                      <p className="font-mono text-sm md:text-base text-white/90">
                        {currentAgentLog ? currentAgentLog.message : "Initializing agent workspace..."}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>



        {/* Expandable Activity Log */}
        <div className="w-full bg-[#0f111a]/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <button 
            onClick={() => setLogsExpanded(!logsExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors focus:outline-none"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-white/50 text-lg">terminal</span>
              <span className="font-label-caps text-xs text-white/70 tracking-widest">LIVE ACTIVITY LOG</span>
            </div>
            <motion.span 
              className="material-symbols-outlined text-white/40"
              animate={{ rotate: logsExpanded ? 180 : 0 }}
            >
              expand_more
            </motion.span>
          </button>
          
          <AnimatePresence>
            {logsExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-white/5"
              >
                <div className="p-4 max-h-[300px] overflow-y-auto custom-scrollbar flex flex-col gap-2 font-mono text-xs">
                  {liveLogs.map((log, i) => (
                    <div key={`${log.timestamp}-${i}`} className="flex gap-4 text-white/60">
                      <span className="text-tertiary/70 shrink-0">[{log.timestamp}]</span>
                      <span className="break-words text-white/80">{log.message}</span>
                    </div>
                  ))}
                  {liveLogs.length === 0 && (
                    <div className="text-white/30 text-center py-4">Awaiting telemetry...</div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
}

function CompactContext({ icon, label, value }: { icon: string, label: string, value: string }) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <span className="material-symbols-outlined text-white/30 text-sm">{icon}</span>
      <div className="flex items-baseline gap-1.5">
        <span className="font-label-caps text-[9px] text-white/40">{label}:</span>
        <span className="text-white/90 text-xs font-medium">{value}</span>
      </div>
    </div>
  );
}

function TelemetryBox({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col justify-center bg-white/5 border border-white/10 rounded-2xl px-5 py-3 backdrop-blur-md min-w-[140px]">
      <span className="font-label-caps text-[10px] text-white/40 tracking-wider mb-0.5">{label}</span>
      <span className="font-medium text-white truncate max-w-[150px]">{value}</span>
    </div>
  );
}
