/** English texts of the date and time popups; they load with them. */
export const enPopup = {
  datePickersSelectedDate: '{date}, selected',
  datePickersClear: 'Clear',
  datePickersToday: 'Today',
  datePickersClose: 'Close',
  datePickersPreviousMonth: 'Previous month',
  datePickersNextMonth: 'Next month',
  datePickersMonth: 'Month',
  datePickersYear: 'Year',
  datePickersPresets: 'Quick ranges',
  datePickersTimes: 'Times',
  datePickersHelp: 'Arrow keys move, Enter chooses, Escape closes.',
  datePickersChooseStart: 'Choose the start date.',
  datePickersChooseEnd: 'Start {date}. Choose the end date.',
  datePickersRangeChosen: '{start} to {end}',
  datePickersDays: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# day', other: '# days' },
  },
};
