/// <reference lib="webworker" />

interface AudienceTapPayload {
  id: string;
  nickname: string;
  platform: string;
  timestamp: number;
}

const processedBatch: Map<string, { id: string; nickname: string; platform: string; tapCount: number; isPulsing: boolean }> = new Map();

addEventListener('message', ({ data }) => {
  const messageData = data as { type: string; payload: any };

  if (messageData.type === 'RAW_STREAM_PUSH') {
    const rawEvents = messageData.payload as AudienceTapPayload[];

    rawEvents.forEach(event => {
      const existing = processedBatch.get(event.id);
      if (existing) {
        existing.tapCount += 1;
        existing.isPulsing = true;
      } else {
        processedBatch.set(event.id, {
          id: event.id,
          nickname: event.nickname,
          platform: event.platform,
          tapCount: 1,
          isPulsing: true
        });
      }
    });

    postMessage({
      type: 'RENDER_BATCH_UPDATE',
      devices: Array.from(processedBatch.values())
    });

    processedBatch.forEach(device => {
      device.isPulsing = false;
    });
  }
});
