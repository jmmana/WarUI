---
'@warlockcode/warui': patch
---

`war-multi-select`: going back in the browser restores the selected values in every submit mode. In `json` mode the whole JSON text came back as one value, a `delimited` value holding the delimiter was split, and with `submitValue` the submitted texts came back instead of the values.
