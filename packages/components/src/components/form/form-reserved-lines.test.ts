import { afterEach, describe, expect, it } from 'vitest';
import {
  createMounted,
  getLines,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<label>Name <input name="name" id="name"></label>
  <label>Mail <input name="mail" id="mail"></label>`;
const req = { rules: { required: true } };
const sleep = (ms = 20) => new Promise((done) => setTimeout(done, ms));

afterEach(() => (document.body.innerHTML = ''));

describe('FORM-A05-F03 reserved lines go when nothing needs them', () => {
  const reserved = () => document.querySelectorAll('[data-war-reserve]');
  const mount = async () => {
    const form = await createMounted(
      { fields: { name: req, mail: req }, reserveErrorSpace: true },
      MARKUP,
    );
    await sleep();
    return form;
  };

  it('takes them out when the option is turned off', async () => {
    const form = await mount();
    await form.validate();
    await updateSettled();
    form.reserveErrorSpace = false;
    await sleep();
    expect(reserved()).toHaveLength(0);
    expect(getLines()).toHaveLength(2);
    await form.reset();
    await sleep();
    expect(document.querySelectorAll('[data-war-error]')).toHaveLength(0);
    form.reserveErrorSpace = true;
    await sleep();
    expect(reserved()).toHaveLength(2);
  });

  it('takes out the line of a field that left the form', async () => {
    await createMounted(
      { fields: { name: req, mail: req }, reserveErrorSpace: true },
      `<input name="name" id="name"><input name="mail" id="mail">`,
    );
    await sleep();
    document.querySelector('#mail')!.remove();
    await sleep();
    expect(reserved()).toHaveLength(1);
  });
});
