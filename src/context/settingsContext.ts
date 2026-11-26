import { createContext, useContext } from "react";
import type { SiteSettings } from "../types/cms";

export interface SettingsState {
  settings: SiteSettings;
  loading: boolean;
  error?: string;
}

export const SettingsContext = createContext<SettingsState>({ settings: {}, loading: true });

/** Website settings (organization name, contact details, social links) from the CMS. */
export function useSettings(): SettingsState {
  return useContext(SettingsContext);
}
