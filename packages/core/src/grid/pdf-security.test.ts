import { createDecipheriv, createHash } from 'node:crypto';
import { createPdf } from './pdf-export.js';
import { describe, expect, it } from 'vitest';
import {
  aes128cbc,
  createPdfEncryption,
  md5,
  passwordWarnings,
  permissionBits,
  rc4,
} from './pdf-security.js';

const bytes = (text: string) => new TextEncoder().encode(text);

describe('GRID-A20-F54 PDF security primitives', () => {
  it('matches reference MD5, AES-128-CBC and RC4 results', () => {
    expect(Buffer.from(md5(bytes('abc'))).toString('hex')).toBe(
      createHash('md5').update('abc').digest('hex'),
    );
    const long = new Uint8Array(1000).map((_, i) => i * 7);
    expect(Buffer.from(md5(long)).toString('hex')).toBe(
      createHash('md5').update(long).digest('hex'),
    );
    const key = Uint8Array.from({ length: 16 }, (_, i) => i);
    const iv = new Uint8Array(16).fill(9);
    for (const length of [0, 5, 16, 33]) {
      const data = Uint8Array.from({ length }, (_, i) => i * 3);
      const out = aes128cbc(key, iv, data);
      const decipher = createDecipheriv('aes-128-cbc', key, out.slice(0, 16));
      const plain = Buffer.concat([
        decipher.update(out.slice(16)),
        decipher.final(),
      ]);
      expect([...plain]).toEqual([...data]);
    }
    expect([...rc4(bytes('Key'), bytes('Plaintext'))]).toEqual([
      0xbb, 0xf3, 0x16, 0xe8, 0xd9, 0x40, 0xaf, 0x0a, 0xd3,
    ]);
  });
  it('writes the permission flags and clears denied ones', () => {
    expect(permissionBits({ print: false }) & (1 << 2)).toBe(0);
    expect(permissionBits({ copy: false }) & (1 << 4)).toBe(0);
    expect(permissionBits({ modify: false }) & (1 << 3)).toBe(0);
    expect(permissionBits({ annotate: false }) & (1 << 5)).toBe(0);
    expect(permissionBits() & ((1 << 2) | (1 << 3) | (1 << 4) | (1 << 5))).toBe(
      60,
    );
  });
  it('builds the encryption dictionary, never contains passwords and warns on weak ones', () => {
    const enc = createPdfEncryption(
      { userPassword: 'open-sesame', ownerPassword: '' },
      new Uint8Array(16).fill(1),
    );
    expect(enc.dictionary).toMatch(/\/Filter \/Standard \/V 4 \/R 4/u);
    expect(enc.dictionary).toMatch(/\/O <[0-9A-F]{64}> \/U <[0-9A-F]{64}>/u);
    expect(enc.dictionary).not.toContain('open-sesame');
    expect(passwordWarnings({ userPassword: 'abc' })).toEqual([
      'pdf-weak-user-password',
    ]);
    const out = enc.encrypt(5, bytes('hello'));
    expect(out.length).toBe(32);
  });
  it('derives different keys per user password', () => {
    const a = createPdfEncryption(
      { userPassword: 'one-one' },
      new Uint8Array(16),
    );
    const b = createPdfEncryption(
      { userPassword: 'two-two' },
      new Uint8Array(16),
    );
    expect(a.dictionary).not.toBe(b.dictionary);
  });
});

describe('GRID-A20-F54 encrypted PDF export', () => {
  const table = {
    columns: [{ id: 'a', label: 'Name', align: 'start' as const }],
    header: { rows: [['Name']], merges: [], mode: 'merge' as const },
    rows: [{ kind: 'leaf' as const, level: 0, text: ['Ada Lovelace'] }],
    locale: 'en-US',
    title: 'Secret',
  };
  const latin1 = (b: Uint8Array) => new TextDecoder('latin1').decode(b);

  it('requires the user password: the file key from that password decrypts the page content', () => {
    const logs: string[] = [];
    const pdf = createPdf(
      table,
      {
        security: {
          userPassword: 'open-sesame',
          ownerPassword: 'owner-pass',
          permissions: { copy: false },
        },
      },
      { warn: (c) => logs.push(c) },
    );
    expect(logs).toEqual([]);
    const text = latin1(pdf.bytes);
    expect(text).toMatch(/\/Encrypt \d+ 0 R/u);
    expect(text).not.toContain('Ada Lovelace');
    expect(text).not.toContain('open-sesame');
    expect(text).not.toContain('owner-pass');
    const dict = /\/Filter \/Standard[^\n]*/u.exec(text)![0];
    const hexOf = (key: string) =>
      Buffer.from(
        new RegExp(`/${key} <([0-9A-F]+)>`, 'u').exec(dict)![1]!,
        'hex',
      );
    const o = hexOf('O');
    const p = Number(/\/P (-?\d+)/u.exec(dict)![1]);
    expect(p & (1 << 4)).toBe(0);
    const id = Buffer.from(/\/ID \[<([0-9A-F]+)>/u.exec(text)![1]!, 'hex');
    const padded = Buffer.concat([
      Buffer.from('open-sesame'),
      Buffer.from([
        0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0, 0x4e, 0x56,
        0xff, 0xfa, 1, 8, 0x2e, 0x2e, 0, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f,
        0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
      ]),
    ]).subarray(0, 32);
    const pBytes = Buffer.alloc(4);
    pBytes.writeInt32LE(p);
    let key = createHash('md5')
      .update(Buffer.concat([padded, o, pBytes, id]))
      .digest();
    for (let i = 0; i < 50; i++)
      key = createHash('md5').update(key.subarray(0, 16)).digest();
    key = key.subarray(0, 16);
    // Object 4 is the first page content stream.
    const marker = text.indexOf('4 0 obj');
    const start = text.indexOf('stream\n', marker) + 7;
    const length = Number(
      /\/Length (\d+)/u.exec(text.slice(marker, start))![1],
    );
    const data = Buffer.from(pdf.bytes.subarray(start, start + length));
    const objectKey = createHash('md5')
      .update(
        Buffer.concat([key, Buffer.from([4, 0, 0, 0, 0]), Buffer.from('sAlT')]),
      )
      .digest()
      .subarray(0, 16);
    const decipher = createDecipheriv(
      'aes-128-cbc',
      objectKey,
      data.subarray(0, 16),
    );
    const plain = Buffer.concat([
      decipher.update(data.subarray(16)),
      decipher.final(),
    ]).toString('latin1');
    expect(plain).toContain('BT');
  });

  it('leaves the file readable when no security is set and warns about weak passwords', () => {
    expect(latin1(createPdf(table).bytes)).not.toContain('/Encrypt');
    const logs: string[] = [];
    createPdf(
      table,
      { security: { userPassword: 'abc' } },
      { warn: (c) => logs.push(c) },
    );
    expect(logs).toEqual(['pdf-weak-user-password']);
  });
});
