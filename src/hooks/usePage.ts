import { useMemo } from "react";
import type { ApiItem, Page, PageSection } from "../types/cms";
import { useApi } from "./useApi";

/**
 * Loads a CMS page (with its published sections) by slug and offers helpers
 * to pick sections by key: section("hero"), sectionsStartingWith("action-").
 */
export function usePage(slug: string) {
  const { data, error, loading, reload } = useApi<ApiItem<Page>>(`/pages/${encodeURIComponent(slug)}`);
  const page = data?.data;

  return useMemo(() => {
    const sections = page?.sections ?? [];
    return {
      page,
      error,
      loading,
      reload,
      sections,
      section: (key: string): PageSection | undefined => sections.find((s) => s.section_key === key),
      sectionsStartingWith: (prefix: string): PageSection[] =>
        sections.filter((s) => s.section_key.startsWith(prefix)),
    };
  }, [page, error, loading, reload]);
}
