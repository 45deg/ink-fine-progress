import React, {useLayoutEffect, useState} from 'react';
import {
  Box,
  Text,
  measureElement,
  type BoxProps,
  type DOMElement,
  type TextProps
} from 'ink';
import stringWidth from 'string-width';

export const FULL_BLOCK = '█';
export const PARTIAL_BLOCKS = ['▏', '▎', '▍', '▌', '▋', '▊', '▉'] as const;

const DEFAULT_TOTAL = 100;
const DEFAULT_FALLBACK_WIDTH = 80;

export type BackgroundCharacter = ' ' | '░' | '▒' | '▓';
export type PercentPosition = 'left' | 'right' | 'none';
export type ProgressBarMode = 'sub' | 'full';
export type PartialBlockCharacter = (typeof PARTIAL_BLOCKS)[number];

export interface ProgressBarPieces {
  readonly full: number;
  readonly partial: PartialBlockCharacter | '';
  readonly empty: number;
  readonly ratio: number;
  readonly percent: number;
}

export interface CenterTextSegment {
  readonly text: string;
  readonly overFilled: boolean;
}

export interface RenderProgressBarTrackOptions {
  readonly value: number;
  readonly total?: number;
  readonly width: number;
  readonly mode?: ProgressBarMode;
  readonly character?: string;
  readonly backgroundCharacter?: BackgroundCharacter;
}

export interface HighResProgressBarProps
  extends Omit<TextProps, 'children' | 'color' | 'backgroundColor'> {
  readonly value: number;
  readonly total?: number;
  readonly width?: number | string;
  readonly color?: TextProps['color'];
  readonly backgroundColor?: TextProps['backgroundColor'];
  readonly centerText?: string;
  readonly showPercent?: boolean;
  readonly percentPosition?: PercentPosition;
  readonly mode?: ProgressBarMode;
  readonly borderStyle?: BoxProps['borderStyle'];
  readonly left?: number;
  readonly right?: number;
  readonly leftOffset?: number;
  readonly rightOffset?: number;
  readonly character?: string;
  readonly backgroundCharacter?: BackgroundCharacter;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const normalizeFinite = (value: number, fallback: number): number =>
  Number.isFinite(value) ? value : fallback;

const normalizeNonNegativeInteger = (value: number, fallback = 0): number =>
  Math.max(0, Math.floor(normalizeFinite(value, fallback)));

const getDisplayWidth = (value: string): number => stringWidth(value);

const getCharacterDisplayWidth = (value: string): number =>
  Math.max(1, getDisplayWidth(value));

const truncateToDisplayWidth = (value: string, maxWidth: number): string => {
  const safeMaxWidth = normalizeNonNegativeInteger(maxWidth, 0);
  if (safeMaxWidth === 0 || value.length === 0) {
    return '';
  }

  let usedWidth = 0;
  let output = '';

  for (const character of value) {
    const charWidth = getCharacterDisplayWidth(character);
    if (usedWidth + charWidth > safeMaxWidth) {
      break;
    }

    output += character;
    usedWidth += charWidth;
  }

  return output;
};

const padStartToDisplayWidth = (value: string, targetWidth: number): string => {
  const safeTargetWidth = normalizeNonNegativeInteger(targetWidth, 0);
  const paddingWidth = Math.max(0, safeTargetWidth - getDisplayWidth(value));
  return `${' '.repeat(paddingWidth)}${value}`;
};

const normalizeTotal = (total: number): number => {
  const normalized = normalizeFinite(total, DEFAULT_TOTAL);
  return normalized > 0 ? normalized : DEFAULT_TOTAL;
};

const normalizeRatio = (value: number, total: number): number => {
  const safeTotal = normalizeTotal(total);
  const normalizedValue = normalizeFinite(value, 0);
  return clamp(normalizedValue, 0, safeTotal) / safeTotal;
};

const getContentWidthFromProp = (
  width: HighResProgressBarProps['width'],
  hasBorder: boolean
): number | undefined => {
  if (typeof width !== 'number') {
    return undefined;
  }

  const normalized = normalizeNonNegativeInteger(width, 0);
  return hasBorder ? Math.max(0, normalized - 2) : normalized;
};

export const getCenterTextSegments = (
  centerText: string,
  startColumn: number,
  filledColumns: number
): CenterTextSegment[] => {
  if (centerText.length === 0) {
    return [];
  }

  const segments: CenterTextSegment[] = [];
  let consumedColumns = 0;

  for (const character of centerText) {
    const overFilled = startColumn + consumedColumns < filledColumns;
    const previous = segments.at(-1);

    if (previous && previous.overFilled === overFilled) {
      segments[segments.length - 1] = {
        ...previous,
        text: `${previous.text}${character}`
      };

      consumedColumns += getCharacterDisplayWidth(character);
      continue;
    }

    segments.push({
      text: character,
      overFilled
    });

    consumedColumns += getCharacterDisplayWidth(character);
  }

  return segments;
};

export const getProgressBarPieces = ({
  value,
  total = DEFAULT_TOTAL,
  width,
  mode = 'sub'
}: Pick<RenderProgressBarTrackOptions, 'value' | 'total' | 'width' | 'mode'>): ProgressBarPieces => {
  // Split float progress into "full cells + one partial cell + remaining cells".
  const safeWidth = normalizeNonNegativeInteger(width, 0);
  const ratio = normalizeRatio(value, total);
  const resolved = ratio * safeWidth;
  const full = Math.min(safeWidth, Math.floor(resolved));

  if (mode === 'full') {
    return {
      full,
      partial: '',
      empty: Math.max(0, safeWidth - full),
      ratio,
      percent: Math.round(ratio * 100)
    };
  }

  const fraction = resolved - full;
  const partialIndex = Math.min(7, Math.floor(fraction * 8));
  const partial = partialIndex > 0 ? (PARTIAL_BLOCKS[partialIndex - 1] ?? '') : '';
  const empty = Math.max(0, safeWidth - full - (partial ? 1 : 0));

  return {
    full,
    partial,
    empty,
    ratio,
    percent: Math.round(ratio * 100)
  };
};

export const renderProgressBarTrack = ({
  value,
  total = DEFAULT_TOTAL,
  width,
  mode = 'sub',
  character = FULL_BLOCK,
  backgroundCharacter = ' '
}: RenderProgressBarTrackOptions): string => {
  const pieces = getProgressBarPieces({value, total, width, mode});
  const emptyCharacter = mode === 'full' ? backgroundCharacter : ' ';
  return (
    character.repeat(pieces.full) +
    pieces.partial +
    emptyCharacter.repeat(pieces.empty)
  );
};

export function ProgressBar({
  value,
  total = DEFAULT_TOTAL,
  width,
  color,
  backgroundColor,
  centerText,
  showPercent = true,
  percentPosition = 'right',
  mode = 'sub',
  borderStyle,
  left = 0,
  right = 0,
  leftOffset,
  rightOffset,
  character = FULL_BLOCK,
  backgroundCharacter = ' ',
  ...textProps
}: HighResProgressBarProps) {
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [ref, setRef] = useState<DOMElement | null>(null);

  useLayoutEffect(() => {
    if (!ref) {
      return;
    }

    // Keep the track synced with parent width when width is "100%" or omitted.
    const currentWidth = measureElement(ref).width;
    if (currentWidth !== measuredWidth) {
      setMeasuredWidth(currentWidth);
    }
  });

  const hasBorder = typeof borderStyle !== 'undefined';
  const widthBudget = getContentWidthFromProp(width, hasBorder);
  const fallbackWidth = widthBudget ?? process.stdout.columns ?? DEFAULT_FALLBACK_WIDTH;
  const availableWidth = measuredWidth > 0 ? measuredWidth : fallbackWidth;

  const ratio = normalizeRatio(value, total);
  const percentLabel = `${Math.round(ratio * 100)}%`;
  const percentField = padStartToDisplayWidth(percentLabel, 4);
  const renderPercent = showPercent && percentPosition !== 'none';
  const prefix = renderPercent && percentPosition === 'left' ? `${percentField} ` : '';
  const suffix = renderPercent && percentPosition === 'right' ? percentField : '';
  // `left`/`right` emulate ink-progress-bar style width reservations.
  const leftBudget = normalizeNonNegativeInteger(leftOffset ?? left, 0);
  const rightBudget = normalizeNonNegativeInteger(rightOffset ?? right, 0);
  const textBudget = getDisplayWidth(prefix) + getDisplayWidth(suffix);
  const trackWidth = Math.max(0, availableWidth - leftBudget - rightBudget - textBudget);

  const pieces = getProgressBarPieces({value, total, width: trackWidth, mode});
  const filled = character.repeat(pieces.full);
  const partial = pieces.partial;
  const emptyCharacter = mode === 'full' ? backgroundCharacter : ' ';
  const empty = emptyCharacter.repeat(pieces.empty);
  const filledColumns = pieces.full + (pieces.partial ? 1 : 0);
  const track = `${filled}${partial}${empty}`;
  const normalizedCenterText = centerText ?? '';
  const centerLabel =
    mode === 'full' && normalizedCenterText.length > 0
      ? truncateToDisplayWidth(normalizedCenterText, trackWidth)
      : '';
  const centerLabelWidth = getDisplayWidth(centerLabel);
  const centerStart =
    centerLabelWidth > 0 ? Math.floor((trackWidth - centerLabelWidth) / 2) : -1;
  const beforeCenter = centerLabelWidth > 0 ? track.slice(0, centerStart) : '';
  const afterCenter = centerLabelWidth > 0 ? track.slice(centerStart + centerLabelWidth) : '';
  const centerSegments =
    centerLabelWidth > 0
      ? getCenterTextSegments(centerLabel, centerStart, filledColumns)
      : [];
  const filledLabelColor = backgroundColor ?? color;
  const filledLabelBackgroundColor = color ?? backgroundColor;
  const labelNode = (label: string) => (
    <Text color={color} {...textProps}>
      {label}
    </Text>
  );
  const trackNode = (
    <Box flexDirection="row">
      {centerLabel.length > 0 ? (
        <>
          {beforeCenter.length > 0 && (
            <Text color={color} backgroundColor={backgroundColor} {...textProps}>
              {beforeCenter}
            </Text>
          )}
          {centerSegments.map((segment, index) => (
            <Text
              key={`${index}-${segment.overFilled ? 'f' : 'e'}`}
              color={segment.overFilled ? filledLabelColor : color}
              backgroundColor={segment.overFilled ? filledLabelBackgroundColor : backgroundColor}
              {...textProps}
            >
              {segment.text}
            </Text>
          ))}
          {afterCenter.length > 0 && (
            <Text color={color} backgroundColor={backgroundColor} {...textProps}>
              {afterCenter}
            </Text>
          )}
        </>
      ) : (
        <Text color={color} backgroundColor={backgroundColor} {...textProps}>
          {track}
        </Text>
      )}
    </Box>
  );

  if (hasBorder) {
    return (
      <Box borderStyle={borderStyle} width={width ?? '100%'}>
        <Box ref={setRef} width="100%" flexDirection="row">
          {prefix.length > 0 && labelNode(prefix)}
          {trackNode}
          {suffix.length > 0 && labelNode(suffix)}
        </Box>
      </Box>
    );
  }

  return (
    <Box ref={setRef} width={width ?? '100%'} flexDirection="row">
      {prefix.length > 0 && labelNode(prefix)}
      {trackNode}
      {suffix.length > 0 && labelNode(suffix)}
    </Box>
  );
}

export default ProgressBar;
