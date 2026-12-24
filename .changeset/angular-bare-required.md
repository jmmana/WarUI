---
'@warlockcode/warui-angular': patch
---

A bare `required` attribute on a form wrapper (`<war-multi-select-angular required>`) now makes the element required.

A value written by the form (`writeValue`, `resetForm()`) is no longer reported back as a user change, so the control stays pristine.
