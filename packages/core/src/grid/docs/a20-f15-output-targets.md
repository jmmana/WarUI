# GRID-A20-F15 Export output targets

`grid.runExport(options)` resolves `{ blob | text, fileName, mimeType, rowCount, warnings }`. `output`: `download` (default; detached anchor, object URL revoked next task; without DOM returns a Blob and warns `download-unavailable`), `blob`, `string` (text formats only), `callback` (`onChunk(chunk, { index, last })`, 64 KiB chunks). MIME defaults: csv `text/csv;charset=utf-8`, json `application/json`, xlsx `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, pdf `application/pdf`; `mimeType` overrides.
