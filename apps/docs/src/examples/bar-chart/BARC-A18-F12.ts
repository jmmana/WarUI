import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F12',
  title: 'Message catalogs',
  description: 'Exact locale, language, then English.',
  expectedBehavior: 'The toggle reads in Portuguese.',
  code: "  tableToggle: true, locale: 'pt-BR', catalogs: { pt: { showTable: 'Mostrar tabela', hideTable: 'Ocultar tabela' } },",
  props: {
    tableToggle: true,
    locale: 'pt-BR',
    catalogs: {
      pt: { showTable: 'Mostrar tabela', hideTable: 'Ocultar tabela' },
    },
  },
});
