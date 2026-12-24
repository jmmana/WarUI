import { dataviewExample } from '../../lib/data-view-example.js';
import { createToggle, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

const TAMPERED = {
  v: 1,
  sort: [{ field: 'salary', direction: 'desc' }],
  filters: {
    search: 'Employee',
    facets: {},
    expression: { field: 'salary', operator: 'greaterThan', value: 90000 },
  },
  page: { page: 1, pageSize: 100000 },
};

export default dataviewExample({
  id: 'DATA-A12-F22',
  title: 'Shareable Links and Untrusted State Validation',
  expected:
    'The compressed link is shorter. The tampered link keeps only its valid parts: nothing sorts or filters by the salary, the page size is lowered and a notice says so. In strict mode nothing of it applies.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, getEmployees(80));
    element.rowColumns = element.rowColumns.map((column) =>
      column.field === 'salary' ? { ...column, hidden: true } : column,
    );
    element.paging = { pageSize: 10 };
    const compress = createToggle(element, 'Compress', true);
    const strict = createToggle(element, 'Strict mode');
    const notice = element.ownerDocument.createElement('p');
    notice.setAttribute('role', 'status');
    element.before(notice);
    const connect = () => {
      element.stateOptions = {
        validation: {
          allowedColumns: ['id', 'name', 'team'],
          maxPageSize: 50,
          strict: strict.checked,
        },
      };
    };
    connect();
    strict.addEventListener('change', connect);
    element.addEventListener('war-state-rejected', (event) => {
      const { reasons } = (event as CustomEvent<{ reasons: string[] }>).detail;
      notice.textContent = `Parts of the link could not be applied: ${reasons.join('; ')}.`;
    });
    button('Generate link', async () => {
      const link = await element.getShareLink({ compress: compress.checked });
      const said = `${link.length} characters`;
      void navigator.clipboard?.writeText(link).then(
        () => log(`Link copied, ${said}`),
        () => log(`${said}: ${link}`),
      );
    });
    button('Load tampered link', () => {
      notice.textContent = '';
      void element.applyShareLink(`https://example.test/?view=j.${btoa(JSON.stringify(TAMPERED)).replaceAll('=', '')}`);
    });
  },
});
