# Privacy-aware state persistence (GRID-A29-F16)

Saved grid state is opt-in. `createGridPersistence` sits on top of the existing `PersistedState` shape (`grid.exportState()`), its schema checks, hash and `StateMigration` mechanism.

```ts
const persistence = createGridPersistence({
  namespace: 'clinic',
  gridId: 'patients',
  enabled: true,
  storage: 'local', // 'memory' | 'session' | 'local' | { getItem, setItem, removeItem, keys? }
  include: { columns: true, sort: true, filterStructure: true },
  ttlMs: 8 * 60 * 60 * 1000,
});
persistence.save(grid.exportState());
const result = persistence.load(); // { ok, state } or { ok: false, reason }
clearPersistedState('clinic', 'local'); // one-call purge
```

## Defaults

- `enabled` is `false`: `save` and `load` return `reason: 'disabled'` and touch no storage.
- Filter values and selected row ids are never written unless you ask. Filter values need `include.filterValues: true` and `excludeFilterValues: false`; `excludeFilterValues: true` always wins. With values excluded the filter structure (field and operator) is kept.
- One key per grid: `namespace:gridId`, so grids sharing a namespace do not overwrite each other. The namespace must be non-empty and must not contain `:` (a `RangeError` otherwise), so one namespace is never a prefix of another.

## Load

Stored text is `{ v, savedAt, expiresAt, hash, state }`. Load checks types, rejects unknown envelope keys and `__proto__`/`constructor`/`prototype` anywhere, verifies the hash, then runs `importPersistedState` (migrations via `stateMigrations`). Expired, corrupt and unsupported entries are deleted and reported with a stable `reason`: `expired`, `corrupt`, `version-mismatch`. Other reasons: `disabled`, `empty`, `quota-exceeded`, `storage-unavailable`, `serialize-failed`. Nothing throws on storage failure, including `window.localStorage` throwing in private mode.

## Purge

`clearPersistedState(namespace, storage)` (or `persistence.clear()`) removes every key starting with `namespace:` and no other. A custom storage must provide `keys()` to purge the whole namespace; otherwise only this grid's key is removed. Announce `result.message` in a `role="status"` region.

## serialize / deserialize

Synchronous text-to-text hooks around the stored string, for encryption or encoding. The hash is only a corruption and tamper check, not a signature: anyone who can write the storage and knows the format can recompute it. Do not keep encryption keys in the same storage as the data.

## Limitations

- Web storage is readable by any script on the origin; use short TTLs and exclude sensitive values.
- Hooks are synchronous, so the async WebCrypto API cannot be used directly.
