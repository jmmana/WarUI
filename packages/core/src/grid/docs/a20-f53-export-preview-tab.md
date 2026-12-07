# GRID-A20-F53 Export preview in a new browser tab

Opens an export in a new tab instead of saving it, falling back to a download when it cannot be shown.

## API

Set `output: 'tab'` on `runExport`. HTML, PDF and JSON (and print) open in a new tab through a blob URL, which is released when the tab finishes loading (or after a minute). If the browser blocks the pop-up the file is downloaded instead and the result warnings include `popup-blocked`; formats a browser cannot display (CSV, XLSX) download and warn `preview-unsupported`. The tab title comes from the document itself (the HTML `<title>`, the PDF title); a blob URL cannot be given another title.
