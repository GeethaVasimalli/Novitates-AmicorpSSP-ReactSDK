// Styles for Hotspot Viewer component - Following Pega OOTB patterns
import styled from 'styled-components';
import { Text, Card } from '@pega/cosmos-react-core';

export const StyledWrapper = styled.div`
  margin: 0;
  width: 100%;
`;

export const StyledHeadingContainer = styled.div`
  width: fit-content;
  max-width: 100%;
  margin: 0 auto var(--p-spacing-lg, 1.5rem) auto;
  display: none;
  align-items: center;
  gap: var(--p-spacing-md, 1rem);
  flex-wrap: wrap;
  justify-content: center;
  border:red dashed 1px;
`;

export const StyledConfigurationHeading = styled(Text)`
  margin: 0;
  font-weight: 600;
  color: var(--p-color-text-default, #333333);
`;

export const StyledInstructionText = styled(Text)`
  margin: 0;
  color: var(--p-color-text-subtle, #666666);
  font-size: var(--p-font-size-sm, 0.875rem);
  font-style: italic;
`;

export const StyledMainLayout = styled.div`
  display: flex;
  flex-direction: row;
  gap: var(--p-spacing-lg, 1.5rem);
  align-items: flex-start;
  width: 100%;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--p-spacing-md, 1rem);
  }

  @media (max-width: 1024px) {
    gap: var(--p-spacing-md, 1rem);
  }
`;

export const StyledImageColumn = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const StyledTableColumn = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const StyledImageContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
  background-color: transparent;
  border: 1px solid var(--p-color-border-default, #d0d0d0);
  border-radius: var(--p-border-radius-md, 4px);
  overflow: visible;
  line-height: 0;

  @media (max-width: 1024px) {
    max-width: 100%;
  }
`;

export const StyledImage = styled.img`
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 85vh;
  object-fit: contain;
  object-position: center;

  @media (max-width: 1024px) {
    max-width: 100%;
    max-height: 85vh;
    height: auto;
  }
`;

/* Hit area: full hotspot bounds (any size); transparent so only the circle icon is visible */
export const StyledHotspotOverlay = styled.div<{
  $left: number;
  $top: number;
  $width: number;
  $height: number;
  $isHovered: boolean;
  $isSelected: boolean;
  $selectedColor: string;
  $unselectedColor: string;
}>`
  position: absolute;
  left: ${props => props.$left}px;
  top: ${props => props.$top}px;
  width: ${props => props.$width}px;
  height: ${props => props.$height}px;
  background-color: transparent;
  pointer-events: auto;
  cursor: pointer;
  z-index: ${props => (props.$isHovered || props.$isSelected ? 3 : 2)};
  display: flex;
  align-items: center;
  justify-content: center;
`;

/* Fixed-size circle icon for all hotspots (consistent size regardless of hotspot area) */
export const HOTSPOT_CIRCLE_SIZE_PX = 12;

export const StyledHotspotCircle = styled.div<{
  $isHovered: boolean;
  $isSelected: boolean;
  $selectedColor: string;
  $unselectedColor: string;
}>`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: ${HOTSPOT_CIRCLE_SIZE_PX}px;
  height: ${HOTSPOT_CIRCLE_SIZE_PX}px;
  border-radius: 50%;
  border: none;
  background-color: ${props => (props.$isSelected ? props.$selectedColor : props.$unselectedColor)};
  pointer-events: none;
  z-index: 1;
  transition: background-color 0.2s ease;
`;

export const StyledHotspotLabel = styled.div<{
  $selectedColor: string;
  $unselectedColor: string;
  $isSelected: boolean;
}>`
  position: absolute;
  top: 0;
  left: 0;
  background-color: ${props => (props.$isSelected ? props.$selectedColor : props.$unselectedColor)};
  color: white;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 6px;
  border-radius: 2px 0 2px 0;
  text-align: center;
  white-space: nowrap;
  overflow: visible;
  z-index: 5;
  pointer-events: none;
  line-height: 1.2;
  min-height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  min-width: 20px;
`;

export const StyledPopover = styled.div<{
  $left: number;
  $top: number;
  $visible: boolean;
  $pointerSide?: 'left' | 'right';
}>`
  position: absolute;
  left: ${props => props.$left}px;
  top: ${props => props.$top}px;
  background-color: var(--p-color-bg-default, #ffffff);
  border: 1px solid var(--p-color-border-default, #d0d0d0);
  border-radius: var(--p-border-radius-md, 4px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  padding: var(--p-spacing-sm, 0.5rem);
  min-width: 200px;
  z-index: 10;
  display: ${props => (props.$visible ? 'block' : 'none')};
  pointer-events: auto;

  /* Speech bubble pointer */
  &::before {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
    border-style: solid;
    ${props => {
      if (props.$pointerSide === 'left') {
        return `
          left: -8px;
          top: 12px;
          border-width: 8px 8px 8px 0;
          border-color: transparent var(--p-color-bg-default, #ffffff) transparent transparent;
        `;
      } else {
        return `
          right: -8px;
          top: 12px;
          border-width: 8px 0 8px 8px;
          border-color: transparent transparent transparent var(--p-color-bg-default, #ffffff);
        `;
      }
    }}
  }

  /* Pointer border */
  &::after {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
    border-style: solid;
    ${props => {
      if (props.$pointerSide === 'left') {
        return `
          left: -9px;
          top: 12px;
          border-width: 8px 8px 8px 0;
          border-color: transparent var(--p-color-border-default, #d0d0d0) transparent transparent;
          z-index: -1;
        `;
      } else {
        return `
          right: -9px;
          top: 12px;
          border-width: 8px 0 8px 8px;
          border-color: transparent transparent transparent var(--p-color-border-default, #d0d0d0);
          z-index: -1;
        `;
      }
    }}
  }
`;

export const StyledPopoverContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--p-spacing-xs, 0.25rem);
`;

export const StyledPopoverLabel = styled.div`
  font-weight: 600;
  color: var(--p-color-text-default, #333333);
  margin-bottom: var(--p-spacing-xs, 0.25rem);
  font-size: var(--p-font-size-base, 1rem);
  line-height: 1.5;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const StyledCheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: var(--p-spacing-xs, 0.25rem);
  cursor: pointer;
`;

export const StyledCheckbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: var(--p-color-primary-600, #007bff);
  pointer-events: auto;
  margin: 0;
`;

export const StyledCheckboxLabel = styled.label`
  cursor: pointer;
  color: var(--p-color-text-default, #333333);
  font-size: var(--p-font-size-sm, 0.875rem);
  user-select: none;
  margin-left: 0.25rem;
`;

export const StyledTableContainer = styled(Card)`
  width: 100%;
  height: fit-content;
`;

export const StyledTableEmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--p-spacing-xl, 2rem);
  min-height: 200px;
  color: var(--p-color-text-subtle, #666666);
  text-align: center;
`;

export const StyledTableEmptyStateText = styled(Text)`
  color: var(--p-color-text-subtle, #666666);
  font-size: var(--p-font-size-md, 1rem);
`;

export const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;

  @media (max-width: 1024px) {
    font-size: var(--p-font-size-xs, 0.75rem);
  }
`;

export const StyledTableHeader = styled.thead`
  background-color: var(--p-color-bg-subtle, #f5f5f5);
`;

export const StyledTableHeaderCell = styled.th`
  padding: var(--p-spacing-sm, 0.5rem) var(--p-spacing-md, 1rem);
  text-align: left;
  font-weight: 600;
  color: var(--p-color-text-default, #333333);
  border-bottom: 2px solid var(--p-color-border-default, #d0d0d0);
  font-size: var(--p-font-size-sm, 0.875rem);

  @media (max-width: 1024px) {
    padding: var(--p-spacing-xs, 0.25rem) var(--p-spacing-sm, 0.5rem);
    font-size: var(--p-font-size-xs, 0.75rem);
  }
`;

export const StyledTableBody = styled.tbody``;

export const StyledTableRow = styled.tr<{ $isSelected?: boolean }>`
  border-bottom: 1px solid var(--p-color-border-subtle, #e0e0e0);
  background-color: ${props => (props.$isSelected ? 'var(--p-color-primary-50, #f0f7ff)' : 'transparent')};
  &:hover {
    background-color: var(--p-color-bg-subtle, #f5f5f5);
  }
`;

export const StyledTableCell = styled.td`
  padding: var(--p-spacing-sm, 0.5rem) var(--p-spacing-md, 1rem);
  color: var(--p-color-text-default, #333333);
  font-size: var(--p-font-size-sm, 0.875rem);
  word-wrap: break-word;
  word-break: break-word;
  overflow-wrap: break-word;

  @media (max-width: 1024px) {
    padding: var(--p-spacing-xs, 0.25rem) var(--p-spacing-sm, 0.5rem);
    font-size: var(--p-font-size-xs, 0.75rem);
  }
`;

export const StyledItemNameCell = styled(StyledTableCell)`
  max-width: 300px;
  white-space: normal;
`;

export const StyledDeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--p-spacing-xs, 0.25rem);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--p-color-text-subtle, #666666);
  transition: color 0.2s ease;
  border-radius: var(--p-border-radius-sm, 2px);

  &:hover {
    color: var(--p-color-error-600, #dc3545);
    background-color: var(--p-color-bg-subtle, #f5f5f5);
  }

  &:focus {
    outline: 2px solid var(--p-color-primary-600, #007bff);
    outline-offset: 2px;
  }

  &:active {
    color: var(--p-color-error-700, #c82333);
  }
`;

export const StyledLoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--p-spacing-xl, 2rem);
  gap: var(--p-spacing-md, 1rem);
`;

export const StyledSpinner = styled.div`
  width: 32px;
  height: 32px;
  border: 3px solid var(--p-color-border-subtle, #e0e0e0);
  border-top-color: var(--p-color-primary-600, #007bff);
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export const StyledErrorText = styled(Text)`
  color: var(--p-color-error-600, #dc3545);
  margin-top: var(--p-spacing-sm, 0.5rem);
`;

export const StyledEmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--p-spacing-xl, 2rem);
  color: var(--p-color-text-subtle, #666666);
  text-align: center;
`;

export const StyledEmptyStateText = styled(Text)`
  color: var(--p-color-text-subtle, #666666);
  font-size: var(--p-font-size-md, 1rem);
`;

export default StyledWrapper;
