import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarCalendarField } from '../../date-fields/calendar-field.js';
import type { DateFieldInput, DateFieldProblem } from '../../date-fields/field-types.js';

/**
 * One date, typed in the order of the language or chosen from a calendar. The
 * value is plain ISO text, `YYYY-MM-DD`, with no time zone. The calendar loads
 * on the first opening. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-date-picker
 *
 * @csspart label - The visible label.
 * @csspart control - Box around the input and the button.
 * @csspart input - Text input.
 * @csspart toggle - Button that opens the calendar.
 * @csspart message - Validation or loading message.
 * @csspart dialog - The calendar dialog.
 * @csspart grid - Month grid.
 * @csspart day - One day.
 * @csspart footer - Today, clear and close buttons.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value.
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the calendar.
 */
export class WarDatePicker extends WarCalendarField {
  static override features = defineFeatures({
    popup: {
      props: { open: false },
      load: () => import('./features/popup.js'),
    },
  });

  protected override get fields(): DateFieldInput[] {
    return [
      {
        key: 'value',
        label: this.text('Date'),
        text: this.formatDate(this.value),
        placeholder: this.placeholder || this.dateHint,
      },
    ];
  }

  protected override get popupLabel(): string {
    return this.text('ChooseDate');
  }

  protected override readText(_key: DateFieldInput['key'], text: string): string | undefined {
    if (text === '') return '';
    return this.parseDate(text) || undefined;
  }

  protected override findProblem(): DateFieldProblem | undefined {
    return this.findDateProblem(this.value);
  }
}

defineWarElement('date-picker', WarDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-date-picker': WarDatePicker;
  }
}
