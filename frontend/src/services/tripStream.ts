export interface TripProgressEvent {
  event_type: 'progress' | 'completed' | 'error' | 'heartbeat';
  agent_name?: string;
  status?: 'running' | 'completed' | 'failed' | 'queued';
  progress?: number;
  message?: string;
  execution_time?: number;
  timestamp?: string;
  data?: any; // FinalTravelPlan on 'completed' event
}

export class TripStreamService {
  private abortController: AbortController | null = null;

  async startStream(
    payload: any,
    onMessage: (event: TripProgressEvent) => void,
    onError: (error: string) => void
  ) {
    this.abortController = new AbortController();
    
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${API_BASE_URL}/trip/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(payload),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, details: ${errorText}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not yet supported in this browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        buffer = lines.pop() || ''; // Keep the last incomplete line in the buffer
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr) {
              try {
                const parsed: TripProgressEvent = JSON.parse(dataStr);
                onMessage(parsed);
              } catch (e) {
                console.error('Failed to parse SSE JSON:', dataStr, e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Stream error:', err);
        onError(err.message || 'Connection lost');
      }
    }
  }

  stopStream() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

export const tripStreamService = new TripStreamService();
