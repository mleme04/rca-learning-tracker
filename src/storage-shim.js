// The app was written against the Claude artifact's `window.storage` API:
//   await window.storage.get(key)  -> { value } | null
//   await window.storage.set(key, value)
// Outside the artifact that object doesn't exist, so map the same calls onto
// the browser's localStorage. Data stays in this browser, on this machine.

const PREFIX = 'rca-tracker:';

if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? null : { value };
    },
    async set(key, value) {
      localStorage.setItem(PREFIX + key, String(value));
      return { value: String(value) };
    },
    async delete(key) {
      localStorage.removeItem(PREFIX + key);
    },
  };
}
