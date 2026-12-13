/**
 * PDF standard security handler, revision 4 (AES-128, `/CFM /AESV2`).
 * Passwords stay in the closure of one export call: they are never logged, put in events or stored.
 */

export interface PdfPermissions {
  readonly print?: boolean;
  readonly copy?: boolean;
  readonly modify?: boolean;
  readonly annotate?: boolean;
}

export interface PdfSecurityOptions {
  readonly userPassword?: string;
  /** Empty or missing: a random owner password is generated and discarded. */
  readonly ownerPassword?: string;
  /** Every flag defaults to allowed. */
  readonly permissions?: PdfPermissions;
}

export interface PdfEncryption {
  /** The `/Encrypt` dictionary body. */
  readonly dictionary: string;
  /** Hex of the first `/ID` string the file must carry. */
  readonly idHex: string;
  readonly permissionBits: number;
  readonly warnings: readonly string[];
  /** Encrypts the bytes of one stream or string of object `number`. */
  encrypt(number: number, data: Uint8Array): Uint8Array;
}

const PAD = Uint8Array.from([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0x00, 0x4e, 0x56, 0xff,
  0xfa, 0x01, 0x08, 0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f, 0x0c,
  0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

// ------------------------------------------------------------- MD5

const K = Array.from(
  { length: 64 },
  (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0,
);
const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];

export function md5(input: Uint8Array): Uint8Array {
  const length = input.length;
  const padded = new Uint8Array((((length + 8) >> 6) << 6) + 64);
  padded.set(input);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, (length << 3) >>> 0, true);
  view.setUint32(padded.length - 4, Math.floor(length / 2 ** 29), true);
  let a0 = 0x67452301,
    b0 = 0xefcdab89,
    c0 = 0x98badcfe,
    d0 = 0x10325476;
  for (let offset = 0; offset < padded.length; offset += 64) {
    let a = a0,
      b = b0,
      c = c0,
      d = d0;
    for (let i = 0; i < 64; i++) {
      let f: number;
      let g: number;
      if (i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      } else if (i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }
      const sum = (a + f + K[i]! + view.getUint32(offset + g * 4, true)) >>> 0;
      const rot = S[(i >> 4) * 4 + (i % 4)]!;
      a = d;
      d = c;
      c = b;
      b = (b + (((sum << rot) | (sum >>> (32 - rot))) >>> 0)) >>> 0;
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }
  const out = new Uint8Array(16);
  const o = new DataView(out.buffer);
  [a0, b0, c0, d0].forEach((v, i) => o.setUint32(i * 4, v, true));
  return out;
}

// ------------------------------------------------------------- RC4 (key material only)

export function rc4(key: Uint8Array, data: Uint8Array): Uint8Array {
  const s = Uint8Array.from({ length: 256 }, (_, i) => i);
  for (let i = 0, j = 0; i < 256; i++) {
    j = (j + s[i]! + key[i % key.length]!) & 255;
    [s[i], s[j]] = [s[j]!, s[i]!];
  }
  const out = new Uint8Array(data.length);
  for (let n = 0, i = 0, j = 0; n < data.length; n++) {
    i = (i + 1) & 255;
    j = (j + s[i]!) & 255;
    [s[i], s[j]] = [s[j]!, s[i]!];
    out[n] = data[n]! ^ s[(s[i]! + s[j]!) & 255]!;
  }
  return out;
}

// ------------------------------------------------------------- AES-128 CBC

const SBOX = (() => {
  const box = new Uint8Array(256);
  let p = 1,
    q = 1;
  do {
    p = p ^ ((p << 1) & 255) ^ (p & 0x80 ? 0x1b : 0);
    q ^= q << 1;
    q ^= q << 2;
    q ^= q << 4;
    q &= 255;
    if (q & 0x80) q ^= 0x09;
    const x =
      q ^
      ((q << 1) | (q >> 7)) ^
      ((q << 2) | (q >> 6)) ^
      ((q << 3) | (q >> 5)) ^
      ((q << 4) | (q >> 4));
    box[p] = (x ^ 0x63) & 255;
  } while (p !== 1);
  box[0] = 0x63;
  return box;
})();

const xtime = (v: number) => ((v << 1) ^ (v & 0x80 ? 0x1b : 0)) & 255;

function expandKey(key: Uint8Array): Uint8Array {
  const w = new Uint8Array(176);
  w.set(key);
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let t = [w[i - 4]!, w[i - 3]!, w[i - 2]!, w[i - 1]!];
    if (i % 16 === 0) {
      t = [SBOX[t[1]!]! ^ rcon, SBOX[t[2]!]!, SBOX[t[3]!]!, SBOX[t[0]!]!];
      rcon = xtime(rcon);
    }
    for (let k = 0; k < 4; k++) w[i + k] = w[i - 16 + k]! ^ t[k]!;
  }
  return w;
}

function encryptBlock(block: Uint8Array, w: Uint8Array): Uint8Array {
  const s = Uint8Array.from(block);
  const add = (round: number) => {
    for (let i = 0; i < 16; i++) s[i] = s[i]! ^ w[round * 16 + i]!;
  };
  add(0);
  for (let round = 1; round <= 10; round++) {
    for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]!]!;
    const t = Uint8Array.from(s);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) s[c * 4 + r] = t[((c + r) % 4) * 4 + r]!;
    if (round < 10) {
      for (let c = 0; c < 4; c++) {
        const [a, b, d, e] = [
          s[c * 4]!,
          s[c * 4 + 1]!,
          s[c * 4 + 2]!,
          s[c * 4 + 3]!,
        ];
        s[c * 4] = xtime(a) ^ (xtime(b) ^ b) ^ d ^ e;
        s[c * 4 + 1] = a ^ xtime(b) ^ (xtime(d) ^ d) ^ e;
        s[c * 4 + 2] = a ^ b ^ xtime(d) ^ (xtime(e) ^ e);
        s[c * 4 + 3] = xtime(a) ^ a ^ b ^ d ^ xtime(e);
      }
    }
    add(round);
  }
  return s;
}

/** AES-128-CBC with PKCS#7 padding; the 16-byte IV is written first, as PDF requires. */
export function aes128cbc(
  key: Uint8Array,
  iv: Uint8Array,
  data: Uint8Array,
): Uint8Array {
  const w = expandKey(key);
  const padLength = 16 - (data.length % 16);
  const plain = new Uint8Array(data.length + padLength).fill(padLength);
  plain.set(data);
  const out = new Uint8Array(16 + plain.length);
  out.set(iv);
  let prev = iv;
  for (let offset = 0; offset < plain.length; offset += 16) {
    const block = plain.slice(offset, offset + 16).map((v, i) => v ^ prev[i]!);
    prev = encryptBlock(block, w);
    out.set(prev, 16 + offset);
  }
  return out;
}

// ------------------------------------------------------------- handler

const latin1 = (text: string) =>
  Uint8Array.from(text, (c) => c.charCodeAt(0) & 255);
const hex = (bytes: Uint8Array) =>
  [...bytes]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const padPassword = (password: string) =>
  concat(latin1(password), PAD).slice(0, 32);

/** The `/P` value. Bits: 3 print, 4 modify, 5 copy, 6 annotate; reserved bits set. */
export function permissionBits(permissions: PdfPermissions = {}): number {
  let p = 0xfffff0c0 | 0;
  if (permissions.print !== false) p |= (1 << 2) | (1 << 11);
  if (permissions.modify !== false) p |= (1 << 3) | (1 << 10);
  if (permissions.copy !== false) p |= (1 << 4) | (1 << 9);
  if (permissions.annotate !== false) p |= 1 << 5;
  return p | 0;
}

export function passwordWarnings(options: PdfSecurityOptions): string[] {
  const out: string[] = [];
  for (const [name, value] of [
    ['user', options.userPassword],
    ['owner', options.ownerPassword],
  ] as const)
    if (value && value.length < 6) out.push(`pdf-weak-${name}-password`);
  return out;
}

export function createPdfEncryption(
  options: PdfSecurityOptions,
  seed?: Uint8Array,
): PdfEncryption {
  const random = (n: number) =>
    seed?.slice(0, n) ?? crypto.getRandomValues(new Uint8Array(n));
  const user = options.userPassword ?? '';
  const owner = options.ownerPassword ? options.ownerPassword : hex(random(16));
  const p = permissionBits(options.permissions);
  const id = random(16);
  const warnings = passwordWarnings(options);
  // Algorithm 3: the owner entry.
  let ownerKey = md5(padPassword(owner));
  for (let i = 0; i < 50; i++) ownerKey = md5(ownerKey.slice(0, 16));
  ownerKey = ownerKey.slice(0, 16);
  let o = rc4(ownerKey, padPassword(user));
  for (let i = 1; i <= 19; i++)
    o = rc4(
      ownerKey.map((b) => b ^ i),
      o,
    );
  // Algorithm 2: the file key.
  const pBytes = new Uint8Array(4);
  new DataView(pBytes.buffer).setInt32(0, p, true);
  let key = md5(concat(padPassword(user), o, pBytes, id));
  for (let i = 0; i < 50; i++) key = md5(key.slice(0, 16));
  key = key.slice(0, 16);
  // Algorithm 5: the user entry.
  let u = rc4(key, md5(concat(PAD, id)));
  for (let i = 1; i <= 19; i++)
    u = rc4(
      key.map((b) => b ^ i),
      u,
    );
  u = concat(u, new Uint8Array(16));
  return {
    idHex: hex(id),
    permissionBits: p,
    warnings,
    dictionary: `<< /Filter /Standard /V 4 /R 4 /Length 128 /CF << /StdCF << /CFM /AESV2 /AuthEvent /DocOpen /Length 16 >> >> /StmF /StdCF /StrF /StdCF /O <${hex(o)}> /U <${hex(u)}> /P ${p} >>`,
    encrypt(number, data) {
      const objectKey = md5(
        concat(
          key,
          Uint8Array.of(
            number & 255,
            (number >> 8) & 255,
            (number >> 16) & 255,
            0,
            0,
          ),
          latin1('sAlT'),
        ),
      ).slice(0, 16);
      return aes128cbc(
        objectKey,
        seed ? new Uint8Array(16) : crypto.getRandomValues(new Uint8Array(16)),
        data,
      );
    },
  };
}
