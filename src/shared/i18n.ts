import type { ReactiveController, ReactiveControllerHost } from "lit";

export type UiLanguage = "zh-CN" | "en";
const storageKey = "uiLanguage";
const languageEvent = "time-station-language-change";

function readLanguage(): UiLanguage {
  try {
    return window.localStorage.getItem(storageKey) === "en" ? "en" : "zh-CN";
  } catch {
    return "zh-CN";
  }
}

let language = readLanguage();

export function getLanguage(): UiLanguage {
  return language;
}

export function t<English, Chinese>(
  english: English,
  chinese: Chinese,
): English | Chinese {
  return language === "zh-CN" ? chinese : english;
}

function updateDocumentLanguage() {
  document.documentElement.lang = language;
  document.title = t("Time Station Emulator", "电波钟校时");
}

export function setLanguage(value: UiLanguage) {
  language = value;
  try {
    window.localStorage.setItem(storageKey, value);
  } catch {
    // The switch still works for this page when browser storage is unavailable.
  }
  updateDocumentLanguage();
  window.dispatchEvent(new Event(languageEvent));
}

export class LanguageController implements ReactiveController {
  constructor(private host: ReactiveControllerHost) {
    host.addController(this);
  }

  private changed = () => this.host.requestUpdate();

  hostConnected() {
    window.addEventListener(languageEvent, this.changed);
  }

  hostDisconnected() {
    window.removeEventListener(languageEvent, this.changed);
  }
}

updateDocumentLanguage();
