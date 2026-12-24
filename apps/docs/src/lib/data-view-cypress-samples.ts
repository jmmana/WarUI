/** One step of a sample spec: the line of the spec and the command it runs. */
export interface CypressStep {
  command: string;
  parameters: readonly unknown[];
  code: string;
}

export const CYPRESS_SPECS: Readonly<Record<string, readonly CypressStep[]>> = {
  'sort and select': [
    {
      command: 'dataViewSortBy',
      parameters: ['price', 'desc'],
      code: "cy.dataViewSortBy('price', 'desc')",
    },
    {
      command: 'dataViewSelectRows',
      parameters: [[2]],
      code: 'cy.dataViewSelectRows([2])',
    },
    { command: 'dataViewRow', parameters: [2], code: 'cy.dataViewRow(2)' },
  ],
  filter: [
    {
      command: 'dataViewFilter',
      parameters: ['Apple'],
      code: "cy.dataViewFilter('Apple')",
    },
    {
      command: 'dataViewRowByName',
      parameters: ['Apple'],
      code: "cy.dataViewRowByName('Apple')",
    },
  ],
};
