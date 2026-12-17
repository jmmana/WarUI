import { Messages } from '@warlockcode/warui-core';

export const catalog = new Messages();

export const sizeTargets = new Map<Element, () => void>();

export const listConverter = {
  fromAttribute: (raw: string | null): string[] =>
    raw
      ? raw
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      : [],
};
