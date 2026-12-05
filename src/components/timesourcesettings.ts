import { html } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import BaseElement, { registerEventHandler } from "@shared/element";
import AppSettings from "@shared/appsettings";
import { ReadyBusyEvent, SettingsEvent } from "@shared/events";
import { t } from "@shared/i18n";
import { BUILTIN_TIME_PATH, isTimeServerUrl } from "@shared/timesource";

@customElement("time-source-settings")
export class TimeSourceSettings extends BaseElement {
  @state() private accessor url = AppSettings.get("timeServerUrl");
  @query("#custom-time-url") private accessor input!: HTMLInputElement;

  @registerEventHandler(ReadyBusyEvent)
  handleReady(ready: boolean) {
    if (ready) this.url = AppSettings.get("timeServerUrl");
  }

  @registerEventHandler(SettingsEvent)
  handleSettings(action: string) {
    if (action === "save") AppSettings.set("timeServerUrl", this.url.trim());
    if (action === "close") this.url = AppSettings.get("timeServerUrl");
  }

  #change = (event: Event) => {
    this.url = (event.target as HTMLInputElement).value;
  };

  protected updated() {
    this.input.setCustomValidity(isTimeServerUrl(this.url.trim()) ? "" :
      t("Enter a full HTTPS URL without username, password or fragment, or leave blank.",
        "请输入完整HTTPS网址，不含用户名、密码或#片段；也可留空。"));
  }

  protected render() {
    return html`
      <section class="flex min-w-0 flex-col gap-2 border-t border-base-300 pt-4">
        <h4 class="font-semibold sm:text-lg">${t("Time service", "网络校时服务")}</h4>
        <p class="text-sm">${t("Built-in (read-only): this website", "内置服务（只读）：本站")}</p>
        <code class="break-all text-xs" data-testid="builtin-time-url">${location.origin}${BUILTIN_TIME_PATH}*</code>
        <label for="custom-time-url" class="text-sm">${t("Custom HTTPS URL (optional)", "自定义HTTPS网址（选填）")}</label>
        <input id="custom-time-url" name="timeServerUrl" type="text" inputmode="url"
          class="input input-bordered w-full min-w-0 text-sm" autocomplete="off" spellcheck="false"
          placeholder="https://time.example.com/" aria-describedby="time-source-help"
          .value=${this.url} @input=${this.#change} />
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="btn btn-outline btn-sm" data-testid="reset-time-source"
            @click=${() => { this.url = ""; }}>${t("Restore default service", "恢复默认服务")}</button>
          <span class="text-xs">${t("Save settings to use on the next sync.", "保存设置后，下次校时生效。")}</span>
        </div>
        <p id="time-source-help" class="text-xs leading-relaxed opacity-80">
          ${t("Leave blank to use the fixed built-in service. Custom services must support HTTPS HEAD requests and return a valid Date response header. Cross-origin services must allow CORS and expose Date (Access-Control-Expose-Headers: Date). NTP addresses and JSON-only APIs are not supported. If unavailable, the current time is kept and you can continue using the app.",
            "留空使用固定内置服务。自定义服务须支持HTTPS HEAD请求，并返回有效Date响应头；跨站服务须允许CORS，且公开Date响应头（Access-Control-Expose-Headers: Date）。不支持NTP地址或仅返回JSON时间的接口。服务不可用时保留当前时间，不影响继续使用。")}
        </p>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { "time-source-settings": TimeSourceSettings; }
}
