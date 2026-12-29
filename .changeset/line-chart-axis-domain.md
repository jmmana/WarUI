---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Line chart live axes: `getAxis('y').setDomain()` holds a domain until `resetDomain()`, `yAxis.domainHysteresis` keeps the axis still while the data stays near its ends, `yAxis.animate` moves and fades the tick labels (not under reduced motion), and `war-axis-domain-change` now says its `source`: `data`, `user` or `api`. A chart with `animate`, `domainHysteresis` or a held domain also says the new domain to screen readers, at most once in five seconds.
