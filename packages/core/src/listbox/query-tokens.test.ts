import { describe, expect, it, vi } from 'vitest';
import {
  QueryTokenModel,
  applyToken,
  parseQueryTokens,
  removeTokenLabel,
  suggestTokenValues,
  tokenLabel,
  type TokenDefinition,
} from './query-tokens.js';

const defs: TokenDefinition[] = [
  { key: 'type', values: ['doc', 'file', 'folder'] },
  { key: 'owner', values: ['me', 'Ana Li'] },
];

describe('parseQueryTokens', () => {
  const table: [string, string, { key: string; value: string }[]][] = [
    ['type:doc owner:me budget', 'budget', [
      { key: 'type', value: 'doc' },
      { key: 'owner', value: 'me' },
    ]],
    ['budget type:doc rest', 'budget rest', [{ key: 'type', value: 'doc' }]],
    ['TYPE:doc x', 'x', [{ key: 'type', value: 'doc' }]],
    ['owner:"Ana Li" budget', 'budget', [{ key: 'owner', value: 'Ana Li' }]],
    ['owner:"say ""hi""" x', 'x', [{ key: 'owner', value: 'say "hi"' }]],
    ['unknown:x budget', 'unknown:x budget', []],
    ['type: doc ', 'type: doc', []],
    ['type:"" x', 'type:"" x', []],
    ['plain words only', 'plain words only', []],
  ];
  it.each(table)('parses %j', (query, term, tokens) => {
    expect(parseQueryTokens(query, { tokenDefinitions: defs })).toEqual({
      term,
      tokens,
    });
  });

  it('does not commit a token that is still being typed', () => {
    expect(parseQueryTokens('type:doc', { tokenDefinitions: defs })).toEqual({
      term: 'type:doc',
      tokens: [],
    });
    expect(
      parseQueryTokens('type:doc', { tokenDefinitions: defs }, true),
    ).toEqual({ term: '', tokens: [{ key: 'type', value: 'doc' }] });
  });

  it('keeps an unterminated quote as text until final', () => {
    const options = { tokenDefinitions: defs };
    expect(parseQueryTokens('owner:"Ana Li', options).tokens).toEqual([]);
    expect(parseQueryTokens('owner:"Ana Li', options, true).tokens).toEqual([
      { key: 'owner', value: 'Ana Li' },
    ]);
  });

  it('never forms a token from a URL', () => {
    for (const allowUnknownKeys of [false, true]) {
      expect(
        parseQueryTokens('open http://example.com now', {
          tokenDefinitions: defs,
          allowUnknownKeys,
        }),
      ).toEqual({ term: 'open http://example.com now', tokens: [] });
    }
    expect(
      parseQueryTokens('https://a.b/x ', { allowUnknownKeys: true }).tokens,
    ).toEqual([]);
  });

  it('turns unknown keys into chips only when allowed', () => {
    expect(
      parseQueryTokens('tag:red x', { tokenDefinitions: defs }).tokens,
    ).toEqual([]);
    expect(
      parseQueryTokens('Tag:red x', {
        tokenDefinitions: defs,
        allowUnknownKeys: true,
      }).tokens,
    ).toEqual([{ key: 'tag', value: 'red' }]);
    expect(
      parseQueryTokens('12:30 x', { allowUnknownKeys: true }).tokens,
    ).toEqual([]);
  });

  it('commits on Enter only with the enter trigger', () => {
    const options = { tokenDefinitions: defs, tokenTrigger: 'enter' as const };
    expect(parseQueryTokens('type:doc budget', options)).toEqual({
      term: 'type:doc budget',
      tokens: [],
    });
    expect(parseQueryTokens('type:doc budget', options, true)).toEqual({
      term: 'budget',
      tokens: [{ key: 'type', value: 'doc' }],
    });
  });

  it('ignores tokens when disabled (go-to-line mode)', () => {
    expect(
      parseQueryTokens(':12 type:doc ', {
        tokenDefinitions: defs,
        enabled: false,
      }),
    ).toEqual({ term: ':12 type:doc ', tokens: [] });
  });

  it('replaces a duplicate key by default', () => {
    expect(
      parseQueryTokens('type:doc type:file x', { tokenDefinitions: defs })
        .tokens,
    ).toEqual([{ key: 'type', value: 'file' }]);
  });

  it('keeps duplicates as OR when the key is multiple', () => {
    const multi = [{ key: 'type', multiple: true }];
    expect(
      parseQueryTokens('type:doc type:file type:doc x', {
        tokenDefinitions: multi,
      }).tokens,
    ).toEqual([
      { key: 'type', value: 'doc' },
      { key: 'type', value: 'file' },
    ]);
  });
});

describe('helpers', () => {
  it('applyToken returns a new list', () => {
    const list = [{ key: 'type', value: 'doc' }];
    const next = applyToken(list, { key: 'owner', value: 'me' }, defs);
    expect(next).toHaveLength(2);
    expect(list).toHaveLength(1);
  });

  it('suggests values by prefix', () => {
    expect(suggestTokenValues(defs[0] as TokenDefinition, 'f')).toEqual([
      'file',
      'folder',
    ]);
    expect(suggestTokenValues({ key: 'x' }, 'a')).toEqual([]);
  });

  it('builds accessible names', () => {
    const token = { key: 'owner', value: 'Ana Li' };
    expect(tokenLabel(token)).toBe('owner Ana Li, filter');
    expect(removeTokenLabel(token)).toBe('Remove filter owner Ana Li');
    expect(removeTokenLabel(token, 'Quitar {key}={value}')).toBe(
      'Quitar owner=Ana Li',
    );
  });
});

describe('QueryTokenModel', () => {
  it('works uncontrolled and emits once per change', () => {
    const onTokensChange = vi.fn();
    const model = new QueryTokenModel({
      tokenDefinitions: defs,
      defaultTokens: [{ key: 'owner', value: 'me' }],
      onTokensChange,
    });
    expect(model.isControlled).toBe(false);
    expect(model.commitFromQuery('type:doc budget')).toBe('budget');
    expect(model.tokens).toEqual([
      { key: 'owner', value: 'me' },
      { key: 'type', value: 'doc' },
    ]);
    expect(onTokensChange).toHaveBeenCalledTimes(1);
  });

  it('returns the query unchanged when nothing commits', () => {
    const onTokensChange = vi.fn();
    const model = new QueryTokenModel({ tokenDefinitions: defs, onTokensChange });
    expect(model.commitFromQuery('  budget  type:do')).toBe('  budget  type:do');
    expect(onTokensChange).not.toHaveBeenCalled();
  });

  it('does not emit when the committed token is already present', () => {
    const onTokensChange = vi.fn();
    const model = new QueryTokenModel({
      tokenDefinitions: defs,
      defaultTokens: [{ key: 'type', value: 'doc' }],
      onTokensChange,
    });
    model.commitFromQuery('type:doc x');
    expect(onTokensChange).not.toHaveBeenCalled();
  });

  it('does not change state when controlled', () => {
    const onTokensChange = vi.fn();
    const model = new QueryTokenModel({
      tokenDefinitions: defs,
      tokens: [],
      onTokensChange,
    });
    expect(model.isControlled).toBe(true);
    model.commitFromQuery('type:doc ');
    expect(model.tokens).toEqual([]);
    expect(onTokensChange).toHaveBeenCalledWith([{ key: 'type', value: 'doc' }]);
    model.update({ tokens: [{ key: 'type', value: 'doc' }] });
    expect(model.tokens).toEqual([{ key: 'type', value: 'doc' }]);
    expect(onTokensChange).toHaveBeenCalledTimes(1);
  });

  it('removes a chip with one change event and ignores stale indexes', () => {
    const onTokensChange = vi.fn();
    const onTokenRemove = vi.fn();
    const model = new QueryTokenModel({
      defaultTokens: [
        { key: 'type', value: 'doc' },
        { key: 'owner', value: 'me' },
      ],
      onTokensChange,
      onTokenRemove,
    });
    expect(model.remove(1)).toBe(true);
    expect(model.remove(1)).toBe(false);
    expect(onTokenRemove).toHaveBeenCalledTimes(1);
    expect(onTokenRemove).toHaveBeenCalledWith({ key: 'owner', value: 'me' }, 1);
    expect(onTokensChange).toHaveBeenCalledTimes(1);
    expect(model.tokens).toEqual([{ key: 'type', value: 'doc' }]);
  });

  it('update changes parse options without events', () => {
    const onTokensChange = vi.fn();
    const model = new QueryTokenModel({ tokenDefinitions: defs, onTokensChange });
    model.update({ tokenTrigger: 'enter' });
    expect(model.commitFromQuery('type:doc x')).toBe('type:doc x');
    expect(model.commitFromQuery('type:doc x', true)).toBe('x');
    expect(onTokensChange).toHaveBeenCalledTimes(1);
  });
});