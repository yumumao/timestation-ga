// The built-in endpoint always belongs to this site and is never user-editable.
export const BUILTIN_TIME_PATH = "/serverTime.";

export function isTimeServerUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (!/^https:\/\//i.test(value) || value !== value.trim() || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !!url.hostname &&
      !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

export function timeRequestUrl(customUrl = "") {
  if (!isTimeServerUrl(customUrl)) throw new Error("Invalid time service URL");
  // Preserve custom paths and query strings exactly, including signed URLs.
  return customUrl || `${BUILTIN_TIME_PATH}${Math.random().toString(36).slice(2)}`;
}
