---
'@warlockcode/warui': major
---

candlestick-chart.getIndicator() is now async: use `await el.getIndicator(id)`.
candlestick-chart.placePoint() is now async: use `await el.placePoint(time, price)`.
candlestick-chart.updateDrawing() is now async: use `await el.updateDrawing(id, patch)`.
candlestick-chart.removeDrawing() is now async: use `await el.removeDrawing(id)`.
candlestick-chart.getDrawings() is now async: use `await el.getDrawings()`.
