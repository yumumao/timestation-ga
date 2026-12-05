import EventBus from "@shared/eventbus";
import AppSettings from "@shared/appsettings";
import {
  ServerOffsetEvent,
  ServerTimeReadyEvent,
  TimeSignalStateChangeEvent,
  TimeSyncStatusEvent,
} from "@shared/events";

export type ServerOffsetEstimate = {
  serverOffset: number | undefined;
  finished: boolean;
};
export type ServerTimeParams = { timeout: number; precision: number; url?: string };
export const kServerTimePrecision = 100 as const;
export const kServerTimeTimeout = 8000 as const;
export type TimeSyncStatus = {
  phase: "device" | "syncing" | "synced" | "pending" | "failed";
  appliedOffset: number;
  hasNetworkTime: boolean;
};

export class ServerTimeTask {
  #worker?: Worker;
  #watchdog?: ReturnType<typeof setTimeout>;
  #transmitting = false;
  #pendingOffset?: number;
  #status: TimeSyncStatus = {
    phase: "device",
    appliedOffset: 0,
    hasNetworkTime: false,
  };

  constructor() {
    EventBus.subscribe(
      this,
      TimeSignalStateChangeEvent,
      this.#handleTransmission,
    );
  }

  get status(): TimeSyncStatus {
    return this.#status;
  }

  #setStatus(phase: TimeSyncStatus["phase"]) {
    this.#status = { ...this.#status, phase };
    EventBus.publish(TimeSyncStatusEvent, this.#status);
  }

  // Cover the interval before the audio worker reports startup.
  holdCorrections() {
    this.#transmitting = true;
  }

  #handleTransmission = (state: string) => {
    this.#transmitting = state !== "idle";
    if (!this.#transmitting && this.#pendingOffset != null)
      this.#apply(this.#pendingOffset);
  };

  #apply(offset: number) {
    this.#pendingOffset = undefined;
    this.#status = {
      ...this.#status,
      appliedOffset: offset,
      hasNetworkTime: true,
    };
    // Zero must also undo any old correction after a successful resync.
    EventBus.publish(ServerOffsetEvent, offset);
    this.#setStatus("synced");
  }

  sync() {
    if (this.#worker != null || this.#pendingOffset != null) return;
    this.#setStatus("syncing");
    try {
      this.#worker = new Worker(
        new URL("@shared/servertimeworker.ts", import.meta.url),
        { type: "module" },
      );
      this.#worker.addEventListener("message", this.#handleWorkerMessage);
      this.#worker.addEventListener("error", this.#handleWorkerError);
      this.#watchdog = setTimeout(
        () => this.#finish(),
        kServerTimeTimeout + 2000,
      );
      this.#worker.postMessage({
        timeout: kServerTimeTimeout,
        precision: kServerTimePrecision,
        url: AppSettings.get("timeServerUrl"),
      });
    } catch {
      this.#finish();
    }
  }

  #handleWorkerMessage = (event: MessageEvent<ServerOffsetEstimate>) => {
    if (event.currentTarget !== this.#worker || !event.data.finished) return;
    this.#finish(event.data.serverOffset);
  };

  #handleWorkerError = (event: Event) => {
    event.preventDefault();
    this.#finish();
  };

  #finish(offset?: number) {
    this.#stopWorker();
    if (typeof offset !== "number" || !Number.isFinite(offset)) {
      this.#setStatus("failed");
    } else if (this.#transmitting) {
      this.#pendingOffset = offset;
      this.#setStatus("pending");
    } else {
      this.#apply(offset);
    }
    EventBus.publish(ServerTimeReadyEvent);
  }

  #stopWorker() {
    clearTimeout(this.#watchdog);
    this.#worker?.removeEventListener("message", this.#handleWorkerMessage);
    this.#worker?.removeEventListener("error", this.#handleWorkerError);
    this.#worker?.terminate();
    this.#worker = undefined;
  }

  dispose() {
    this.#stopWorker();
    EventBus.unsubscribe(this, TimeSignalStateChangeEvent);
  }
}

const task = new ServerTimeTask();
export const getTimeSyncStatus = () => task.status;
export const holdTimeCorrections = () => task.holdCorrections();
export default function serverTimeTask() {
  task.sync();
}
