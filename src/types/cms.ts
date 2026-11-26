/** TypeScript shapes of the Laravel CMS API responses. */

export type Status = "draft" | "published";

export interface ApiItem<T> {
  data: T;
  message?: string;
}

export interface ApiList<T> {
  data: T[];
  message?: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
}

export interface MessageResponse {
  message: string;
}

export interface PageSection {
  id: number;
  page_id: number;
  section_key: string;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  icon: string | null;
  media_id: number | null;
  image_url: string | null;
  cta_text: string | null;
  cta_link: string | null;
  secondary_cta_text: string | null;
  secondary_cta_link: string | null;
  display_order: number;
  status: Status;
  updated_at: string | null;
}

export interface Page {
  id: number;
  title: string;
  slug: string;
  status: Status;
  is_core: boolean;
  sections_count?: number;
  sections?: PageSection[];
  updated_at: string | null;
}

export interface Program {
  id: number;
  title: string;
  description: string;
  icon: string | null;
  items: string[];
  items_text: string | null;
  media_id: number | null;
  image_url: string | null;
  display_order: number;
  status: Status;
  published_at: string | null;
  updated_at: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  media_id: number | null;
  image_url: string | null;
  status: Status;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Media {
  id: number;
  filename: string;
  url: string;
  mime_type: string;
  size: number;
  alt_text: string | null;
  usage_count?: number;
  created_at: string | null;
}

/** Public settings: { org_name: "...", contact_email: "..." } */
export type SiteSettings = Record<string, string | null>;

export interface SettingRow {
  id: number;
  setting_key: string;
  setting_value: string | null;
  label: string;
  type: "text" | "textarea" | "email" | "url";
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
}

export interface DashboardStats {
  pages: number;
  sections: number;
  published_sections: number;
  programs: number;
  announcements: number;
  published_announcements: number;
  media: number;
  settings: number;
}
