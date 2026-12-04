// Device-local storage for R3X. The app needs no account, so chats,
// creations and the daily free-message count live in the browser.

const CHATS_KEY = 'r3x_chats_v1';
const USAGE_KEY = 'r3x_usage_v1';
const MEDIA_KEY = 'r3x_media_v1';
const MAX_ITEMS = 50;

const read = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Storage full or blocked — the current session keeps working.
  }
};

export const newId = () =>
  window.crypto && window.crypto.randomUUID
    ? window.crypto.randomUUID()
    : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);

export const listChats = (query = '') => {
  const chats = read(CHATS_KEY, []);
  const q = query.trim().toLowerCase();
  return q ? chats.filter((c) => (c.title || '').toLowerCase().includes(q)) : chats;
};

export const getChat = (id) => read(CHATS_KEY, []).find((c) => c.id === id) || null;

export const saveChat = (chat) => {
  const rest = read(CHATS_KEY, []).filter((c) => c.id !== chat.id);
  write(CHATS_KEY, [{ ...chat, updated_date: new Date().toISOString() }, ...rest].slice(0, MAX_ITEMS));
  return chat;
};

export const removeChat = (id) => {
  write(CHATS_KEY, read(CHATS_KEY, []).filter((c) => c.id !== id));
};

export const clearChats = () => write(CHATS_KEY, []);

const todayKey = () => new Date().toISOString().slice(0, 10);

export const getUsageCount = () => {
  const usage = read(USAGE_KEY, null);
  return usage && usage.date === todayKey() ? usage.count : 0;
};

export const bumpUsage = () => {
  const count = getUsageCount() + 1;
  write(USAGE_KEY, { date: todayKey(), count });
  return count;
};

export const listMedia = () => read(MEDIA_KEY, []);

export const addMedia = (asset) => {
  const stored = { id: newId(), created_date: new Date().toISOString(), ...asset };
  write(MEDIA_KEY, [stored, ...listMedia()].slice(0, MAX_ITEMS));
  return stored;
};