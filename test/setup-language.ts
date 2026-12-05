import { beforeEach, vi } from "vitest";
import { setLanguage } from "@shared/i18n";

// The upstream component suite asserts the English UI. The deployment browser
// suite independently covers fresh Chinese visits, switching and persistence.
beforeEach(() => {
  setLanguage("en");
  // Exclude this setup write from storage assertions without erasing async
  // module-initialization events that other tests deliberately observe.
  if (vi.isMockFunction(Storage.prototype.setItem)) {
    vi.mocked(Storage.prototype.setItem).mockClear();
  }
});
