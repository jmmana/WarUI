# Languages

Every WarUI element ships its own English texts and nothing else. Other
languages are an explicit import, so an app in English downloads no
translations.

To show Spanish texts, import the locale once, before the first element
renders. The import is synchronous, so the first render is already in Spanish:

```ts
// Spanish for every element:
import '@warlockcode/warui/locales/es';

// Or only for the elements you use:
import '@warlockcode/warui/components/text-box/locales/es';
```

A component's locale module also registers the texts of the elements it
contains. The language comes from the `lang` attribute of the element or the
page, as before. Spanish (`es`) is the only built-in language besides English
today; any later one follows the same paths.

## Formatting

`@warlockcode/warui-core` writes values as each locale expects them; each helper also has its own subpath under `i18n/`, such as `i18n/format-list`. All of these take the locale and the options of the matching `Intl` object, so any of them can be overridden.

| Function                                            | Writes                                                            |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| `formatNumber(value, locale, options)`              | numbers; `numberingSystem` changes the digits                     |
| `formatCurrency(value, currency, locale, options)`  | money, from an ISO 4217 code                                      |
| `formatPercent(ratio, locale, options)`             | percentages                                                       |
| `formatCompactNumber(value, locale, options)`       | `{ text, exact }`: show the first, give screen readers the second |
| `formatDate(date, locale, options)`                 | dates, in `options.timeZone`; `""` if invalid                     |
| `formatTime(date, locale, options)`                 | times; `hourCycle` overrides the clock; `""` if invalid           |
| `formatRelativeTime(amount, unit, locale, options)` | "in 2 days", in the unit you give                                 |
| `formatTimeDistance(date, locale, options)`         | the same, choosing the unit                                       |
| `formatList(items, locale, options)`                | "A, B and C"                                                      |
| `formatUnit(value, unit, locale, options)`          | "5 km"                                                            |
| `compareText(a, b, locale, options)`                | the order of two texts, for `Array.sort`                          |

Set `lang` and `dir` on the element that shows the result, so that screen readers pronounce it in its language. A live example of each is on the [formatting page](/components/i18n/).
