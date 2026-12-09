# Currency column type (GRID-A07-F05)

`createCurrencyColumn({ type: 'currency', currency, currencyField, currencyDisplay,
currencySign, locale, minorUnits })` formats amounts with `Intl.NumberFormat`.
The code is fixed (`currency`, any case) or read per row from `currencyField`;
a fixed code wins. Fraction digits default to the ISO 4217 minor units of each
row's currency (JPY 0, EUR 2, KWD 3). `currencyDisplay` is `symbol`, `code`,
`name` or `narrowSymbol`; `currencySign: 'accounting'` shows negatives in
parentheses.

An invalid or missing code never throws: the raw number is shown with a warning
icon (`icon`, render it `aria-hidden`) and one warning is reported through
`onWarning`.

## Minor units

With `minorUnits: true` stored values are integers (for example cents).
`minorToDecimal(value, exponent)` converts them to an exact decimal string with
BigInt arithmetic, so there is no floating-point drift (`5` with exponent 2 is
`0.05`). The exponent is the currency's ISO digits. Non-integer numbers round
half away from zero; non-integer strings are invalid.

## Sorting

`compare` sorts by the raw stored amount. **A mixed-currency column sorts by raw
amount and does not convert between currencies**: 125000 JPY sorts after 99 USD.
Empty and invalid values sort last.

## Accessibility

`getDisplay().label` and the `aria-label` written by `renderCell` use the name
form ("12.00 euros"), so ambiguous symbols such as `$` are disambiguated.
