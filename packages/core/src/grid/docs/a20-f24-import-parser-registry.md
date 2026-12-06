# GRID-A20-F24 Import parser registry

`registerImportParser(parser, { replace?, priority? })` (returns a disposer), `unregisterImportParser(id)`, `getImportParsers()`, `resetImportParsers()`.

`ImportParser { id, label?, extensions, mimeTypes, sniff?(sample), parse(input, options) }`; `parse` is an async iterable of `{type:'header', values}` and `{type:'row', values, line}`. `importTableEvents(table)` adapts a synchronous `ImportTable` parser (the XLSX parser is a one-line addition to the built-in list in `import-parsers.ts`).

Detection (`detectImportParser`): explicit `format` (unknown id throws `UnsupportedImportFormatError`), then `sniff` (higher `priority` wins, then registration order), then file extension, then MIME type. Built-in `csv` (.csv, .tsv) and `json` are registry entries and can be replaced with `replace:true`. A duplicate id fails without `replace`.

`parseImportTable({ format?, text | file, fileName?, mimeType?, ...parseOptions })` detects, parses and collects the table; `validateImport` accepts the same options, so custom parser output gets the same mapping, coercion and report as CSV. A parser that yields no header needs `hasHeader:false` (synthetic `Column n`), otherwise `ImportParserError` (`parserId`, `line`). Parser failures are wrapped with the last line seen. `UnsupportedImportFormatError.accepted` lists the accepted types.
