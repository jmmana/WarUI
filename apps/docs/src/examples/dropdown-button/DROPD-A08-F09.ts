import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F09',
  'Data adapters',
  'adapter turns records of your API into menu entries.',
  {
    setup: ({ d }) => {
      d.items = undefined;
      d.adapter = (raw) => {
        const user = raw as {
          userId: number;
          fullName: string;
          admin: boolean;
        };
        return {
          id: String(user.userId),
          label: user.fullName,
          ...(user.admin ? { badge: 'admin' } : {}),
        };
      };
      d.rawItems = [
        { userId: 7, fullName: 'Ana Ruiz', admin: true },
        { userId: 9, fullName: 'Luis Peña', admin: false },
      ];
    },
    code: "d.items = undefined;\nd.adapter = (raw) => {\n  const user = raw as { userId: number; fullName: string; admin: boolean };\n  return { id: String(user.userId), label: user.fullName, ...(user.admin ? { badge: 'admin' } : {}) };\n};\nd.rawItems = [{ userId: 7, fullName: 'Ana Ruiz', admin: true }, { userId: 9, fullName: 'Luis Peña', admin: false }];",
  },
);
