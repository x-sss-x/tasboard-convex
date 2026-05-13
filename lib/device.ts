const STORAGE_KEY = "tascboard:deviceName";

function detectOS(ua: string) {
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/Mac/i.test(ua)) return "Mac";
  if (/Win/i.test(ua)) return "Windows";
  if (/Linux/i.test(ua)) return "Linux";
  return "Unknown OS";
}

function detectBrowser(ua: string) {
  if (/Edg/i.test(ua)) return "Edge";
  if (/OPR|Opera/i.test(ua)) return "Opera";
  if (/Chrome/i.test(ua) && !/Edg|OPR/i.test(ua)) return "Chrome";
  if (/Firefox/i.test(ua)) return "Firefox";
  if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) return "Safari";
  return "Browser";
}

export function getDeviceName(): string {
  if (typeof window === "undefined") return "Server";
  try {
    const cached = window.localStorage.getItem(STORAGE_KEY);
    if (cached) return cached;
  } catch {
    // localStorage unavailable; fall through to detection
  }

  const ua = window.navigator.userAgent || "";
  const name = `${detectOS(ua)} · ${detectBrowser(ua)}`;

  try {
    window.localStorage.setItem(STORAGE_KEY, name);
  } catch {
    // ignore persistence failures
  }
  return name;
}
