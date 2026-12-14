import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA06: Record<string, PivotSpec> = {
  'PIVO-A06-F01': [
    'Intl-driven number formatting per value field',
    "Changing a control re-renders only the affected value field's cells with the new format. Underlying aggregate values and sort order do not change.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'en-US',
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: { locale: 'en-US', maximumFractionDigits: 0 },
          },
          {
            field: 'cost',
            id: 'cost',
            aggregate: 'average',
            format: {
              locale: 'en-US',
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            },
          },
        ],
      },
      actions: {
        'Grouping off': (el: any) => {
          el.values = el.values.map((x: any) => ({
            ...x,
            format: { ...x.format, useGrouping: false },
          }));
        },
        'Grouping on': (el: any) => {
          el.values = el.values.map((x: any) => ({
            ...x,
            format: { ...x.format, useGrouping: true },
          }));
        },
        'Sign always': (el: any) => {
          el.values = el.values.map((x: any) => ({
            ...x,
            format: { ...x.format, signDisplay: 'always' },
          }));
        },
        'Sign auto': (el: any) => {
          el.values = el.values.map((x: any) => ({
            ...x,
            format: { ...x.format, signDisplay: 'auto' },
          }));
        },
        'Max fraction 3': (el: any) => {
          el.values = el.values.map((x: any) => ({
            ...x,
            format: { ...x.format, maximumFractionDigits: 3 },
          }));
        },
      },
      state: (el) =>
        el.formatValue('revenue', 1234567.891) +
        ' | ' +
        el.formatValue('cost', 3.14159),
    },
  ],
  'PIVO-A06-F02': [
    'Currency formatting with code and display mode',
    'Switching to JPY removes decimals automatically. Switching to accounting shows negative margins in parentheses. The column width adapts so content is not clipped.',
    {
      props: {
        rows: ['category'],
        columns: [],
        locale: 'en-US',
        values: [
          {
            field: 'cost',
            id: 'cost',
            aggregate: 'sum',
            format: { style: 'currency', currency: 'USD', locale: 'en-US' },
          },
        ],
      },
      actions: {
        USD: (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: { style: 'currency', currency: 'USD', locale: 'en-US' },
            },
          ];
        },
        'EUR narrow': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: {
                style: 'currency',
                currency: 'EUR',
                locale: 'en-US',
                currencyDisplay: 'narrowSymbol',
              },
            },
          ];
        },
        JPY: (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: { style: 'currency', currency: 'JPY', locale: 'en-US' },
            },
          ];
        },
        'GBP code': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: {
                style: 'currency',
                currency: 'GBP',
                locale: 'en-US',
                currencyDisplay: 'code',
              },
            },
          ];
        },
        Accounting: (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: {
                style: 'currency',
                currency: 'USD',
                locale: 'en-US',
                currencySign: 'accounting',
              },
            },
          ];
        },
        'Invalid code': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: { style: 'currency', currency: 'ZZ9', locale: 'en-US' },
            },
          ];
        },
      },
      state: (el) => el.formatValue('revenue', -50),
    },
  ],
  'PIVO-A06-F03': [
    'Percent formatting and ratio inputs',
    "With inputScale='percent', 15 renders as 15%, not 1,500%. Percent-of-total modes always format as percent, whatever the base field format is.",
    {
      props: {
        rows: ['region'],
        columns: [],
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'average',
            format: {
              style: 'percent',
              inputScale: 'percent',
              maximumFractionDigits: 1,
              locale: 'en-US',
            },
          },
        ],
      },
      actions: {
        'Input: ratio': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'average',
              format: {
                style: 'percent',
                inputScale: 'ratio',
                maximumFractionDigits: 1,
                locale: 'en-US',
              },
            },
          ];
        },
        'Input: percent': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'average',
              format: {
                style: 'percent',
                inputScale: 'percent',
                maximumFractionDigits: 1,
                locale: 'en-US',
              },
            },
          ];
        },
        '% of grand total': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'average',
              format: {
                style: 'percent',
                inputScale: 'percent',
                maximumFractionDigits: 1,
                locale: 'en-US',
              },
              showValuesAs: { mode: 'percentOfGrandTotal' },
            },
          ];
        },
      },
      state: (el) =>
        el.formatValue('revenue', 0.0345) +
        ' | ' +
        el.formatValue('revenue', 15),
    },
  ],
  'PIVO-A06-F04': [
    'Compact notation and unit display',
    "Compact notation shortens large numbers. Each cell's tooltip shows the full-precision value in standard notation. Unit labels localize when the locale changes.",
    {
      props: {
        rows: ['region'],
        columns: [],
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: {
              notation: 'compact',
              compactDisplay: 'short',
              locale: 'en-US',
              maximumFractionDigits: 1,
            },
          },
        ],
      },
      actions: {
        'Compact long': (el: any) => {
          el.values = [
            {
              ...el.values[0],
              format: { ...el.values[0].format, compactDisplay: 'long' },
            },
          ];
        },
        'Compact short': (el: any) => {
          el.values = [
            {
              ...el.values[0],
              format: { ...el.values[0].format, compactDisplay: 'short' },
            },
          ];
        },
        'Unit: kilogram long': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: {
                style: 'unit',
                unit: 'kilogram',
                unitDisplay: 'long',
                locale: 'en-US',
              },
            },
          ];
        },
        'Unknown unit': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: { style: 'unit', unit: 'bogus', locale: 'en-US' },
            },
          ];
        },
      },
      state: (el) => el.formatValue('revenue', 1234567),
    },
  ],
  'PIVO-A06-F05': [
    'Date and time formatting for dimension members',
    'Header labels reformat instantly, and columns keep chronological order. Changing the time zone may move items across day boundaries, and the demo highlights the items that moved.',
    {
      props: {
        rows: ['orderDate'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fields: [
          {
            name: 'orderDate',
            dataType: 'date',
            groupBy: 'month',
            dateFormat: {
              options: { month: 'short', year: 'numeric' },
              locale: 'en-US',
            },
          },
        ],
      },
      actions: {
        'Short month': (el: any) => {
          el.fields = [
            {
              name: 'orderDate',
              dataType: 'date',
              groupBy: 'month',
              dateFormat: {
                options: { month: 'short', year: 'numeric' },
                locale: 'en-US',
              },
            },
          ];
        },
        'Long month': (el: any) => {
          el.fields = [
            {
              name: 'orderDate',
              dataType: 'date',
              groupBy: 'month',
              dateFormat: {
                options: { month: 'long', year: 'numeric' },
                locale: 'en-US',
              },
            },
          ];
        },
        'Group by year': (el: any) => {
          el.fields = [
            { name: 'orderDate', dataType: 'date', groupBy: 'year' },
          ];
        },
        'Tokyo zone': (el: any) => {
          el.fields = [
            {
              name: 'orderDate',
              dataType: 'date',
              groupBy: 'month',
              dateFormat: {
                options: { month: 'short', year: 'numeric' },
                locale: 'en-US',
                timeZone: 'Asia/Tokyo',
              },
            },
          ];
        },
      },
      state: (el) =>
        JSON.stringify(
          [...el.shadowRoot.querySelectorAll('tbody th')]
            .slice(0, 3)
            .map((t: any) => t.textContent.trim()),
        ),
    },
  ],
  'PIVO-A06-F06': [
    'Grid-wide locale switching',
    "All formatted output updates with the locale's decimal and group separators and date order. ar-EG shows Arabic-Indic digits by default. The field override stays pinned when the override toggle is on.",
    {
      props: {
        rows: ['region'],
        columns: [],
        locale: 'en-US',
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'average' }],
      },
      actions: {
        'en-US': (el: any) => {
          el.setLocale('en-US');
        },
        'de-DE': (el: any) => {
          el.setLocale('de-DE');
        },
        'fr-FR': (el: any) => {
          el.setLocale('fr-FR');
        },
        'ja-JP': (el: any) => {
          el.setLocale('ja-JP');
        },
        Unsupported: (el: any) => {
          el.setLocale('xx-ZZ-unknown');
        },
      },
      events: ['war-locale-change'],
      state: (el) =>
        el.resolvedLocale + ' | ' + el.formatValue('revenue', 1234.5),
    },
  ],
  'PIVO-A06-F07': [
    'Empty cell display options',
    'Intersections with no rows show the chosen noData text. Intersections with a computed 0 always show the formatted zero. Null aggregates show the nullValue text. Each empty cell gets a data attribute that identifies its kind.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        emptyCellDisplay: { noData: '·', nullValue: 'n/a' },
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'No data: dot': (el: any) => {
          el.emptyCellDisplay = { noData: '·' };
        },
        'No data: zero': (el: any) => {
          el.emptyCellDisplay = { noData: 'zero' };
        },
        'No data: dash': (el: any) => {
          el.emptyCellDisplay = { noData: '—', className: 'dim' };
        },
      },
      state: (el) =>
        el.shadowRoot.querySelectorAll('td[data-empty]').length +
        ' empty cells',
    },
  ],
  'PIVO-A06-F08': [
    'Separate formatting for subtotals and grand totals',
    "Only subtotal or grand-total cells change when their selectors change. 'Inherit' falls back to the field format. Bold styling is applied through classes, not inline styles.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'en-US',
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: { locale: 'en-US', maximumFractionDigits: 0 },
            totalFormat: {
              locale: 'en-US',
              maximumFractionDigits: 0,
              notation: 'compact',
            },
            grandTotalFormat: {
              locale: 'en-US',
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0,
            },
          },
        ],
      },
      actions: {
        'Clear total format': (el: any) => {
          el.values = el.values.map((v: any) => ({
            ...v,
            totalFormat: undefined,
            grandTotalFormat: undefined,
          }));
        },
        'Grand total class': (el: any) => {
          el.grandTotalCellClass = 'grand';
        },
      },
      state: (el) =>
        JSON.stringify([
          ...new Set(
            [...el.shadowRoot.querySelectorAll('td')].map(
              (t: any) => t.dataset.cellKind,
            ),
          ),
        ]),
    },
  ],
  'PIVO-A06-F09': [
    'Per-cell format overrides',
    'Overridden cells reformat immediately. When both overrides match a cell, the higher-priority one wins, and the demo shows which override applied via a debug badge.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'en-US',
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: { locale: 'en-US', maximumFractionDigits: 0 },
          },
        ],
      },
      actions: {
        'Highlight North row': (el: any) => {
          el.formatOverrides = [
            {
              match: { rowPath: ['North'], columnPath: ['*'] },
              format: { locale: 'en-US', minimumFractionDigits: 2 },
            },
          ];
        },
        'Predicate over 200': (el: any) => {
          el.formatOverrides = [
            {
              match: { predicate: (c: any) => c.rawValue > 200 },
              format: {
                locale: 'en-US',
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              },
            },
          ];
        },
        'No match': (el: any) => {
          el.formatOverrides = [
            { match: { rowPath: ['Nowhere'] }, format: { style: 'percent' } },
          ];
        },
        Clear: (el: any) => {
          el.formatOverrides = [];
        },
      },
      state: (el) => el.formatOverrides.length + ' overrides',
    },
  ],
  'PIVO-A06-F10': [
    'Custom value cell renderers and templates',
    'Switching renderer re-renders the visible cells. The trend renderer computes against the previous column member from the context. Scrolling reuses renderers without leaking listeners.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'en-US',
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Bold renderer': (el: any) => {
          el.cellRenderer = (c: any) => {
            const b = document.createElement('b');
            b.textContent = c.formattedValue;
            return b;
          };
        },
        'Text renderer': (el: any) => {
          el.cellRenderer = (c: any) => c.formattedValue + ' !';
        },
        'Throwing renderer': (el: any) => {
          el.cellRenderer = () => {
            throw new Error('boom');
          };
        },
        'Remove renderer': (el: any) => {
          el.cellRenderer = undefined;
        },
      },
      state: (el) =>
        el.shadowRoot.querySelectorAll('td b').length + ' custom cells',
    },
  ],
  'PIVO-A06-F11': [
    'Custom row and column header renderers',
    'Custom headers render with the chosen content. If the built-in expand icon is turned off, the renderer must call context.toggle(), and the demo shows a renderer-provided button doing so.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Row renderer': (el: any) => {
          el.rowHeaderRenderer = (c: any) =>
            '#' + c.depth + ' ' + c.member + ' (' + c.childCount + ')';
        },
        'Corner renderer': (el: any) => {
          el.cornerRenderer = (c: any) => 'Fields: ' + c.captions.join(' / ');
        },
        'Throwing renderer': (el: any) => {
          el.rowHeaderRenderer = () => {
            throw new Error('boom');
          };
        },
        Remove: (el: any) => {
          el.rowHeaderRenderer = undefined;
          el.cornerRenderer = undefined;
        },
      },
      state: (el) =>
        el.shadowRoot.querySelector('tbody th')?.textContent.trim(),
    },
  ],
  'PIVO-A06-F12': [
    'Threshold conditional rules',
    "Matching cells receive the style immediately. Top and bottom N is evaluated within the rule's scope (by default, all detail cells of the field). Disabling a rule removes its styling without deleting it.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'high',
            type: 'threshold',
            operator: 'gt',
            value: 250,
            style: { preset: 'good' },
          },
        ],
      },
      actions: {
        'Greater than 250': (el: any) => {
          el.conditionalRules = [
            {
              id: 'high',
              type: 'threshold',
              operator: 'gt',
              value: 250,
              style: { preset: 'good' },
            },
          ];
        },
        'Between 150 and 250': (el: any) => {
          el.conditionalRules = [
            {
              id: 'mid',
              type: 'threshold',
              operator: 'between',
              value: 150,
              value2: 250,
              style: { preset: 'warning' },
            },
          ];
        },
        'Between exclusive': (el: any) => {
          el.conditionalRules = [
            {
              id: 'mid',
              type: 'threshold',
              operator: 'between',
              value: 150,
              value2: 250,
              exclusive: true,
              style: { preset: 'warning' },
            },
          ];
        },
        'Top 3': (el: any) => {
          el.conditionalRules = [
            {
              id: 'top',
              type: 'threshold',
              operator: 'topN',
              n: 3,
              style: { preset: 'bad' },
            },
          ];
        },
      },
      events: ['war-rule-evaluated'],
      state: (el) =>
        JSON.stringify(el.getRuleStatus().map((r: any) => [r.id, r.matched])),
    },
  ],
  'PIVO-A06-F13': [
    'Color scale rules',
    'Cells shade continuously. Switching to three colors with the midpoint at the 50th percentile re-centers the scale. With auto-contrast on, text on dark cells turns light so it stays readable.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'scale',
            type: 'colorScale',
            min: { kind: 'min', color: '#ffffff' },
            max: { kind: 'max', color: '#2e7d32' },
            autoContrastText: true,
          },
        ],
      },
      actions: {
        'Three colours': (el: any) => {
          el.conditionalRules = [
            {
              id: 'scale',
              type: 'colorScale',
              min: { kind: 'min', color: '#d32f2f' },
              mid: { kind: 'percentile', value: 50, color: '#ffeb3b' },
              max: { kind: 'max', color: '#2e7d32' },
              autoContrastText: true,
            },
          ];
        },
        Step: (el: any) => {
          el.conditionalRules = [
            {
              id: 'scale',
              type: 'colorScale',
              interpolation: 'step',
              min: { kind: 'min', color: '#ffffff' },
              max: { kind: 'max', color: '#1565c0' },
            },
          ];
        },
        'Fixed anchors': (el: any) => {
          el.conditionalRules = [
            {
              id: 'scale',
              type: 'colorScale',
              min: { kind: 'number', value: 150, color: '#ffffff' },
              max: { kind: 'number', value: 250, color: '#1565c0' },
              autoContrastText: true,
            },
          ];
        },
      },
      state: (el) => el.getRuleStatus()[0]?.matched + ' cells coloured',
    },
  ],
  'PIVO-A06-F14': [
    'Data bar rules',
    'Positive bars grow from the axis toward the end side, and negative bars grow the other way in the negative color. Hiding the value shows bars only, while the cell still exposes the value to assistive technology.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          { id: 'bar', type: 'dataBar', positiveColor: '#1565c0' },
        ],
      },
      actions: {
        Gradient: (el: any) => {
          el.conditionalRules = [
            {
              id: 'bar',
              type: 'dataBar',
              fill: 'gradient',
              positiveColor: '#1565c0',
            },
          ];
        },
        'Hide value': (el: any) => {
          el.conditionalRules = [
            { id: 'bar', type: 'dataBar', showValue: false },
          ];
        },
        'Right to left': (el: any) => {
          el.conditionalRules = [
            { id: 'bar', type: 'dataBar', direction: 'rtl' },
          ];
        },
        'Min length 20': (el: any) => {
          el.conditionalRules = [
            { id: 'bar', type: 'dataBar', minLength: 20, maxLength: 90 },
          ];
        },
      },
      state: (el) =>
        el.shadowRoot.querySelectorAll('td.has-bar').length + ' bars',
    },
  ],
  'PIVO-A06-F15': [
    'Icon set rules',
    "Icons update as the bands change. Reverse order swaps which band gets the 'good' icon. Icon-only hides the number visually while keeping it available to screen readers.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'icons',
            type: 'iconSet',
            iconSet: 'traffic',
            bands: [
              {
                operator: 'gte',
                value: 250,
                icon: 'good',
                label: 'Within SLA',
              },
              { operator: 'gte', value: 150, icon: 'warn', label: 'At risk' },
              { operator: 'isNotEmpty', icon: 'bad', label: 'Breached' },
            ],
          },
        ],
      },
      actions: {
        'Icon only': (el: any) => {
          el.conditionalRules = [
            {
              id: 'icons',
              type: 'iconSet',
              iconSet: 'traffic',
              iconOnly: true,
              bands: [
                {
                  operator: 'gte',
                  value: 250,
                  icon: 'good',
                  label: 'Within SLA',
                },
                { operator: 'isNotEmpty', icon: 'bad', label: 'Breached' },
              ],
            },
          ];
        },
        Arrows: (el: any) => {
          el.conditionalRules = [
            {
              id: 'icons',
              type: 'iconSet',
              iconSet: 'arrows',
              bands: [
                { operator: 'gte', value: 250, icon: 'up', label: 'High' },
                { operator: 'gte', value: 150, icon: 'side', label: 'Middle' },
                { operator: 'isNotEmpty', icon: 'down', label: 'Low' },
              ],
            },
          ];
        },
        'Incomplete bands': (el: any) => {
          el.conditionalRules = [
            {
              id: 'icons',
              type: 'iconSet',
              iconSet: 'arrows',
              bands: [
                { operator: 'gte', value: 250, icon: 'up', label: 'High' },
              ],
            },
          ];
        },
      },
      state: (el) =>
        JSON.stringify(
          el.getRuleStatus().map((r: any) => [r.id, r.active, r.errors]),
        ),
    },
  ],
  'PIVO-A06-F16': [
    'Rule scope, precedence and stop-if-true',
    'Excluding totals immediately rebalances the color scale on detail cells. Per-row domains compare cells within each row only. Reordering rules changes which style wins on overlapping cells.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'low',
            type: 'threshold',
            operator: 'lt',
            value: 250,
            priority: 1,
            style: { preset: 'warning' },
          },
          {
            id: 'top',
            type: 'threshold',
            operator: 'topN',
            n: 2,
            priority: 5,
            style: { preset: 'good' },
          },
          {
            id: 'ghost',
            type: 'threshold',
            operator: 'gt',
            value: 0,
            scope: { fields: ['missing'] },
          },
        ],
      },
      actions: {
        'Stop if true on top': (el: any) => {
          el.conditionalRules = el.conditionalRules.map((r: any) =>
            r.id === 'top' ? { ...r, stopIfTrue: true } : r,
          );
        },
        'Include totals': (el: any) => {
          el.conditionalRules = el.conditionalRules.map((r: any) =>
            r.id === 'low'
              ? {
                  ...r,
                  scope: { cellKinds: ['value', 'subtotal', 'grandTotal'] },
                }
              : r,
          );
        },
        'Domain: row': (el: any) => {
          el.conditionalRules = el.conditionalRules.map((r: any) =>
            r.id === 'top' ? { ...r, scope: { domain: 'row' } } : r,
          );
        },
        Reorder: (el: any) => {
          el.reorderRules(['low']);
        },
      },
      events: ['war-rule-evaluated'],
      state: (el) =>
        JSON.stringify(
          el.getRuleStatus().map((r: any) => [r.id, r.active, r.matched]),
        ),
    },
  ],
  'PIVO-A06-F17': [
    'Conditional formatting rule editor UI',
    'The user builds a rule step by step: choose the field, the type, the parameters, the scope, and then preview it. With preview on, the grid updates as the user edits. Cancel reverts the changes, and Apply emits rulesChange. A beforeRuleChange handler can veto invalid rules and show its message inline.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'de-DE',
        ruleEditor: { enabled: true },
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'high',
            type: 'threshold',
            operator: 'gt',
            value: 250,
            style: { preset: 'good' },
          },
        ],
      },
      actions: {
        'Open rule editor': (el: any) => {
          el.openRuleEditor();
        },
        'Close rule editor': (el: any) => {
          el.closeRuleEditor();
        },
      },
      events: ['war-rules-change', 'war-before-rule-change'],
      state: (el) =>
        JSON.stringify(el.conditionalRules.map((r: any) => [r.id, r.value])),
    },
  ],
  'PIVO-A06-F18': [
    'Format and rule persistence',
    'Exported JSON round-trips exactly. With auto-save on, changes persist across a simulated reload. Importing invalid JSON shows a validation error and leaves the current state unchanged. Older versions are migrated, with a notice.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          {
            id: 'high',
            type: 'threshold',
            operator: 'gt',
            value: 250,
            style: { preset: 'good' },
          },
        ],
      },
      actions: {
        'Save state': (el: any) => {
          (window as any).__pvFormat = JSON.stringify(el.getFormatState());
        },
        'Clear rules': (el: any) => {
          el.conditionalRules = [];
        },
        'Restore state': (el: any) => {
          el.setFormatState(JSON.parse((window as any).__pvFormat ?? '{}'));
        },
        'Reject bad state': (el: any) => {
          el.setFormatState({
            version: 1,
            conditionalRules: [{ type: 'bogus' }],
          });
        },
      },
      events: ['war-format-state-error'],
      state: (el) =>
        el.conditionalRules.length +
        ' rules, version ' +
        el.getFormatState().version,
    },
  ],
  'PIVO-A06-F19': [
    'Formatted versus raw values in copy and export',
    'The preview panel shows the exact clipboard or file content. In raw-with-native-format mode, XLSX cells hold numbers with an equivalent spreadsheet number format. Rule types without a native equivalent are listed in an export report.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        locale: 'de-DE',
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: { style: 'currency', currency: 'EUR', locale: 'de-DE' },
          },
        ],
      },
      actions: {
        'CSV raw': (el: any) => {
          (window as any).__csv = el.exportToCsv({ valueMode: 'raw' }).csv;
        },
        'CSV formatted': (el: any) => {
          (window as any).__csv = el.exportToCsv({
            valueMode: 'formatted',
          }).csv;
        },
        'Sheet formats': (el: any) => {
          (window as any).__csv = JSON.stringify(
            el.exportToXlsx().columnFormats,
          );
        },
      },
      state: (el) =>
        String((window as any).__csv ?? '')
          .split('\n')
          .slice(0, 2)
          .join(' / '),
    },
  ],
  'PIVO-A06-F20': [
    'Accessible conditional formatting mode',
    "With the layer enabled, flagged cells show a pattern or icon and expose 'At risk' through aria-description. The legend lists each rule with its swatch, pattern and meaning. The simulation filters show that the flagged cells remain distinguishable.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalA11y: { enabled: true, patterns: true, announceRules: true },
        conditionalRules: [
          {
            id: 'high',
            type: 'threshold',
            operator: 'gt',
            value: 250,
            description: 'Above the target of 250',
            style: { preset: 'good' },
          },
        ],
      },
      actions: {
        'Show legend': (el: any) => {
          el.showRuleLegend();
        },
        'Hide legend': (el: any) => {
          el.hideRuleLegend();
        },
        'Patterns off': (el: any) => {
          el.conditionalA11y = { ...el.conditionalA11y, patterns: false };
        },
      },
      state: (el) =>
        el.shadowRoot
          .querySelector('td[data-rules]')
          ?.getAttribute('aria-description') ?? '',
    },
  ],
  'PIVO-A06-F21': [
    'High-performance formatting and rule evaluation at scale',
    'The diagnostics panel shows formatter cache hit rate, rule stats recompute time and per-frame formatting time. With the cache off, the measured cost rises visibly. Rule edits recompute only the affected scopes.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        locale: 'en-US',
        formatting: { cacheSize: 16, diagnostics: true },
        values: [
          {
            field: 'revenue',
            id: 'revenue',
            aggregate: 'sum',
            format: { locale: 'en-US', maximumFractionDigits: 1 },
          },
        ],
        conditionalRules: [
          {
            id: 'top',
            type: 'threshold',
            operator: 'topN',
            n: 3,
            style: { preset: 'good' },
          },
        ],
      },
      actions: {
        'Invalidate caches': (el: any) => {
          el.invalidateFormatting();
        },
        'Approximate stats': (el: any) => {
          el.conditionalRules = [
            {
              id: 'top',
              type: 'threshold',
              operator: 'topN',
              n: 3,
              statsMode: 'approximate',
              style: { preset: 'good' },
            },
          ];
        },
      },
      events: ['war-formatting-stats'],
      state: (el) => JSON.stringify(el.getFormattingStats()),
    },
  ],
};
