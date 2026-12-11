import type { Example } from '../../lib/examples.js';
import { calendarPickerParse, calendarPickerFormat } from '@warlockcode/warui';

const source = "import { calendarPickerParse, calendarPickerFormat } from '@warlockcode/warui';\nconst date = calendarPickerParse('04/03/2026', 'dd/MM/yyyy');\nconsole.log(date && calendarPickerFormat(date, 'yyyy-MM-dd'));";

export default {
  featureId: "CALE-A07-F18",
  title: "Typed Input Parsing",
  description: "Parses and formats dates in a token format.",
  expectedBehavior: "Impossible dates such as 31/02 are rejected.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPickerParse",
      description: "Parses text to a date or null.",
      type: "(text, format?) => Date | null",
    },
    {
      kind: 'Function',
      name: "calendarPickerFormat",
      description: "Formats a date with yyyy, yy, MM, dd.",
      type: "(date, format?) => string",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
    const run = () => {
      const date = calendarPickerParse('04/03/2026', 'dd/MM/yyyy');
      out.textContent = JSON.stringify(date && calendarPickerFormat(date, 'yyyy-MM-dd'));
    };
    run();
    target.append(out);
  },
} satisfies Example;
