# GRID-A20-F11 Row groups, aggregates and totals

Options: `rowGroups` (`include` | `flatten`), `groupTotals`, `grandTotal`, `collapsedGroups` (`expand` | `respect`), `xlsx.outline`. Row types: group, leaf, subtotal, total. Aggregates reuse the grid aggregate function, so values equal `getGroupAggregate`. `column.exportAggregate(values)` evaluates a custom aggregate. Grand totals use the export scope. Group rows read `Key (count)`; totals read `Total` in the first column. XLSX outline levels equal group depth.
