import type { ReactNode } from "react";
import { useApi } from "../hooks/useApi";
import type { ApiItem, SiteSettings } from "../types/cms";
import { SettingsContext } from "./settingsContext";

/** Loads /api/settings once for the Navbar and Footer. */
function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const { data, loading, error } = useApi<ApiItem<SiteSettings>>("/settings");

  return (
    <SettingsContext.Provider value={{ settings: data?.data ?? {}, loading, error: error?.message }}>
      {children}
    </SettingsContext.Provider>
  );
}

export default SiteSettingsProvider;
