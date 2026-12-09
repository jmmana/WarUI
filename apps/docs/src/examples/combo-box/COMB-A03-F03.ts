import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F03',
  'Observable / Stream Provider',
  'The data source returns an object with subscribe, like an Observable; results arrive after 400 ms and unsubscribing cancels them.',
  [],
  {
    setup(box) {
      box.dataSource = ({ query }) => ({
        subscribe({ next }) {
          const timer = setTimeout(
            () =>
              next(
                countries.filter((name) =>
                  name.toLowerCase().includes(query.toLowerCase()),
                ),
              ),
            400,
          );
          return () => clearTimeout(timer);
        },
      });
    },
  },
);
