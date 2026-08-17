import { Injectable, signal, DestroyRef, inject } from '@angular/core';

export interface ConnectedDevice {
  id: string;
  nickname: string;
  platform: string;
  tapCount: number;
  isPulsing: boolean;
  isOnline: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NodeMonitorService {
  private worker!: Worker;
  private destroyRef = inject(DestroyRef);

  // 💡 Pure reactive state node for the UI grid
  devices = signal<ConnectedDevice[]>([]);

  constructor() {
    this.initWebWorker();
    
    // Automatically terminate worker when service is destroyed
    this.destroyRef.onDestroy(() => {
      if (this.worker) {
        this.worker.terminate();
        console.log('🏗️ System Infrastructure: Web Worker terminated safely.');
      }
    });
  }

  private initWebWorker(): void {
    if (typeof Worker !== 'undefined') {
      // Instantiate the background thread worker natively supported by Angular CLI
      this.worker = new Worker(new URL('./streaming-processor.worker', import.meta.url));
      
      // Listen to the background processor's micro-batched payloads
      this.worker.onmessage = ({ data }) => {
        if (data.type === 'RENDER_BATCH_UPDATE') {
          // Push low-overhead data directly into the Angular UI Signal
          this.devices.set(data.devices);
        }
      };
    } else {
      console.warn('Web Workers are not supported in this browser environment.');
    }
  }

  /**
   * Mock system connector to simulate high-frequency network packets for local testing.
   * In production, this method hooks into your Google Cloud SSE / Firebase snapshot stream.
   */
  public simulateLiveAudienceTraffic(): void {
    const platforms = ['iOS', 'Android', 'Mobile-Safari', 'Chrome-Mobile'];
    const names = ['Melvin', 'Njuguna', 'Alpha', 'Omondi', 'Kamau', 'Amina', 'Wanjiku', 'Mwangi', 'Cherono', 'Kiprotich'];
    
    // Generate an initial pool of 120 distributed mock device nodes
    const mockNodes = Array.from({ length: 120 }, (_, i) => ({
      id: `node_${i}`,
      nickname: names[i % names.length] + ` #${Math.floor(Math.random() * 90 + 10)}`,
      platform: platforms[i % platforms.length],
      timestamp: Date.now()
    }));

    // Bombard the Web Worker with real-time continuous message packets every 80ms
    setInterval(() => {
      // Pick 5 random nodes that "clicked or updated" simultaneously in this tick
      const highFrequencyBursts = Array.from({ length: 5 }, () => {
        const randomNode = mockNodes[Math.floor(Math.random() * mockNodes.length)];
        return { ...randomNode, timestamp: Date.now() };
      });

      this.worker.postMessage({
        type: 'RAW_STREAM_PUSH',
        payload: highFrequencyBursts
      });
    }, 80);
  }
}
