// throttle.js
const COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes

export function shouldCallApi(key: any) {
  const now = Date.now();
  const storageKey = `last_api_call_${key}`;
  const lastCallStr = sessionStorage.getItem(storageKey);
  const lastCall = lastCallStr ? parseInt(lastCallStr, 10) : 0;

  if (now - lastCall < COOLDOWN_MS) {
    return false; // too soon
  }

  sessionStorage.setItem(storageKey, now.toString());
  return true;
}
