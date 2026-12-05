import { t } from "@shared/i18n";
import { html } from "lit";
import { customElement, property, query } from "lit/decorators.js";

import "@components/arrowdropdown";
import { ArrowDropdown } from "@components/arrowdropdown";
import "@components/collapsesetting";
import "@components/infodropdown";
import "@components/timesourcesettings";

import AppSettings from "@shared/appsettings";
import BaseElement, { registerEventHandler } from "@shared/element";
import { ReadyBusyEvent, SettingsEvent } from "@shared/events";
import { AdvancedSettingsGroup } from "@shared/groups";

@customElement("advanced-settings")
export class AdvancedSettings extends BaseElement {
  @property({ type: Boolean, reflect: true })
  accessor audible = false;

  @property({ type: Boolean, reflect: true })
  accessor noclip = true;

  @property({ type: Boolean, reflect: true })
  accessor sync = true;

  @query("advanced-settings arrow-dropdown", true)
  private accessor arrowDropdown!: ArrowDropdown;

  @registerEventHandler(SettingsEvent)
  handleSettings(eventType: string) {
    this.arrowDropdown.open = false;
    if (eventType === "save") this.#saveSettings();
  }

  @registerEventHandler(ReadyBusyEvent)
  handleReadyBusy(ready: boolean) {
    if (ready) this.#getSettings();
  }

  #getSettings() {
    this.audible = AppSettings.get("audible");
    this.noclip = AppSettings.get("noclip");
    this.sync = AppSettings.get("sync");
  }

  #saveSettings() {
    AppSettings.set("audible", this.audible);
    AppSettings.set("noclip", this.noclip);
    AppSettings.set("sync", this.sync);
  }

  #changeAudible = () => {
    this.audible = !this.audible;
  };

  #changeNoclip = () => {
    this.noclip = !this.noclip;
  };

  #changeSync = () => {
    this.sync = !this.sync;
  };

  protected render() {
    return html`
      <div class="flex flex-col">
        <div class="flex items-center">
          <h3 class="grow text-lg font-bold sm:text-xl">
            ${t("Advanced", "高级选项")}
          </h3>

          <arrow-dropdown
            classes="flex-nowrap after:shrink-0"
            .group=${AdvancedSettingsGroup}
          ></arrow-dropdown>
        </div>

        <collapse-setting
          .group=${AdvancedSettingsGroup}
          .content=${html`
            <div class="ml-2 mt-4 flex flex-col gap-4">
              <div class="flex h-12 items-center">
                <h4 class="font-semibold sm:text-lg">
                  ${t("Audible", "可听声音")}
                </h4>

                <info-dropdown
                  class="grow"
                  classes="max-w-[13rem] min-[380px]:max-w-[17rem]"
                  .content=${html`
                    <h4 class="font-bold">${t("Audible", "可听声音")}</h4>
                    <span class="text-sm"
                      >${t(
                        "Makes emulated time signal audible. Also prevents it from setting clocks!",
                        "将模拟信号降调为可听声音；开启后无法给钟表校时！",
                      )}</span
                    >
                  `}
                  grow
                ></info-dropdown>

                <input
                  class="checkbox mr-2"
                  type="checkbox"
                  name="audible"
                  @change=${this.#changeAudible}
                  .checked=${this.audible}
                />
              </div>

              <div class="flex h-12 items-center">
                <h4 class="font-semibold sm:text-lg">
                  ${t("Smoothing", "波形平滑")}
                </h4>

                <info-dropdown
                  class="grow"
                  classes="max-w-[12rem] min-[460px]:max-w-[21rem]"
                  .content=${html`
                    <h4 class="font-bold">${t("Smoothing", "波形平滑")}</h4>
                    <span class="text-sm"
                      >${t(
                        "Prevents clipping, but may be less compatible.",
                        "避免波形削波，但可能降低部分设备的兼容性。",
                      )}</span
                    >
                  `}
                  grow
                ></info-dropdown>

                <input
                  class="checkbox mr-2"
                  type="checkbox"
                  name="noclip"
                  @change=${this.#changeNoclip}
                  .checked=${this.noclip}
                />
              </div>

              <div class="flex h-12 items-center">
                <h4 class="font-semibold sm:text-lg">
                  ${t("Sync time", "自动网络校时")}
                </h4>

                <info-dropdown
                  class="grow"
                  classes="max-w-[11rem] min-[420px]:max-w-[20rem]"
                  .content=${html`
                    <h4 class="font-bold">${t("Sync time", "自动网络校时")}</h4>
                    <span class="text-sm"
                      >${t(
                        "Sync in the background on next page open. You can also sync manually below the clock.",
                        "下次打开页面时在后台网络校时，不影响立即使用；也可点击时间下方的网络校时按钮。",
                      )}</span
                    >
                  `}
                  grow
                ></info-dropdown>

                <input
                  class="checkbox mr-2"
                  type="checkbox"
                  name="sync"
                  @change=${this.#changeSync}
                  .checked=${this.sync}
                />
              </div>
              <time-source-settings></time-source-settings>
            </div>
          `}
        ></collapse-setting>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "advanced-settings": AdvancedSettings;
  }
}
