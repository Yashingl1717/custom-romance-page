import { useEffect, useState } from "react";
import { loadConfig, type BdayConfig, DEFAULT_CONFIG } from "./bday-config";

export function useBdayConfig(): BdayConfig {
  const [cfg, setCfg] = useState<BdayConfig>(DEFAULT_CONFIG);
  useEffect(() => {
    setCfg(loadConfig());
    const onStorage = () => setCfg(loadConfig());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return cfg;
}
