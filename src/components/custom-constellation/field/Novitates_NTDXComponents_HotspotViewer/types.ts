// Type definitions for Hotspot Viewer component

export interface HotspotItem {
  id: string;
  itemId: number;
  itemName: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pyGUID?: string;
  isSelected?: boolean;
}

export interface ConfigurationSource {
  pyGUID?: string;
  ImageType?: string;
  ImageSource?: string;
  ImageSize?:
    | {
        Width?: number;
        Height?: number;
      }
    | string; // Can be object {Width, Height} or string "600x600"
  Items?: ConfigurationItem[];
  [key: string]: unknown;
}

export interface ConfigurationItem {
  ItemID: number | string;
  ItemName: string;
  Mode: string;
  X: number | string;
  Y: number | string;
  Width: number | string;
  Height: number | string;
  pyGUID?: string;
  [key: string]: unknown;
}

export interface PegaDataPageResponse<T = unknown> {
  data?: T | T[];
  pyStatusValue?: string;
  pyStatusMessage?: string;
  pyResponseData?: string;
  pyResponseMessage?: string;
  pyGUID?: string;
  pyErrMsg?: string;
  [key: string]: unknown;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

/** Data for the hotspot detail modal (from modal config data page) */
export interface HotspotDetailModalData {
  /** Main title (e.g. "Brazil", or use name) */
  name?: string;
  /** Subtitle / location (e.g. "São Paulo") */
  subtitle?: string;
  /** Capital (displayed with location-solid icon, no label) */
  capital?: string;
  /** Image URL for header */
  imageURL?: string;
  /** Description paragraph */
  description?: string;
  /** Optional info rows: e.g. [{ label: "5.9M Population" }, { label: "Business Excellence" }] */
  infoItems?: Array<{ label: string; icon?: string }>;
  /** Call-to-action button label (e.g. "Explore Services") - click selects the hotspot */
  actionLabel?: string;
  /** Optional code (e.g. "AU", "IN") */
  code?: string;
  /** Raw population number - can be formatted as info row if infoItems not provided */
  population?: number;
  /** pyGUID from modal data page – used for triggerFieldChange when user clicks Explore Services */
  pyGUID?: string;
  [key: string]: unknown;
}
