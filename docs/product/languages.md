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
