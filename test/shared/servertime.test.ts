import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ServerTimeTask } from "@shared/servertime";
import AppSettings from "@shared/appsettings";
import EventBus from "@shared/eventbus";
import { ServerOffsetEvent, TimeSignalStateChangeEvent } from "@shared/events";

class TestWorker extends EventTarget {
  static instances: TestWorker[] = [];
  postMessage = vi.fn();
  terminate = vi.fn();
  constructor() {
    super();
    TestWorker.instances.push(this);
  }
  finish(serverOffset: number | undefined) {
    this.dispatchEvent(
      new MessageEvent("message", { data: { serverOffset, finished: true } }),
    );
  }
}

describe("Background network time", () => {
  let task: ServerTimeTask;
  const listener = {};
  let offsets: number[];
  beforeEach(() => {
    TestWorker.instances = [];
    offsets = [];
    vi.stubGlobal("Worker", TestWorker);
    task = new ServerTimeTask();
    EventBus.subscribe(listener, ServerOffsetEvent, (offset: number) =>
      offsets.push(offset),
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    task.dispose();
    EventBus.unsubscribe(listener, ServerOffsetEvent);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("uses the saved custom source on each new sync and can return to built-in", () => {
    const get = vi.spyOn(AppSettings, "get");
    get.mockReturnValueOnce("https://clock.example/time?region=cn&v=1");
    task.sync();
    expect(TestWorker.instances[0].postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ url: "https://clock.example/time?region=cn&v=1" }),
    );
    TestWorker.instances[0].finish(0);
    get.mockReturnValueOnce("");
    task.sync();
    expect(TestWorker.instances[1].postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ url: "" }),
    );
  });

  it("starts with device time and deduplicates simultaneous sync requests", () => {
    expect(task.status.phase).toBe("device");
    expect(TestWorker.instances).toHaveLength(0);
    task.sync();
    task.sync();
    expect(TestWorker.instances).toHaveLength(1);
    expect(task.status.phase).toBe("syncing");
  });

  it("applies a result while idle, including zero after a previous correction", () => {
    task.sync();
    TestWorker.instances[0].finish(1200);
    expect(task.status.phase).toBe("synced");
    expect(offsets).toEqual([1200]);
    task.sync();
    TestWorker.instances[1].finish(0);
    expect(offsets).toEqual([1200, 0]);
    expect(task.status.appliedOffset).toBe(0);
  });

  it("defers corrections during transmission and applies them only once it is idle", () => {
    task.sync();
    task.holdCorrections();
    TestWorker.instances[0].finish(-800);
    expect(task.status.phase).toBe("pending");
    expect(offsets).toEqual([]);
    EventBus.publish(TimeSignalStateChangeEvent, "running");
    EventBus.publish(TimeSignalStateChangeEvent, "fadeout");
    expect(offsets).toEqual([]);
    EventBus.publish(TimeSignalStateChangeEvent, "idle");
    expect(offsets).toEqual([-800]);
    expect(task.status.phase).toBe("synced");
  });

  it.each([undefined, NaN, Infinity])(
    "keeps the previous time after failed/invalid calibration (%s)",
    (invalid) => {
      task.sync();
      TestWorker.instances[0].finish(500);
      task.sync();
      TestWorker.instances[1].finish(invalid);
      expect(offsets).toEqual([500]);
      expect(task.status.phase).toBe("failed");
      expect(task.status.hasNetworkTime).toBe(true);
    },
  );

  it("recovers from a worker error so the user can retry", () => {
    task.sync();
    TestWorker.instances[0].dispatchEvent(new Event("error"));
    expect(task.status.phase).toBe("failed");
    expect(task.status.hasNetworkTime).toBe(false);
    task.sync();
    expect(TestWorker.instances).toHaveLength(2);
  });

  it("ends a stalled worker instead of leaving the manual button disabled", () => {
    vi.useFakeTimers();
    task.sync();
    vi.advanceTimersByTime(12000);
    expect(task.status.phase).toBe("failed");
    expect(TestWorker.instances[0].terminate).toHaveBeenCalledOnce();
    task.sync();
    expect(TestWorker.instances).toHaveLength(2);
  });
});
