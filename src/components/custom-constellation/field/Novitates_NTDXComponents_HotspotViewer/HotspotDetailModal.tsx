import React from 'react';
import styled from 'styled-components';
import { Icon } from '@pega/cosmos-react-core';
import type { HotspotDetailModalData as DetailData } from './types';
import type { HotspotItem } from './types';

const ModalCard = styled.div<{
  $left: number;
  $top: number;
  $pointerSide?: 'left' | 'right';
}>`
  position: absolute;
  left: ${p => p.$left}px;
  top: ${p => p.$top}px;
  width: 320px;
  max-width: 90vw;
  background: var(--p-color-bg-default, #ffffff);
  border-radius: var(--p-border-radius-lg, 8px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  border: 1px solid var(--p-color-border-default, #e0e0e0);
  overflow: hidden;
  z-index: 10;
  pointer-events: auto;

  &::before {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
    border-style: solid;
    ${p =>
      p.$pointerSide === 'left'
        ? `
      left: -8px;
      top: 24px;
      border-width: 8px 8px 8px 0;
      border-color: transparent var(--p-color-bg-default, #ffffff) transparent transparent;
    `
        : `
      right: -8px;
      top: 24px;
      border-width: 8px 0 8px 8px;
      border-color: transparent transparent transparent var(--p-color-bg-default, #ffffff);
    `}
  }

  &::after {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
    border-style: solid;
    ${p =>
      p.$pointerSide === 'left'
        ? `
      left: -9px;
      top: 24px;
      border-width: 8px 8px 8px 0;
      border-color: transparent var(--p-color-border-default, #e0e0e0) transparent transparent;
      z-index: -1;
    `
        : `
      right: -9px;
      top: 24px;
      border-width: 8px 0 8px 8px;
      border-color: transparent transparent transparent var(--p-color-border-default, #e0e0e0);
      z-index: -1;
    `}
  }
`;

const Header = styled.div`
  display: flex;
  gap: var(--p-spacing-md, 1rem);
  padding: var(--p-spacing-md, 1rem);
  align-items: flex-start;
`;

const HeaderImage = styled.img`
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: var(--p-border-radius-md, 6px);
  flex-shrink: 0;
`;

const HeaderText = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.div`
  font-size: var(--p-font-size-xl, 1.25rem);
  font-weight: 700;
  color: var(--p-color-text-default, #333333);
  line-height: 1.3;
  margin-bottom: 4px;
`;

const CapitalRow = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: var(--p-font-size-sm, 0.875rem);
  color: var(--p-color-text-subtle, #666666);
  line-height: 1.3;
`;

const CapitalIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 12px;
  height: 12px;

  & svg {
    width: 100% !important;
    height: 100% !important;
    min-width: 0 !important;
    min-height: 0 !important;
  }
`;

const Body = styled.div`
  padding: 0 var(--p-spacing-md, 1rem) var(--p-spacing-md, 1rem);
`;

const Description = styled.p`
  margin: 0;
  font-size: var(--p-font-size-sm, 0.875rem);
  color: var(--p-color-text-default, #444444);
  line-height: 1.5;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--p-spacing-md, 1rem);
  padding: var(--p-spacing-sm, 0.75rem) var(--p-spacing-md, 1rem);
  border-top: 1px solid var(--p-color-border-subtle, #eee);
  background: var(--p-color-bg-subtle, #fafafa);
`;

const InfoList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const InfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--p-color-text-subtle, #666666);
  line-height: 1.4;
`;

const InfoRowIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 11px;
  height: 11px;

  & svg {
    width: 100% !important;
    height: 100% !important;
    min-width: 0 !important;
    min-height: 0 !important;
  }
`;

const ActionButton = styled.button`
  flex-shrink: 0;
  padding: 14px 24px;
  min-height: 44px;
  font-size: var(--p-font-size-base, 1rem);
  font-weight: 600;
  color: #fff;
  background: var(--p-color-primary-700, #1a365d);
  border: none;
  border-radius: var(--p-border-radius-md, 6px);
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: var(--p-color-primary-800, #2c5282);
  }
`;

/** Format population for display (e.g. 1400000000 -> "1.4B", 24450561 -> "24.5M") */
function formatPopulation(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(n);
}

export interface HotspotDetailModalProps {
  /** Position relative to container */
  left: number;
  top: number;
  pointerSide?: 'left' | 'right';
  /** Data from modal config data page (when available) */
  data: DetailData | null;
  /** Hotspot for fallback title and selection */
  hotspot: HotspotItem;
  isSelected: boolean;
  onToggleSelect: (hotspotId: string, pyGUIDFromModal?: string) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick?: (e: React.MouseEvent) => void;
}

/**
 * Modal shown on hotspot hover when modal data page is configured.
 * Renders rich content (image, title, subtitle, description, info rows, CTA button)
 * from the data page response, matching the design.
 */
export function HotspotDetailModal({
  left,
  top,
  pointerSide,
  data,
  hotspot,
  isSelected,
  onToggleSelect,
  onMouseEnter,
  onMouseLeave,
  onClick
}: HotspotDetailModalProps) {
  const title = data?.name ?? hotspot.itemName;
  const capital = data?.capital ?? (data as any)?.Capital;
  const description = data?.description ?? null;
  const imageURL = data?.imageURL ?? undefined;
  const infoItems = data?.infoItems ?? (data?.population != null ? [{ label: `${formatPopulation(Number(data.population))} Population` }] : []);
  const actionLabel = data?.actionLabel ?? 'Explore Services';

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSelect(hotspot.id, data?.pyGUID);
  };

  return (
    <ModalCard $left={left} $top={top} $pointerSide={pointerSide} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} onClick={onClick}>
      <Header>
        {imageURL && <HeaderImage src={imageURL} alt='' />}
        <HeaderText>
          <Title>{title}</Title>
          {capital && (
            <CapitalRow>
              <CapitalIconWrap>
                <Icon name='location-solid' />
              </CapitalIconWrap>
              <span>{capital}</span>
            </CapitalRow>
          )}
        </HeaderText>
      </Header>
      {description && (
        <Body>
          <Description>{description}</Description>
        </Body>
      )}
      <Footer>
        <InfoList>
          {infoItems.slice(0, 3).map(item => (
            <InfoRow key={item.label}>
              {item.label.toLowerCase().includes('population') ? (
                <>
                  <InfoRowIconWrap>
                    <Icon name='users-solid' />
                  </InfoRowIconWrap>
                  <span>{item.label}</span>
                </>
              ) : (
                item.label
              )}
            </InfoRow>
          ))}
        </InfoList>
        {actionLabel && (
          <ActionButton
            type='button'
            onClick={handleActionClick}
            aria-label={`${actionLabel} – select ${hotspot.itemName}`}
            aria-pressed={isSelected}
          >
            {actionLabel}
          </ActionButton>
        )}
      </Footer>
    </ModalCard>
  );
}

export default HotspotDetailModal;
