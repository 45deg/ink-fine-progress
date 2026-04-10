# ink-fine-progress

High-resolution progress bar for [Ink](https://github.com/vadimdemedes/ink), with **1/8 sub-character rendering** using Unicode block elements.

It keeps the familiar ergonomics of `ink-progress-bar` and `@inkjs/ui`, while showing smoother progress transitions in terminal UIs.

## Features

- 1-char = 8 steps (`█` + `▏▎▍▌▋▊▉`)
- Optional classic full-block mode (`mode="full"`) for old-school behavior
- `sub` mode empty area is always space (tqdm-like)
- Percent field is fixed-width (`"  8%"`, `" 25%"`, `"100%"`)
- Optional centered label in `full` mode (`centerText`) with fill-aware color inversion
- Works with fixed `width` or parent `<Box width={...}>` + `width="100%"`
- Supports `left` / `right` compatibility offsets
- Unified track background with `backgroundColor` (filled/unfilled consistent)
- Optional percent label (`left` / `right` / `none`)
- Optional border wrapping via Ink `<Box borderStyle="...">`
- `<Text>` prop passthrough (style, wrap, dimColor, bold, etc.)

## Install

```bash
npm install ink-fine-progress
```

```bash
yarn add ink-fine-progress
```

```bash
pnpm add ink-fine-progress
```

## Basic usage

```tsx
import React from 'react';
import {Box} from 'ink';
import {ProgressBar} from 'ink-fine-progress';

export function Example({progress}: {progress: number}) {
  return (
    <Box width={40}>
      <ProgressBar
        value={progress}
        total={100}
        width="100%"
        color="whiteBright"
        backgroundColor="cyan"
      />
    </Box>
  );
}
```

## Examples gallery

```bash
npm run example:gallery
```

Also available:

```bash
npm run example:basic
```

## Migration quick examples

### From `@inkjs/ui`

```tsx
// before
<Box width={30}>
  <ProgressBar value={progress} />
</Box>

// after
<Box width={30}>
  <ProgressBar value={progress} total={100} width="100%" />
</Box>
```

### From `ink-progress-bar`

```tsx
// before
<ProgressBar percent={done / total} left={10} right={5} />

// after
<ProgressBar value={done} total={total} left={10} right={5} />
```

## Classic full-block mode

```tsx
<ProgressBar
  value={done}
  total={total}
  mode="full"
  backgroundColor="magenta"
  backgroundCharacter="░"
  centerText={`${Math.round((done / total) * 100)}%`}
  showPercent={false}
/>
```

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | - | Current progress value (`0` to `total`) |
| `total` | `number` | `100` | Maximum value |
| `width` | `number \| string` | `"100%"` | Track container width; use number for fixed width or `"100%"` to follow parent width |
| `color` | `TextProps["color"]` | `undefined` | Foreground color (Ink `Text` compatible) |
| `backgroundColor` | `TextProps["backgroundColor"]` | `undefined` | Background color (Ink `Text` compatible) |
| `centerText` | `string` | `undefined` | Center label (`full` mode only). On filled area: `color=backgroundColor`, `background=color`; on empty area: `color=color`, `background=backgroundColor` |
| `showPercent` | `boolean` | `true` | Show/hide percent label |
| `percentPosition` | `"left" \| "right" \| "none"` | `"right"` | Percent label placement |
| `mode` | `"sub" \| "full"` | `"sub"` | `sub`: 1/8 partial blocks, `full`: full blocks only |
| `borderStyle` | `BoxProps["borderStyle"]` | `undefined` | Wrap output in bordered Ink `Box` |
| `left` | `number` | `0` | Width budget to subtract on the left (migration-friendly) |
| `right` | `number` | `0` | Width budget to subtract on the right (migration-friendly) |
| `leftOffset` | `number` | `undefined` | Alias override for `left` |
| `rightOffset` | `number` | `undefined` | Alias override for `right` |
| `character` | `string` | `"█"` | Full block character |
| `backgroundCharacter` | `" " \| "░" \| "▒" \| "▓"` | `" "` | Unfilled track character (`full` mode only; `sub` mode empty is space) |

All additional props are forwarded to Ink `<Text>`.

## Rendering model

`(value / total) * width` is split into:

1. Integer part → repeated full block (`█`)
2. Fractional part → one of `▏▎▍▌▋▊▉` via `Math.floor(fraction * 8)` (`mode="sub"` only)
3. Remaining area → `sub`: space, `full`: `backgroundCharacter`

## Exports

- `ProgressBar` (named export)
- `default` export (`ProgressBar`)
- `renderProgressBarTrack` (pure helper)
- `getProgressBarPieces` (pure helper)
