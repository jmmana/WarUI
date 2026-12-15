---
'@warlockcode/warui': major
---

Chart base (funnel-chart, pie-chart, radar-chart, scatter-chart, heatmap, treemap, sunburst, sankey-diagram, org-chart, word-cloud, candlestick-chart): export code loads on demand.
chart.toSVG() is now async: use `await el.toSVG()`.
chart.toCSV() is now async: use `await el.toCSV()`.
chart.exportTokens() is now async: use `await el.exportTokens()`.
word-cloud.exportData() is now async: use `await el.exportData(format)`.
word-cloud.exportSvg() is now async: use `await el.exportSvg()`.
