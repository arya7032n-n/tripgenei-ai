import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TripCreateRequest } from '../services/api';
import { tripStreamService } from '../services/tripStream';
import type { TripProgressEvent } from '../services/tripStream';

export interface AgentState {
  id: string;
  name: string;
  desc: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  executionTime?: number;
}

const INITIAL_AGENTS: AgentState[] = [
  { id: "planner", name: "Planner Agent", desc: "Extracting travel preferences...", status: "queued" },
  { id: "budget", name: "Budget Agent", desc: "Allocating travel budget...", status: "queued" },
  { id: "weather", name: "Weather Agent", desc: "Analyzing micro-climates...", status: "queued" },
  { id: "stay", name: "Stay Agent", desc: "Hunting down accommodations...", status: "queued" },
  { id: "food", name: "Food Agent", desc: "Curating culinary gems...", status: "queued" },
  { id: "attractions", name: "Attractions Agent", desc: "Scanning for local experiences...", status: "queued" },
  { id: "strategist", name: "Trip Strategist Agent", desc: "Synthesizing final travel plan...", status: "queued" },
];

export function useTrip() {
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'streaming' | 'completed'>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [tripData, setTripData] = useState<any | null>(null);
  const [tripContext, setTripContext] = useState<TripCreateRequest | null>(null);
  
  const [overallProgress, setOverallProgress] = useState(0);
  const [agentStates, setAgentStates] = useState<AgentState[]>(INITIAL_AGENTS);
  const [liveLogs, setLiveLogs] = useState<{timestamp: string, message: string}[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  
  const navigate = useNavigate();

  // Load from local storage or context if it's already set? No, we will just pass it around.
  
  const submitTrip = useCallback((data: TripCreateRequest) => {
    setError(null);
    setTripContext(data);
    setConnectionStatus('connecting');
    setOverallProgress(0);
    setAgentStates(INITIAL_AGENTS);
    setLiveLogs([]);
    setTripData(null);
    setCurrentAgent(null);
    
    // Navigate immediately to processing page so animations start
    navigate('/processing', { state: { tripContext: data } });
  }, [navigate]);

  const startStreaming = useCallback((data: TripCreateRequest) => {
    setConnectionStatus('connecting');
    
    tripStreamService.startStream(
      data,
      (event: TripProgressEvent) => {
        if (event.event_type === 'error') {
          setError(event.message || 'An error occurred');
          setConnectionStatus('disconnected');
          if (event.agent_name) {
            setAgentStates(prev => prev.map(a => 
              a.name === event.agent_name ? { ...a, status: 'failed' } : a
            ));
          }
          return;
        }

        if (event.event_type === 'completed' && event.data) {
          setConnectionStatus('completed');
          setTripData(event.data);
          setOverallProgress(100);
          setAgentStates(prev => prev.map(a => 
            a.name === event.agent_name ? { ...a, status: 'completed', executionTime: event.execution_time } : a
          ));
          navigate('/recommendation', { state: { tripData: event.data, tripContext: data } });
          return;
        }

        if (event.event_type === 'progress') {
          setConnectionStatus('streaming');
          
          if (event.progress !== undefined) {
            setOverallProgress(event.progress);
          }
          
          if (event.agent_name) {
            setCurrentAgent(event.agent_name);
            setAgentStates(prev => prev.map(a => {
              if (a.name === event.agent_name) {
                return {
                  ...a,
                  status: event.status as any || 'running',
                  executionTime: event.execution_time
                };
              }
              // Mark previous agents as completed just in case
              const index = prev.findIndex(x => x.name === event.agent_name);
              const aIndex = prev.findIndex(x => x.name === a.name);
              if (aIndex < index) {
                return { ...a, status: 'completed' };
              }
              return a;
            }));
          }

          if (event.message && event.timestamp) {
            setLiveLogs(prev => [{ timestamp: event.timestamp!, message: event.message! }, ...prev]);
          }
        }
      },
      (err) => {
        setError(err);
        setConnectionStatus('disconnected');
      }
    );
  }, [navigate]);

  const clearError = useCallback(() => setError(null), []);

  const retryStream = useCallback((fallbackContext?: TripCreateRequest) => {
    const contextToUse = tripContext || fallbackContext;
    if (contextToUse) {
      startStreaming(contextToUse);
    }
  }, [tripContext, startStreaming]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      tripStreamService.stopStream();
    };
  }, []);

  return { 
    submitTrip, 
    startStreaming,
    retryStream,
    connectionStatus, 
    error, 
    tripData, 
    tripContext,
    overallProgress,
    agentStates,
    liveLogs,
    currentAgent,
    clearError
  };
}
