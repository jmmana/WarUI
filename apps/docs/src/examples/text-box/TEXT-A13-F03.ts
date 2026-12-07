import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F03',
  'React wrapper: controlled and uncontrolled',
  'Pass value with onValueChange to control the field, or defaultValue to let it keep its own text.',
  {
    attributes: [['default-value', 'Guest']],
    react:
      'const [name, setName] = useState(\'Ada\');\n<WarTextBox label="Name" value={name} onValueChange={(e) => setName(e.detail.value)} />\n<WarTextBox label="Nickname" defaultValue="Guest" />',
  },
);
