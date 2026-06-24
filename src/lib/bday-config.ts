export type BdayConfig = {
  name: string;
  letter: string;
  photos: { url: string; caption: string }[];
  extraMessage: string;
};

export const DEFAULT_CONFIG: BdayConfig = {
  name: "My Love",
  letter:
    "You are the most amazing person I've ever known. Every moment with you feels like a dream I never want to wake up from. Your smile lights up my darkest days, and your laugh is the sweetest music I've ever heard.\n\nThank you for being you — kind, brilliant, beautiful, and endlessly loving. Today the whole world should celebrate the day you came into it, because you've made my world infinitely brighter.\n\nForever yours,\nWith all my heart 💕",
  photos: [],
  extraMessage: "Here's to a year filled with joy, laughter, and endless love.",
};

const KEY = "bday_config";

export function loadConfig(): BdayConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: BdayConfig) {
  window.localStorage.setItem(KEY, JSON.stringify(cfg));
}

export const ADMIN_PIN = "1234";
