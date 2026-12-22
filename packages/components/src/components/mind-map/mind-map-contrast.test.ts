// @vitest-environment node
import { expect, test } from 'vitest';
import {
  getBranchColor,
  getTopicColor,
} from '@warlockcode/warui-core/mind-map/colors';
import { contrastRatio, themes } from '@warlockcode/warui-themes';

type Palette = Record<string, string>;

const channels = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

/** `color-mix(in srgb, a 50%, b)`. */
const mix = (a: string, b: string) =>
  `#${channels(a)
    .map((value, i) =>
      Math.round((value + channels(b)[i]!) / 2)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

test.each(Object.entries(themes) as [string, Palette][])(
  '%s theme: branch lines reach 3:1 and topic text 4.5:1',
  (_name, palette) => {
    const surface = palette.surface!;
    for (let branch = -1; branch < 6; branch++) {
      const [, token] = /--war-color-([a-z]+)\)/.exec(getBranchColor(branch))!;
      expect(contrastRatio(palette[token!]!, surface)).toBeGreaterThanOrEqual(
        3,
      );
    }
    expect(
      contrastRatio(palette['on-surface']!, surface),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(palette['on-primary']!, palette.primary!),
    ).toBeGreaterThanOrEqual(4.5);
  },
);

test.each(Object.entries(themes) as [string, Palette][])(
  '%s theme: a colour set on a topic still reaches 3:1',
  (_name, palette) => {
    // Written as numbers: component sources carry no colour literals.
    const [violet, ...others] = [
      0x8a2be2, 0x000000, 0xffffff, 0xffff00, 0x0000ff, 0x00ff00,
    ].map((n) => `#${n.toString(16).padStart(6, '0')}`);
    expect(getTopicColor(violet, 0)).toBe(
      `color-mix(in srgb, ${violet} 50%, var(--war-color-on-surface))`,
    );
    for (const color of [violet!, ...others]) {
      const drawn = mix(color, palette['on-surface']!);
      expect(contrastRatio(drawn, palette.surface!)).toBeGreaterThanOrEqual(3);
    }
  },
);
