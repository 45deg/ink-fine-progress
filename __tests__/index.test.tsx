import React from 'react';
import {Box} from 'ink';
import {render} from 'ink-testing-library';
import stringWidth from 'string-width';
import {describe, expect, it} from 'vitest';
import {ProgressBar, renderProgressBarTrack, getCenterTextSegments} from '../src/index.js';

describe('renderProgressBarTrack', () => {
  it('renders 0%, 50%, 100% edge cases', () => {
    expect(
      renderProgressBarTrack({
        value: 0,
        total: 100,
        width: 10,
        backgroundCharacter: '░'
      })
    ).toBe(' '.repeat(10));

    expect(
      renderProgressBarTrack({
        value: 50,
        total: 100,
        width: 10,
        backgroundCharacter: '░'
      })
    ).toBe('█'.repeat(5) + ' '.repeat(5));

    expect(
      renderProgressBarTrack({
        value: 100,
        total: 100,
        width: 10,
        backgroundCharacter: '░'
      })
    ).toBe('█'.repeat(10));
  });

  it('selects the correct fractional block at sub-character precision', () => {
    expect(
      renderProgressBarTrack({
        value: 12.5,
        total: 100,
        width: 10,
        backgroundCharacter: '░'
      })
    ).toBe(`█▎${' '.repeat(8)}`);
  });

  it('supports classic full-block mode (no fractional block)', () => {
    expect(
      renderProgressBarTrack({
        value: 12.5,
        total: 100,
        width: 10,
        mode: 'full',
        backgroundCharacter: '░'
      })
    ).toBe(`█${'░'.repeat(9)}`);
  });

  it('uses shaded background characters only in full mode', () => {
    expect(
      renderProgressBarTrack({
        value: 25,
        total: 100,
        width: 8,
        mode: 'sub',
        backgroundCharacter: '▓'
      })
    ).toBe(`██${' '.repeat(6)}`);

    expect(
      renderProgressBarTrack({
        value: 25,
        total: 100,
        width: 8,
        mode: 'full',
        backgroundCharacter: '▓'
      })
    ).toBe(`██${'▓'.repeat(6)}`);
  });
});

describe('ProgressBar component', () => {
  it('segments centered text by filled/empty boundary', () => {
    expect(getCenterTextSegments('25%', 8, 10)).toEqual([
      {text: '25', overFilled: true},
      {text: '%', overFilled: false}
    ]);

    expect(getCenterTextSegments('100%', 1, 10)).toEqual([
      {text: '100%', overFilled: true}
    ]);

    expect(getCenterTextSegments('100%', 12, 10)).toEqual([
      {text: '100%', overFilled: false}
    ]);
  });

  it('uses parent Box width when width is 100%', () => {
    const {lastFrame} = render(
      <Box width={12}>
        <ProgressBar value={100} width="100%" showPercent={false} />
      </Box>
    );

    expect(lastFrame()).toBe('█'.repeat(12));
  });

  it('applies left and right compatibility offsets', () => {
    const {lastFrame} = render(
      <ProgressBar value={100} width={10} left={2} right={1} showPercent={false} />
    );

    const frame = (lastFrame() ?? '').trimEnd();
    expect(frame).toBe('█'.repeat(7));
  });

  it('toggles percent label rendering', () => {
    const {lastFrame, rerender} = render(
      <ProgressBar value={50} width={14} backgroundCharacter="░" />
    );

    expect(lastFrame()).toContain('50%');

    rerender(<ProgressBar value={50} width={14} backgroundCharacter="░" showPercent={false} />);

    expect(lastFrame()).not.toContain('%');
  });

  it('uses fixed-width right percent field across 1/2/3 digits', () => {
    const {lastFrame, rerender} = render(
      <ProgressBar value={8} total={100} width={14} />
    );

    const frame1 = lastFrame() ?? '';
    expect(frame1.endsWith('  8%')).toBe(true);

    rerender(<ProgressBar value={25} total={100} width={14} />);
    const frame2 = lastFrame() ?? '';
    expect(frame2.endsWith(' 25%')).toBe(true);
    expect(frame2.length).toBe(frame1.length);

    rerender(<ProgressBar value={100} total={100} width={14} />);
    const frame3 = lastFrame() ?? '';
    expect(frame3.endsWith('100%')).toBe(true);
    expect(frame3.length).toBe(frame1.length);
  });

  it('snapshot: fixed-width percent suffix rendering', () => {
    const {lastFrame, rerender} = render(
      <ProgressBar value={8} total={100} width={14} />
    );

    const suffixes = [(lastFrame() ?? '').slice(-4)];

    rerender(<ProgressBar value={25} total={100} width={14} />);
    suffixes.push((lastFrame() ?? '').slice(-4));

    rerender(<ProgressBar value={100} total={100} width={14} />);
    suffixes.push((lastFrame() ?? '').slice(-4));

    expect(suffixes).toMatchInlineSnapshot(`
      [
        "  8%",
        " 25%",
        "100%",
      ]
    `);
  });

  it('renders centered text only in full mode', () => {
    const {lastFrame, rerender} = render(
      <ProgressBar
        value={25}
        total={100}
        width={16}
        mode="full"
        centerText="25%"
        showPercent={false}
        backgroundCharacter="░"
      />
    );

    expect(lastFrame()).toContain('25%');

    rerender(
      <ProgressBar
        value={25}
        total={100}
        width={16}
        mode="sub"
        centerText="25%"
        showPercent={false}
      />
    );

    expect(lastFrame()).not.toContain('25%');
  });

  it('snapshot: center text boundary segmentation', () => {
    expect(getCenterTextSegments('25%', 8, 10)).toMatchInlineSnapshot(`
      [
        {
          "overFilled": true,
          "text": "25",
        },
        {
          "overFilled": false,
          "text": "%",
        },
      ]
    `);
  });

  it('snapshot: centered text crossing filled/empty boundary', () => {
    const {lastFrame} = render(
      <ProgressBar
        value={45}
        total={100}
        width={20}
        mode="full"
        centerText="45%"
        showPercent={false}
        backgroundCharacter="░"
      />
    );

    expect(lastFrame()).toMatchInlineSnapshot('"████████45%░░░░░░░░░"');
  });

  it('keeps display width when center text contains wide characters', () => {
    const {lastFrame} = render(
      <ProgressBar
        value={60}
        total={100}
        width={12}
        mode="full"
        centerText="進捗100%"
        showPercent={false}
        backgroundCharacter="░"
      />
    );

    expect(stringWidth(lastFrame() ?? '')).toBe(12);
  });

  it('renders border and left percent position', () => {
    const {lastFrame} = render(
      <ProgressBar
        value={25}
        width={20}
        borderStyle="single"
        percentPosition="left"
        showPercent
        backgroundCharacter="░"
      />
    );

    const frame = lastFrame() ?? '';
    expect(frame).toContain('┌');
    expect(frame).toContain('┘');
    expect(frame).toContain('25% ');
  });

  it('renders component in full mode without fractional glyphs', () => {
    const {lastFrame} = render(
      <ProgressBar
        value={12.5}
        total={100}
        width={10}
        mode="full"
        showPercent={false}
        backgroundCharacter="░"
      />
    );

    expect(lastFrame()).toBe(`█${'░'.repeat(9)}`);
    expect(lastFrame()).not.toContain('▏');
  });
});
