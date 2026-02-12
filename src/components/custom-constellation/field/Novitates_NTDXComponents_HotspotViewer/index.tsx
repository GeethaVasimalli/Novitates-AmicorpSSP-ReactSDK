import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Text, withConfiguration, registerIcon } from '@pega/cosmos-react-core';
import * as trash from '@pega/cosmos-react-core/lib/components/Icon/icons/trash.icon';
import * as locationSolid from '@pega/cosmos-react-core/lib/components/Icon/icons/location-solid.icon';
import * as usersSolid from '@pega/cosmos-react-core/lib/components/Icon/icons/users-solid.icon';
import type { PConnFieldProps } from '../shared/PConnProps';
import '../shared/create-nonce';

// Register Pega icons (used by HotspotDetailModal)
registerIcon(trash, locationSolid, usersSolid);
import {
  StyledWrapper,
  StyledHeadingContainer,
  StyledConfigurationHeading,
  StyledInstructionText,
  StyledMainLayout,
  StyledImageColumn,
  StyledImageContainer,
  StyledImage,
  StyledHotspotOverlay,
  StyledHotspotCircle,
  StyledLoadingContainer,
  StyledSpinner,
  StyledErrorText,
  StyledEmptyState,
  StyledEmptyStateText
} from './styles';
import type { HotspotItem, ConfigurationSource, ConfigurationItem, PegaDataPageResponse, ImageDimensions, HotspotDetailModalData } from './types';
import { HotspotDetailModal } from './HotspotDetailModal';

// Interface for props
interface NovitatesNtdxComponentsHotspotViewerProps extends PConnFieldProps {
  dataPageName?: string;
  /** Data page name to fetch detail/modal configuration for each hotspot on hover (use getPageDataAsync) */
  modalDataPageName?: string;
  selectedColor?: string;
  unselectedColor?: string;
  selectedItemsProperty?: string;
}

// Pega DataPageUtils interface
interface PegaDataPageUtils {
  getPageDataAsync: (
    dataPageName: string,
    context: string,
    parameters: Record<string, unknown>,
    paging: { pageNumber: number; pageSize: number },
    query?: {
      select?: Array<{ field: string }>;
      useExtendedTimeout?: boolean;
    }
  ) => Promise<PegaDataPageResponse<unknown>>;
  getDataAsync: (
    dataPageName: string,
    context: string,
    parameters: Record<string, unknown>,
    paging: { pageNumber: number; pageSize: number },
    query?: {
      select?: Array<{ field: string }>;
      useExtendedTimeout?: boolean;
    }
  ) => Promise<PegaDataPageResponse<unknown>>;
}

// Helper function to get Pega DataPageUtils
function getPegaDataPageUtils(): PegaDataPageUtils {
  const dataPageUtils = (window as any).PCore?.getDataPageUtils?.();
  if (!dataPageUtils) {
    throw new Error('Pega DataPageUtils not available');
  }
  return dataPageUtils as PegaDataPageUtils;
}

// Extract data from response
// Actual Pega response structure: { ImageSize, ImageSource, Name, Items: [...], LinkedProductID, ... }
// The response itself IS the configuration data (not wrapped in a 'data' property)
function extractDataFromResponse<T>(response: PegaDataPageResponse<T>): T | null {
  if (!response) {
    console.warn('extractDataFromResponse: No response provided');
    return null;
  }

  // Check pyResponseData field (Pega sometimes uses this)
  if ((response as any).pyResponseData) {
    const pyResponseData = (response as any).pyResponseData;
    if (typeof pyResponseData === 'object') {
      // Try to parse if it's a JSON string
      if (typeof pyResponseData === 'string') {
        try {
          const parsed = JSON.parse(pyResponseData);
          if (parsed && typeof parsed === 'object') {
            return parsed as T;
          }
        } catch (e) {
          console.warn('Failed to parse pyResponseData as JSON:', e);
        }
      } else {
        return pyResponseData as T;
      }
    }
  }

  // PRIMARY: If response itself is the data object (actual Pega structure)
  // Response structure: { ImageSize, ImageSource, Name, Items: [...], LinkedProductID, ... }
  // Check if it has the expected properties and is not wrapped in a 'data' property
  const hasDirectData =
    typeof response === 'object' && ('ImageSize' in response || 'Items' in response || 'ImageSource' in response) && !('data' in response);
  if (hasDirectData) {
    return response as T;
  }

  // FALLBACK: Handle wrapped response structure { data: { ImageSize, ImageSource, Name, Items: [...] } }
  if (response.data) {
    // If data is an array, return first element
    if (Array.isArray(response.data)) {
      if (response.data.length > 0) {
        return response.data[0] as T;
      }
      console.warn('extractDataFromResponse: data array is empty');
      return null;
    }

    // If data is an object with nested 'data' property
    if (typeof response.data === 'object' && 'data' in response.data) {
      const nestedData = (response.data as { data?: T[] | T }).data;
      if (Array.isArray(nestedData) && nestedData.length > 0) {
        return nestedData[0] as T;
      }
      if (nestedData && typeof nestedData === 'object') {
        return nestedData as T;
      }
    }

    // If data is an object (expected structure: { ImageSize, ImageSource, Name, Items: [...] })
    if (typeof response.data === 'object') {
      return response.data as T;
    }

    console.warn('extractDataFromResponse: data is not an object or array', typeof response.data);
  } else {
    console.warn('extractDataFromResponse: No data property in response', Object.keys(response));
  }

  return null;
}

// Extract items array from response
// Handles various response structures to find Items array
function extractItemsFromResponse(response: PegaDataPageResponse<ConfigurationItem>): ConfigurationItem[] {
  if (!response) return [];

  if (response.data) {
    // If data is an array of items directly
    if (Array.isArray(response.data)) {
      return response.data;
    }
    // If data is an object with nested 'data' property containing items
    if (typeof response.data === 'object' && 'data' in response.data) {
      const nestedData = (response.data as { data?: ConfigurationItem[] }).data;
      if (Array.isArray(nestedData)) {
        return nestedData;
      }
    }
    // If data is an object with 'Items' property (expected structure)
    // Structure: { data: { Items: [{ ItemID, ItemName, X, Y, Width, Height, pyGUID, ... }] } }
    if (typeof response.data === 'object' && 'Items' in response.data) {
      const items = (response.data as { Items?: ConfigurationItem[] }).Items;
      if (Array.isArray(items) && items.length > 0) {
        return items;
      }
    }
  }

  return [];
}

function NovitatesNtdxComponentsHotspotViewer(props: NovitatesNtdxComponentsHotspotViewerProps) {
  const {
    value,
    label,
    testId,
    dataPageName = 'D_ConfigurationSource',
    modalDataPageName,
    selectedColor = '#28a745',
    unselectedColor = '#007bff',
    selectedItemsProperty,
    getPConnect
  } = props;

  const imageUrl = value || '';

  // Log component initialization with props
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[HotspotViewer] Component initialized:', {
        hasValue: !!value,
        dataPageName,
        selectedItemsProperty: !!(selectedItemsProperty && selectedItemsProperty.trim() !== '')
      });
    }
    if (selectedItemsProperty && selectedItemsProperty.trim() === '') {
      console.warn(
        '[HotspotViewer] Selected value property is not configured. Configure it to store the selected hotspot pyGUID (e.g. .SelectedHotspotGUID).'
      );
    }
  }, []);

  // State management
  const [hotspots, setHotspots] = useState<HotspotItem[]>([]);
  const [selectedHotspots, setSelectedHotspots] = useState<Set<string>>(new Set());
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ left: number; top: number; hotspotId: string; pointerSide?: 'left' | 'right' } | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<ImageDimensions | null>(null);
  const [displayedImageSize, setDisplayedImageSize] = useState<{
    width: number;
    height: number;
    scaleX?: number;
    scaleY?: number;
    baseWidth?: number;
    baseHeight?: number;
    offsetX?: number;
    offsetY?: number;
  } | null>(null);
  const [configImageSize, setConfigImageSize] = useState<ImageDimensions | null>(null);
  const [configurationName, setConfigurationName] = useState<string | null>(null);
  const [modalDetailByHotspotId, setModalDetailByHotspotId] = useState<Record<string, HotspotDetailModalData | null>>({});
  /** When value is a config key (e.g. "World Map"), data page returns ImageSource; we use that for the img src */
  const [resolvedImageUrl, setResolvedImageUrl] = useState<string | null>(null);

  // Refs
  const imageRef = useRef<HTMLImageElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const popoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate displayed image dimensions
  // This accounts for image scaling, centering, and positioning within the container
  // Works with any CSS layout (flexbox, grid, centered, etc.)
  const calculateDisplayedDimensions = useCallback((): {
    width: number;
    height: number;
    scaleX: number;
    scaleY: number;
    baseWidth: number;
    baseHeight: number;
    offsetX: number;
    offsetY: number;
  } | null => {
    if (!imageRef.current || !imageDimensions) return null;

    const img = imageRef.current;
    const container = imageContainerRef.current;
    if (!container) return null;

    // Get bounding rectangles for both image and container
    const imgRect = img.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // Get actual rendered size from the image element
    const renderedWidth = imgRect.width;
    const renderedHeight = imgRect.height;

    // Get container's computed style
    const containerStyle = window.getComputedStyle(container);
    const borderLeft = parseFloat(containerStyle.borderLeftWidth) || 0;
    const borderTop = parseFloat(containerStyle.borderTopWidth) || 0;
    const paddingLeft = parseFloat(containerStyle.paddingLeft) || 0;
    const paddingTop = parseFloat(containerStyle.paddingTop) || 0;

    // Calculate image position relative to container
    // The container uses flexbox with align-items: center and justify-content: center
    // So the image is centered within the container
    //
    // For absolutely positioned elements (hotspots), the positioning context is:
    // - The padding box of the position:relative container
    // - Padding box = content area + padding (borders are outside)
    //
    // Method 1: Use getBoundingClientRect() to get actual visual positions
    const imageViewportX = imgRect.left;
    const imageViewportY = imgRect.top;
    const containerViewportX = containerRect.left;
    const containerViewportY = containerRect.top;

    // Calculate offset from viewport positions
    // Subtract border because borders are outside the positioning context
    let calculatedOffsetX = imageViewportX - containerViewportX - borderLeft;
    let calculatedOffsetY = imageViewportY - containerViewportY - borderTop;

    // Subtract padding because absolutely positioned elements are relative to padding box
    calculatedOffsetX -= paddingLeft;
    calculatedOffsetY -= paddingTop;

    // Method 2: Calculate from dimensions (for flexbox centering)
    // When flexbox centers, offset = (container size - image size) / 2
    const containerContentWidth = container.offsetWidth - borderLeft * 2 - paddingLeft * 2;
    const containerContentHeight = container.offsetHeight - borderTop * 2 - paddingTop * 2;
    const centeredOffsetX = (containerContentWidth - renderedWidth) / 2 + paddingLeft;
    const centeredOffsetY = (containerContentHeight - renderedHeight) / 2 + paddingTop;

    // Use the dimension-based calculation if getBoundingClientRect gives near-zero values
    // (which happens when flexbox centers and both elements align)
    let finalOffsetX = calculatedOffsetX;
    let finalOffsetY = calculatedOffsetY;

    // If calculated offset is essentially zero but image is smaller than container,
    // use the centered calculation instead
    if (
      Math.abs(calculatedOffsetX) < 1 &&
      Math.abs(calculatedOffsetY) < 1 &&
      (renderedWidth < containerContentWidth || renderedHeight < containerContentHeight)
    ) {
      finalOffsetX = centeredOffsetX;
      finalOffsetY = centeredOffsetY;
    }

    // Fallback: use offsetLeft/offsetTop if they're significantly different
    const imgOffsetLeft = img.offsetLeft;
    const imgOffsetTop = img.offsetTop;
    if (Math.abs(imgOffsetLeft - finalOffsetX) > 5 || Math.abs(imgOffsetTop - finalOffsetY) > 5) {
      finalOffsetX = imgOffsetLeft;
      finalOffsetY = imgOffsetTop;
    }

    // Use config image size as the base for coordinate conversion (works for any size, e.g. 600x600 or 7001x4001)
    // Hotspots are stored in config coordinates; we scale to the actual rendered size
    const baseWidth = configImageSize?.width || imageDimensions.width;
    const baseHeight = configImageSize?.height || imageDimensions.height;

    // Ensure we have valid dimensions
    if (baseWidth <= 0 || baseHeight <= 0 || renderedWidth <= 0 || renderedHeight <= 0) {
      console.warn('Invalid dimensions:', { baseWidth, baseHeight, renderedWidth, renderedHeight });
      return null;
    }

    // Calculate scale factors based on actual rendered size vs config size
    // This handles cases where image is scaled down due to maxWidth: 100% or container constraints
    const scaleX = renderedWidth / baseWidth;
    const scaleY = renderedHeight / baseHeight;

    // Log for debugging (can be removed in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('Image dimensions calculated:', {
        baseWidth,
        baseHeight,
        renderedWidth,
        renderedHeight,
        scaleX,
        scaleY,
        calculatedOffsetX,
        calculatedOffsetY,
        centeredOffsetX,
        centeredOffsetY,
        finalOffsetX,
        finalOffsetY,
        imgOffsetLeft,
        imgOffsetTop,
        borderLeft,
        borderTop,
        paddingLeft,
        paddingTop,
        containerContentWidth,
        containerContentHeight,
        containerWidth: container.offsetWidth,
        containerHeight: container.offsetHeight,
        usingCenteredCalculation:
          Math.abs(calculatedOffsetX) < 1 &&
          Math.abs(calculatedOffsetY) < 1 &&
          (renderedWidth < containerContentWidth || renderedHeight < containerContentHeight)
      });
    }

    return {
      width: renderedWidth,
      height: renderedHeight,
      scaleX,
      scaleY,
      baseWidth,
      baseHeight,
      offsetX: finalOffsetX,
      offsetY: finalOffsetY
    };
  }, [imageDimensions, configImageSize]);

  // Update displayed dimensions when image loads, config size changes, or container resizes
  // This ensures hotspots are correctly positioned when image is scaled or centered
  useEffect(() => {
    // Wait for both imageDimensions and configImageSize to be available
    // configImageSize is needed as the base for coordinate conversion
    if (imageDimensions && imageRef.current && imageContainerRef.current) {
      const updateDimensions = () => {
        // Force a layout recalculation by reading layout properties
        // This ensures browser has calculated final positions
        if (imageRef.current && imageContainerRef.current) {
          void imageRef.current.offsetHeight;
          void imageContainerRef.current.offsetHeight;

          const dims = calculateDisplayedDimensions();
          if (dims) {
            console.log('Updating displayed image size:', dims);
            setDisplayedImageSize(dims);
          } else {
            console.warn('Failed to calculate displayed dimensions');
          }
        }
      };

      // Use requestAnimationFrame to ensure layout is complete
      requestAnimationFrame(() => {
        setTimeout(updateDimensions, 100);
      });

      // Use ResizeObserver for better tracking of image and container size changes
      const resizeObserver = new ResizeObserver(() => {
        // Use requestAnimationFrame to ensure layout is complete before calculating
        requestAnimationFrame(() => {
          updateDimensions();
        });
      });

      if (imageRef.current) {
        resizeObserver.observe(imageRef.current);
      }
      if (imageContainerRef.current) {
        resizeObserver.observe(imageContainerRef.current);
      }

      window.addEventListener('resize', () => {
        requestAnimationFrame(() => {
          updateDimensions();
        });
      });

      return () => {
        window.removeEventListener('resize', updateDimensions);
        resizeObserver.disconnect();
      };
    }
  }, [imageDimensions, configImageSize, calculateDisplayedDimensions]);

  // Convert natural coordinates to display coordinates
  // Hotspots are stored relative to configImageSize (e.g., 600x600)
  // We need to scale them to the rendered image size and add offset for image position
  const convertToDisplayCoordinates = useCallback(
    (hotspot: HotspotItem): { x: number; y: number; width: number; height: number } => {
      if (!imageDimensions || !displayedImageSize) {
        console.warn('Cannot convert coordinates - missing dimensions', { imageDimensions, displayedImageSize });
        return { x: hotspot.x, y: hotspot.y, width: hotspot.width, height: hotspot.height };
      }

      // Get scale factors and offsets
      const scaleX = displayedImageSize.scaleX ?? displayedImageSize.width / imageDimensions.width;
      const scaleY = displayedImageSize.scaleY ?? displayedImageSize.height / imageDimensions.height;
      const offsetX = displayedImageSize.offsetX ?? 0;
      const offsetY = displayedImageSize.offsetY ?? 0;

      // Convert hotspot coordinates:
      // 1. Scale from base size (configImageSize) to rendered size
      // 2. Add offset to account for image position within container
      const convertedX = hotspot.x * scaleX + offsetX;
      const convertedY = hotspot.y * scaleY + offsetY;
      const convertedWidth = hotspot.width * scaleX;
      const convertedHeight = hotspot.height * scaleY;

      // Log for debugging first hotspot
      if (process.env.NODE_ENV === 'development' && hotspot.id === hotspots[0]?.id) {
        console.log('Converting hotspot coordinates:', {
          hotspot: { x: hotspot.x, y: hotspot.y, width: hotspot.width, height: hotspot.height },
          scaleX,
          scaleY,
          offsetX,
          offsetY,
          converted: { x: convertedX, y: convertedY, width: convertedWidth, height: convertedHeight }
        });
      }

      return {
        x: convertedX,
        y: convertedY,
        width: convertedWidth,
        height: convertedHeight
      };
    },
    [imageDimensions, displayedImageSize, hotspots]
  );

  // Extract image size from configuration
  const extractImageSize = useCallback((imageSize: ConfigurationSource['ImageSize']) => {
    if (!imageSize) return;

    if (typeof imageSize === 'string') {
      // Parse string format like "600x600"
      const sizeMatch = imageSize.match(/(\d+)x(\d+)/);
      if (sizeMatch) {
        const width = parseInt(sizeMatch[1], 10);
        const height = parseInt(sizeMatch[2], 10);
        if (width > 0 && height > 0) {
          setConfigImageSize({ width, height });
        }
      }
    } else {
      // Handle object format {Width, Height}
      const size = imageSize as { Width?: number; Height?: number };
      if (size.Width && size.Height) {
        setConfigImageSize({ width: size.Width, height: size.Height });
      }
    }
  }, []);

  // Map items to hotspots
  const mapItemsToHotspots = useCallback((items: ConfigurationItem[]): HotspotItem[] => {
    return items.map((item, index) => {
      // Convert coordinates to numbers (handle string format like "375.000000000")
      const parseCoordinate = (coordValue: number | string | undefined, defaultValue: number): number => {
        if (coordValue === undefined || coordValue === null) return defaultValue;
        if (typeof coordValue === 'number') return coordValue;
        const parsed = parseFloat(String(coordValue));
        return isNaN(parsed) ? defaultValue : parsed;
      };

      return {
        id: item.pyGUID || `item_${index}`,
        itemId: typeof item.ItemID === 'string' ? parseInt(item.ItemID, 10) || index + 1 : item.ItemID || index + 1,
        itemName: item.ItemName || `Item ${index + 1}`,
        x: parseCoordinate(item.X, 0),
        y: parseCoordinate(item.Y, 0),
        width: parseCoordinate(item.Width, 0),
        height: parseCoordinate(item.Height, 0),
        pyGUID: item.pyGUID,
        isSelected: false
      };
    });
  }, []);

  // Helper function to validate and handle API response errors
  const handleResponseErrors = useCallback(
    (response: PegaDataPageResponse<ConfigurationSource & { Items?: ConfigurationItem[] }>, url: string): boolean => {
      // Log the full response for debugging
      console.log('API Response received:', {
        response,
        hasData: !!response?.data,
        hasDirectData: !!(response && ('ImageSize' in response || 'Items' in response)),
        dataType: typeof response?.data,
        isArray: Array.isArray(response?.data),
        dataKeys: response?.data && typeof response?.data === 'object' ? Object.keys(response.data) : [],
        directKeys: response && typeof response === 'object' ? Object.keys(response).filter(k => k !== 'data') : [],
        pyStatusMessage: response?.pyStatusMessage,
        pyStatusValue: response?.pyStatusValue,
        parameters: { Key: url },
        url
      });

      // Check for error status in response
      if (response?.pyStatusValue === 'error' || (response?.pyStatusMessage && response.pyStatusMessage !== 'OK')) {
        const errorMsg = response.pyStatusMessage || 'Error fetching configuration';
        console.error('API Error:', errorMsg, response);
        setError(errorMsg);
        setHotspots([]);
        setConfigurationName(null);
        setResolvedImageUrl(null);
        setIsLoading(false);
        return true; // Error handled
      }

      // Check if response is null or empty
      // For direct response structure, check if response itself has required fields
      // For wrapped structure, check if response.data exists
      const hasDirectData = response && typeof response === 'object' && ('ImageSize' in response || 'Items' in response || 'ImageSource' in response);
      const hasWrappedData = response?.data !== null && response?.data !== undefined;

      if (!response || (!hasDirectData && !hasWrappedData)) {
        console.error('Empty or null response:', response);
        setError('No configuration found for this image URL. The API returned an empty response.');
        setHotspots([]);
        setConfigurationName(null);
        setResolvedImageUrl(null);
        setIsLoading(false);
        return true; // Error handled
      }

      return false; // No error
    },
    []
  );

  // Helper function to extract items from response
  // Handles both direct response structure and wrapped structure
  const extractItemsFromSource = useCallback(
    (sourceData: ConfigurationSource, response: PegaDataPageResponse<ConfigurationSource & { Items?: ConfigurationItem[] }>): ConfigurationItem[] => {
      // Primary: Get items from sourceData.Items (works for both direct and wrapped structures)
      if (sourceData.Items && Array.isArray(sourceData.Items) && sourceData.Items.length > 0) {
        return sourceData.Items;
      }

      // Fallback 1: Try extracting from response directly if it's a direct object structure
      // Actual Pega response: { ImageSize, ImageSource, Name, Items: [...], ... }
      if (response && typeof response === 'object' && 'Items' in response && !('data' in response)) {
        const directItems = (response as any).Items;
        if (Array.isArray(directItems) && directItems.length > 0) {
          return directItems;
        }
      }

      // Fallback 2: Try extracting from response.data.Items if sourceData.Items is not available
      if (response.data && typeof response.data === 'object' && 'Items' in response.data) {
        const responseItems = (response.data as { Items?: ConfigurationItem[] }).Items;
        if (Array.isArray(responseItems) && responseItems.length > 0) {
          return responseItems;
        }
      }

      // Last fallback: Try extracting items array directly from response using extractItemsFromResponse
      return extractItemsFromResponse(response as PegaDataPageResponse<ConfigurationItem>);
    },
    []
  );

  // Read scalar property value (tries with/without leading dot)
  const getScalarValue = useCallback((pConnect: any, propertyName: string): string | null => {
    if (!propertyName || typeof pConnect?.getValue !== 'function') return null;
    const withDot = propertyName.startsWith('.') ? propertyName : `.${propertyName}`;
    const withoutDot = propertyName.startsWith('.') ? propertyName.slice(1) : propertyName;
    let v = pConnect.getValue(withoutDot);
    if (v === undefined || v === null) v = pConnect.getValue(withDot);
    if (v === undefined || v === null) v = pConnect.getValue(propertyName);
    let s: string | null = null;
    if (v != null) {
      s = typeof v === 'string' ? v.trim() : String(v);
    }
    return s || null;
  }, []);

  // On load/refresh: if selectedItemsProperty has a pyGUID that matches a hotspot, preselect it (selectedColor); else all unselected (unselectedColor)
  const loadInitialSelectedFromScalar = useCallback(
    (mappedHotspots: HotspotItem[]) => {
      if (!selectedItemsProperty?.trim() || !getPConnect) {
        setSelectedHotspots(new Set());
        return;
      }
      try {
        const pConnect = getPConnect();
        const pyGUID = getScalarValue(pConnect, selectedItemsProperty);
        if (!pyGUID) {
          setSelectedHotspots(new Set());
          return;
        }
        const pyGUIDNorm = pyGUID.trim();
        const matched = mappedHotspots.find(
          h => (h.pyGUID != null && String(h.pyGUID).trim() === pyGUIDNorm) || (h.id != null && String(h.id).trim() === pyGUIDNorm)
        );
        setSelectedHotspots(matched ? new Set([matched.id]) : new Set());
      } catch {
        setSelectedHotspots(new Set());
      }
    },
    [selectedItemsProperty, getPConnect, getScalarValue]
  );

  const fetchConfiguration = useCallback(
    async (url: string) => {
      if (!url || !dataPageName) {
        setHotspots([]);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const dataPageUtils = getPegaDataPageUtils();
        const context = '';
        const parameters = { Key: url };
        const paging = { pageNumber: 1, pageSize: 1 };

        // Single API call to fetch configuration source with Items included
        const response = (await dataPageUtils.getPageDataAsync(dataPageName, context, parameters, paging, {
          select: [
            { field: 'ImageType' },
            { field: 'ImageSource' },
            { field: 'ImageSize' },
            { field: 'pyGUID' },
            { field: 'Name' },
            { field: 'Items' }
          ],
          useExtendedTimeout: false
        })) as PegaDataPageResponse<ConfigurationSource & { Items?: ConfigurationItem[] }>;

        // Validate response and handle errors
        if (handleResponseErrors(response, url)) {
          return;
        }

        // Extract source data from response
        const sourceData = extractDataFromResponse(response);

        if (!sourceData) {
          // Enhanced error message with response details
          const hasDirectData = response && typeof response === 'object' && ('ImageSize' in response || 'Items' in response);
          const errorDetails = {
            hasResponse: !!response,
            hasData: !!response?.data,
            hasDirectData,
            dataType: typeof response?.data,
            responseKeys: response && typeof response === 'object' ? Object.keys(response) : [],
            hasImageSize: !!(response && typeof response === 'object' && 'ImageSize' in response),
            hasItems: !!(response && typeof response === 'object' && 'Items' in response),
            pyStatusMessage: response?.pyStatusMessage,
            pyStatusValue: response?.pyStatusValue
          };
          console.error('Failed to extract source data from response:', errorDetails, response);
          setError(`No configuration found for this image URL. Response structure: ${JSON.stringify(errorDetails)}`);
          setHotspots([]);
          setConfigurationName(null);
          setResolvedImageUrl(null);
          setIsLoading(false);
          return;
        }

        // Extract configuration name
        setConfigurationName(sourceData.Name ? String(sourceData.Name) : null);

        // Use ImageSource from config when present (value may be a key like "World Map" rather than a URL)
        const imageSource = sourceData.ImageSource != null ? String(sourceData.ImageSource) : null;
        setResolvedImageUrl(imageSource);

        // Extract image size from configuration
        extractImageSize(sourceData.ImageSize);

        // Extract items from the response
        const items = extractItemsFromSource(sourceData, response);

        // Log for debugging (can be removed in production)
        if (process.env.NODE_ENV === 'development') {
          console.log('Extracted configuration data:', {
            sourceData: {
              Name: sourceData.Name,
              ImageSize: sourceData.ImageSize,
              ImageSource: sourceData.ImageSource,
              hasItems: !!sourceData.Items,
              itemsCount: sourceData.Items?.length || 0
            },
            extractedItemsCount: items.length
          });
        }

        // Map items to hotspots
        const mappedHotspots = mapItemsToHotspots(items);
        console.log('[HotspotViewer] Mapped hotspots before setting state:', {
          mappedHotspotsCount: mappedHotspots.length,
          mappedHotspots,
          mappedHotspotsDetails: mappedHotspots.map(h => ({
            id: h.id,
            itemId: h.itemId,
            itemName: h.itemName,
            pyGUID: h.pyGUID
          }))
        });

        setHotspots(mappedHotspots);

        loadInitialSelectedFromScalar(mappedHotspots);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch configuration';
        console.error('Error fetching configuration:', {
          error: err,
          errorMessage,
          url,
          dataPageName,
          parameters: { Key: url },
          stack: err instanceof Error ? err.stack : undefined
        });
        setError(`Failed to fetch configuration: ${errorMessage}`);
        setHotspots([]);
        setConfigurationName(null);
        setResolvedImageUrl(null);
      } finally {
        setIsLoading(false);
      }
    },
    [dataPageName, extractImageSize, mapItemsToHotspots, handleResponseErrors, extractItemsFromSource, loadInitialSelectedFromScalar]
  );

  // Fetch configuration when URL/key changes
  useEffect(() => {
    if (imageUrl) {
      fetchConfiguration(imageUrl);
    } else {
      setHotspots([]);
      setError(null);
      setConfigurationName(null);
      setResolvedImageUrl(null);
    }
  }, [imageUrl, fetchConfiguration]);

  // Handle image load to get natural dimensions and trigger coordinate recalculation
  const handleImageLoad = useCallback(() => {
    if (imageRef.current) {
      const img = imageRef.current;
      // Use config image size if available (from Pega response), otherwise use natural size
      // This sets the base dimensions for coordinate conversion
      if (configImageSize && configImageSize.width > 0 && configImageSize.height > 0) {
        setImageDimensions(configImageSize);
      } else {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      }

      // Force a layout recalculation by reading layout properties
      // This ensures the browser has calculated the final positions
      void img.offsetHeight;
      void img.offsetWidth;
      if (imageContainerRef.current) {
        void imageContainerRef.current.offsetHeight;
        void imageContainerRef.current.offsetWidth;
      }

      // Trigger dimension recalculation multiple times to catch layout changes
      // Flexbox centering might happen in multiple layout passes
      const recalculate = () => {
        const dims = calculateDisplayedDimensions();
        if (dims) {
          console.log('Image load - calculated dimensions:', dims);
          setDisplayedImageSize(dims);
        } else {
          console.warn('Image load - failed to calculate dimensions');
        }
      };

      // Use requestAnimationFrame to ensure layout is complete
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(recalculate, 50);
        });
      });

      // Additional recalculations to catch late layout changes
      setTimeout(recalculate, 200);
      setTimeout(recalculate, 500);
      setTimeout(recalculate, 1000);
    }
  }, [configImageSize, calculateDisplayedDimensions]);

  // Extract modal detail from Pega data page response (handles data / data[0] / direct object)
  const extractModalDetailFromResponse = useCallback((response: any): HotspotDetailModalData | null => {
    if (!response || typeof response !== 'object') return null;
    let raw: Record<string, unknown> | null = response.data;
    if (Array.isArray(raw) && raw.length > 0) raw = raw[0] as Record<string, unknown>;
    if (!raw || typeof raw !== 'object') {
      // Pega may return the record at top level (no .data wrapper), e.g. { Country, Description, ImageURL, Subheading, Population, pyGUID }
      const direct = response as Record<string, unknown>;
      if ('Country' in direct || 'Description' in direct || 'ImageURL' in direct || 'pyGUID' in direct) {
        raw = direct;
      } else {
        return null;
      }
    }
    return {
      name: (raw.name as string) ?? (raw.Country as string),
      subtitle: (raw.subtitle as string) ?? (raw.Subheading as string),
      capital: (raw.capital as string) ?? (raw.Subheading as string),
      imageURL: (raw.imageURL as string) ?? (raw.ImageURL as string),
      description: (raw.description as string) ?? (raw.Description as string),
      infoItems: (raw.infoItems as HotspotDetailModalData['infoItems']) ?? (raw.InfoItems as HotspotDetailModalData['infoItems']),
      actionLabel: (raw.actionLabel as string) ?? (raw.ActionLabel as string),
      code: (raw.code as string) ?? (raw.ISOCode as string),
      population: (raw.population as number) ?? (raw.Population as number),
      pyGUID: raw.pyGUID as string
    } as HotspotDetailModalData;
  }, []);

  // Fetch modal detail for a hotspot via getPageDataAsync (single data page call per entry).
  // Uses hotspot name as the parameter so Pega data page can look up the entry by name.
  const fetchModalDetail = useCallback(
    async (hotspotId: string) => {
      if (!modalDataPageName) return;
      const hotspot = hotspots.find(h => h.id === hotspotId);
      if (!hotspot) return;
      try {
        const dataPageUtils = getPegaDataPageUtils();
        const context = '';
        const parameters: Record<string, unknown> = { Name: hotspot.itemName };
        const paging = { pageNumber: 1, pageSize: 1 };
        const response = await dataPageUtils.getPageDataAsync(modalDataPageName, context, parameters, paging);
        const detail = extractModalDetailFromResponse(response);
        setModalDetailByHotspotId(prev => ({ ...prev, [hotspotId]: detail }));
      } catch (err) {
        console.warn('[HotspotViewer] Failed to fetch modal detail:', err);
        setModalDetailByHotspotId(prev => ({ ...prev, [hotspotId]: null }));
      }
    },
    [modalDataPageName, hotspots, extractModalDetailFromResponse]
  );

  // Handle hotspot hover
  const handleHotspotMouseEnter = useCallback(
    (hotspotId: string) => {
      if (popoverTimeoutRef.current) {
        clearTimeout(popoverTimeoutRef.current);
      }

      const hotspot = hotspots.find(h => h.id === hotspotId);
      if (!hotspot || !imageContainerRef.current) return;

      const coords = convertToDisplayCoordinates(hotspot);
      const containerRect = imageContainerRef.current.getBoundingClientRect();

      setHoveredHotspotId(hotspotId);

      const popoverWidth = 320;
      const margin = 2;
      let left: number;
      let top = coords.y;
      let pointerSide: 'left' | 'right';

      const rightPosition = coords.x + coords.width + margin;
      if (rightPosition + popoverWidth <= containerRect.width) {
        left = rightPosition;
        pointerSide = 'left';
      } else {
        left = coords.x - popoverWidth - margin;
        pointerSide = 'right';
      }

      left = Math.max(margin, Math.min(left, containerRect.width - popoverWidth - margin));
      top = Math.max(margin, Math.min(top, containerRect.height - 280));

      setPopoverPosition({ left, top, hotspotId, pointerSide });

      if (modalDataPageName) {
        fetchModalDetail(hotspotId);
      }
    },
    [hotspots, convertToDisplayCoordinates, modalDataPageName, fetchModalDetail]
  );

  // Handle hotspot mouse leave
  const handleHotspotMouseLeave = useCallback(() => {
    popoverTimeoutRef.current = setTimeout(() => {
      setHoveredHotspotId(null);
      setPopoverPosition(null);
    }, 200);
  }, []);

  // Handle popover mouse enter
  const handlePopoverMouseEnter = useCallback(() => {
    if (popoverTimeoutRef.current) {
      clearTimeout(popoverTimeoutRef.current);
    }
  }, []);

  // Handle popover mouse leave
  const handlePopoverMouseLeave = useCallback(() => {
    setHoveredHotspotId(null);
    setPopoverPosition(null);
  }, []);

  // Single-selection: set scalar to selected hotspot's pyGUID; only one hotspot can be selected (green) at a time
  const toggleHotspotSelection = useCallback(
    (hotspotId: string, pyGUIDFromModal?: string) => {
      const hotspot = hotspots.find(h => h.id === hotspotId);
      if (!hotspot) return;

      const propNameRaw = selectedItemsProperty?.trim();
      if (!propNameRaw || !getPConnect) return;

      // Use functional update so we always read latest state (avoids stale closure)
      setSelectedHotspots(prev => {
        const isCurrentlySelected = prev.has(hotspotId);
        return isCurrentlySelected ? new Set<string>() : new Set([hotspotId]);
      });
      const isCurrentlySelected = selectedHotspots.has(hotspotId);
      const newValue = isCurrentlySelected ? '' : (pyGUIDFromModal ?? hotspot.pyGUID ?? hotspot.id);
      setPopoverPosition(null);
      setHoveredHotspotId(null);

      try {
        const pConnect = getPConnect();
        const actionsApi = pConnect?.getActionsApi?.();
        if (!actionsApi) return;

        // Property reference: normalize @P prefix and ensure leading dot for current-page path if needed
        let propName = propNameRaw.replace(/^@P\.?\s*/i, '').trim() || propNameRaw;
        if (!propName.startsWith('.') && !propName.includes('.')) {
          propName = `.${propName}`;
        }

        // Set the value in the case model, then trigger change so validation/save run (same pattern as SmartDateTime)
        if (typeof actionsApi.updateFieldValue === 'function') {
          actionsApi.updateFieldValue(propName, newValue);
        }
        if (typeof actionsApi.triggerFieldChange === 'function') {
          actionsApi.triggerFieldChange(propName, newValue);
        }
      } catch (err) {
        console.warn('[HotspotViewer] updateFieldValue/triggerFieldChange failed:', err);
      }
    },
    [hotspots, selectedHotspots, selectedItemsProperty, getPConnect]
  );

  // Memoize hotspot coordinates
  const hotspotCoordinates = useMemo(() => {
    const coordsMap = new Map<string, { x: number; y: number; width: number; height: number }>();
    hotspots.forEach(hotspot => {
      coordsMap.set(hotspot.id, convertToDisplayCoordinates(hotspot));
    });
    return coordsMap;
  }, [hotspots, convertToDisplayCoordinates]);

  // Always render the full viewer with image and table
  // No URL text field or input mode - always display the image and table
  return (
    <StyledWrapper data-testid={testId}>
      {error && <StyledErrorText role='alert'>{error}</StyledErrorText>}

      {isLoading && (
        <StyledLoadingContainer>
          <StyledSpinner />
          <Text>Loading configuration...</Text>
        </StyledLoadingContainer>
      )}

      {!isLoading && imageUrl && (
        <>
          {hotspots.length > 0 && (
            <StyledHeadingContainer>
              {configurationName && <StyledConfigurationHeading variant='h2'>{configurationName}</StyledConfigurationHeading>}
              <StyledInstructionText>Hover over highlighted areas to see item details. Click to select items.</StyledInstructionText>
            </StyledHeadingContainer>
          )}
          <StyledMainLayout>
            <StyledImageColumn>
              <StyledImageContainer ref={imageContainerRef}>
                <StyledImage
                  ref={imageRef}
                  src={resolvedImageUrl ?? imageUrl}
                  alt={label || 'Image with hotspots'}
                  decoding='async'
                  onLoad={handleImageLoad}
                  style={{
                    width: 'auto',
                    height: 'auto',
                    maxWidth: '100%',
                    maxHeight: '85vh',
                    display: 'block',
                    objectFit: 'contain',
                    objectPosition: 'center'
                  }}
                />

                {hotspots.map(hotspot => {
                  const coords = hotspotCoordinates.get(hotspot.id);
                  if (!coords) return null;

                  const isHovered = hoveredHotspotId === hotspot.id;
                  const isSelected = selectedHotspots.has(hotspot.id);

                  return (
                    <StyledHotspotOverlay
                      key={`${hotspot.id}-${isSelected}`}
                      $left={coords.x}
                      $top={coords.y}
                      $width={coords.width}
                      $height={coords.height}
                      $isHovered={isHovered}
                      $isSelected={isSelected}
                      $selectedColor={selectedColor}
                      $unselectedColor={unselectedColor}
                      onMouseEnter={() => handleHotspotMouseEnter(hotspot.id)}
                      onMouseLeave={handleHotspotMouseLeave}
                      // onClick={() => toggleHotspotSelection(hotspot.id)}
                      role='button'
                      aria-label={`Hotspot: ${hotspot.itemName}`}
                      tabIndex={0}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleHotspotSelection(hotspot.id);
                        }
                      }}
                    >
                      <StyledHotspotCircle
                        $selectedColor={selectedColor}
                        $unselectedColor={unselectedColor}
                        $isHovered={isHovered}
                        $isSelected={isSelected}
                      />
                    </StyledHotspotOverlay>
                  );
                })}

                {popoverPosition &&
                  (() => {
                    const hotspot = hotspots.find(h => h.id === popoverPosition.hotspotId);
                    if (!hotspot) return null;
                    const isSelected = selectedHotspots.has(hotspot.id);
                    const modalData = modalDataPageName ? modalDetailByHotspotId[popoverPosition.hotspotId] : undefined;

                    return (
                      <HotspotDetailModal
                        left={popoverPosition.left}
                        top={popoverPosition.top}
                        pointerSide={popoverPosition.pointerSide}
                        data={modalData ?? null}
                        hotspot={hotspot}
                        isSelected={isSelected}
                        onToggleSelect={toggleHotspotSelection}
                        onMouseEnter={handlePopoverMouseEnter}
                        onMouseLeave={handlePopoverMouseLeave}
                        onClick={e => e.stopPropagation()}
                      />
                    );
                  })()}
              </StyledImageContainer>

              {hotspots.length === 0 && !error && (
                <StyledEmptyState>
                  <StyledEmptyStateText>No hotspots configured for this image</StyledEmptyStateText>
                </StyledEmptyState>
              )}
            </StyledImageColumn>
          </StyledMainLayout>
        </>
      )}

      {!isLoading && !imageUrl && (
        <StyledEmptyState>
          <StyledEmptyStateText>No image URL provided</StyledEmptyStateText>
        </StyledEmptyState>
      )}
    </StyledWrapper>
  );
}

export default withConfiguration(NovitatesNtdxComponentsHotspotViewer);
