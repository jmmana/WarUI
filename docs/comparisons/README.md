# Competitive comparisons

WarUI aims to ship the best free component in every category. To get there we compare each WarUI component, feature by feature, with the best products on the market, both free and commercial, and turn every confirmed gap into backlog.

Each component gets its own folder with the same four files:

| File | What it holds |
| --- | --- |
| `README.md` | Products compared, licensing, audit status, coverage summary and key findings |
| `matrix.csv` | One row per feature, one column per product. GitHub renders it as a searchable table |
| `evidence.csv` | One row per checked cell: product, status, edition, official source URL and date |
| `gaps.md` | Capabilities other products have and WarUI does not yet specify, with evidence and the backlog issue |

Available comparisons:

- [WarGrid](grid/README.md): 20 data grids, 777 WarGrid features. Started from issue #1880.

## Legend for `matrix.csv`

| Value | Meaning |
| --- | --- |
| ✓ | Documented and free |
| ✓ Paid | Documented, only in a commercial edition |
| ✓ Cond. | Free only under conditions (revenue limits, non-commercial use, evaluation) |
| Partial | Only part of the behaviour, or only through custom code shown in the docs |
| ✗ | The official docs show it is not supported |
| (empty) | Not reviewed yet, or could not be confirmed |

The `WarGrid` column marks ✓ when the feature is specified in the WarGrid catalog (epic #11), not when it has shipped. Shipped status lives in the docs portal.

## Rules

- A cell is only filled when an official source proves it: vendor docs, API reference, official demo, licensing page or official repository of the current major version. The URL goes in `evidence.csv`.
- One row per verifiable behaviour. "Column filter", "text filter" and "remote filter" are separate rows.
- Rows added from other products get IDs `NEW-<PRODUCT>-NN` until they are accepted into the WarUI catalog, then they link to their issue in `gaps.md`.
- Performance numbers never go in the matrix. Comparable benchmarks live with their protocol (for the grid, #55).

## Repeating this for another component

1. Copy the four files into `docs/comparisons/<component>/`.
2. Fill the feature rows from the component epic (IDs and titles of every child-issue feature).
3. Pick the products: the market leaders, free and commercial, at least one per framework WarUI supports.
4. Audit each product with the same CSV contract (`feature_id,status,edition,source_url,note`), then merge into `matrix.csv` and `evidence.csv`.
5. Move confirmed gaps to `gaps.md` and open their issues under the component epic.
