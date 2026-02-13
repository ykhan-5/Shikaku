const KEY = 'shikaku_device_hash';

export function getDeviceHash(): string {
  let hash = localStorage.getItem(KEY);
  if (!hash) {
    hash = crypto.randomUUID();
    localStorage.setItem(KEY, hash);
  }
  return hash;
}
