import { describe, expect, it } from 'vitest';
import {
  publicTypeImport,
  type ElementModel,
} from '../../../tools/wrapper-gen/model.ts';

function element(name: string): ElementModel {
  return {
    name,
    tag: name
      .replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      .replace(/^-/, ''),
    properties: [
      { name: 'detail', type: `${name}Detail` },
      { name: 'count', type: 'number' },
      { name: 'config', type: `${name}Config | undefined` },
    ],
    events: [
      { name: 'change', callback: 'onChange', type: `${name}ChangeDetail` },
    ],
    slots: [],
    formAssociated: false,
  };
}

describe('wrapper component type imports', () => {
  it('imports public WarSpinner types used by properties and events', () => {
    expect(publicTypeImport(element('WarSpinner'))).toBe(
      "import type { WarSpinnerChangeDetail, WarSpinnerConfig, WarSpinnerDetail } from '@warlockcode/warui';",
    );
  });

  it('preserves WarAvatar type imports and ignores components without custom types', () => {
    expect(publicTypeImport(element('WarAvatar'))).toContain('WarAvatarConfig');
    expect(
      publicTypeImport({
        ...element('WarBadge'),
        properties: [{ name: 'count', type: 'number' }],
        events: [],
      }),
    ).toBe('');
  });
});
