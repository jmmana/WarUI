---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` help content: the `help` option (more Markdown, sanitized
HTML with `allowHtml`, link rules and documentation links), `docUrl` on a
property, and the `war-help-link-click` and `war-content-sanitized` events.
HTML stays off unless asked for, and lists, headings, code blocks and tables
are read only when named in `help.markdownFeatures`. A Markdown description is
now drawn in paragraphs, relative and `tel:` links are linked too, and only links
to other origins open in a new tab, with a visible mark. Help texts in Markdown
or HTML are cut at 20,000 characters.
