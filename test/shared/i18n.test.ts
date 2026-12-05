import { describe, expect, it } from "vitest";
import { getLanguage, setLanguage, t } from "@shared/i18n";
import AppSettings from "@shared/appsettings";

describe("UI language and station preferences", () => {
  it("switches the document and text without changing the selected station", () => {
    AppSettings.set("station", "JJY");
    setLanguage("zh-CN");
    expect(t("Settings", "设置")).toBe("设置");
    expect(document.documentElement.lang).toBe("zh-CN");
    expect(document.title).toBe("电波钟校时");
    expect(AppSettings.get("station")).toBe("JJY");
    setLanguage("en");
    expect(getLanguage()).toBe("en");
    expect(t("Settings", "设置")).toBe("Settings");
    expect(localStorage.getItem("uiLanguage")).toBe("en");
    expect(AppSettings.get("station")).toBe("JJY");
  });

  it("uses BPC when no station has been saved and preserves valid saved choices", () => {
    localStorage.removeItem("station");
    expect(AppSettings.get("station")).toBe("BPC");
    AppSettings.set("station", "WWVB");
    expect(AppSettings.get("station")).toBe("WWVB");
    localStorage.setItem("station", "invalid");
    expect(AppSettings.get("station")).toBe("BPC");
  });
});
