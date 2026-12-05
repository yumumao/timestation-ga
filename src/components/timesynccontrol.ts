import { html } from "lit";
import { customElement, state } from "lit/decorators.js";
import BaseElement, { registerEventHandler } from "@shared/element";
import { TimeSyncStatusEvent } from "@shared/events";
import { t } from "@shared/i18n";
import serverTimeTask, {
  getTimeSyncStatus,
  TimeSyncStatus,
} from "@shared/servertime";

@customElement("time-sync-control")
export class TimeSyncControl extends BaseElement {
  @state()
  private accessor syncStatus = getTimeSyncStatus();

  @registerEventHandler(TimeSyncStatusEvent)
  handleTimeSyncStatus(status: TimeSyncStatus) {
    this.syncStatus = status;
  }

  connectedCallback() {
    super.connectedCallback();
    this.syncStatus = getTimeSyncStatus();
  }

  #message() {
    const { phase, hasNetworkTime } = this.syncStatus;
    switch (phase) {
      case "syncing":
        return hasNetworkTime ?
            t(
              "Keeping last correction · syncing · ready to use",
              "保留上次校时 · 后台校时中，不影响使用",
            )
          : t(
              "Device time · syncing in background · ready to use",
              "设备时间 · 后台校时中，不影响使用",
            );
      case "synced":
        return t("Network time applied", "已网络校时");
      case "pending":
        return t(
          "Synced · applies after stopping · transmission unaffected",
          "校时完成，停止发送后应用 · 不影响发送",
        );
      case "failed":
        return hasNetworkTime ?
            t("Sync failed · keeping last correction · ready to use", "校时失败，保留上次结果 · 不影响使用")
          : t("Sync failed · using device time · ready to use", "校时失败，使用设备时间 · 不影响使用");
      default:
        return t("Using device time · ready to use", "使用设备时间 · 可直接使用");
    }
  }

  protected render() {
    const busy = this.syncStatus.phase === "syncing";
    const pending = this.syncStatus.phase === "pending";
    return html`
      <div
        class="flex items-center gap-2 text-xs font-normal sm:text-sm"
      >
        <button
          type="button"
          class="btn btn-outline btn-sm shrink-0"
          data-testid="sync-time"
          ?disabled=${busy || pending}
          @click=${serverTimeTask}
        >
          ${busy ? t("Syncing…", "校时中…") : t("Sync time", "网络校时")}
        </button>
        <span class="min-w-0" role="status" data-testid="time-sync-status"
          >${this.#message()}</span
        >
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "time-sync-control": TimeSyncControl;
  }
}
