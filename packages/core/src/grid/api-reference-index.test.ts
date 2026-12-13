import { describe, expect, it } from 'vitest';
import { createGridApiIndex, parseGridDocTags } from './api-reference-index.js';

describe('api reference index', () => {
  const idx = createGridApiIndex([
    { name: 'rowData', summary: 'Rows shown' },
    {
      name: 'sortModel',
      summary: 'Sort by rowData order',
      deprecated: 'use sort',
    },
  ]);
  it('ranks exact then name then summary hits', () => {
    expect(idx.search('rowdata').map((e) => e.name)).toEqual([
      'rowData',
      'sortModel',
    ]);
    expect(idx.deprecated()).toHaveLength(1);
  });
  it('parses tags', () => {
    expect(parseGridDocTags('x\n@since 1.2\n@default true')).toMatchObject({
      since: '1.2',
      defaultValue: 'true',
    });
  });
});
