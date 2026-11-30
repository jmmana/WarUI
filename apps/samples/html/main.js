import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { showSubmission } from '../form.js';

const root = document.querySelector('#sample');
root.innerHTML = `
  <form>
    <war-button type="submit" name="action" value="save">Save</war-button>
    <war-button loading>Saving</war-button>
    <war-button icon-only label="More options"><span aria-hidden="true">⋯</span></war-button>
    <output aria-label="Submitted value"></output>
  </form>
`;
root.querySelector('form').addEventListener('submit', showSubmission);
