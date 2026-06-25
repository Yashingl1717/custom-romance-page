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
export const ADMIN_PIN = "1234";

/** True when the page was opened via a generated share link */
export function isSharedView(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hash.startsWith("#data=");
}

/** Encode config into a shareable URL. Base64 photos are stripped (too large). */
export function generateShareUrl(cfg: BdayConfig): string {
  try {
    const clean = {
      name: cfg.name || '',
      letter: cfg.letter || '',
      extraMessage: cfg.extraMessage || '',
      photos: (cfg.photos || []).filter((p) => p.url && !p.url.startsWith('data:')),
    };
    const json = JSON.stringify(clean);
    const encoded = btoa(unescape(encodeURIComponent(json)));
    return window.location.origin + '/#data=' + encoded;
  } catch (e) {
    console.error('generateShareUrl failed', e);
    return window.location.origin + '/';
  }
}

export function loadConfig(): BdayConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;

  const hash = window.location.hash;
  if (hash.startsWith('#data=')) {
    try {
      const encoded = hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json);
      return { ...DEFAULT_CONFIG, ...parsed };
    } catch (e) {
      console.error('loadConfig decode failed', e);
    }
  }

  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: BdayConfig) {
  window.localStorage.setItem(KEY, JSON.stringify(cfg));
}
