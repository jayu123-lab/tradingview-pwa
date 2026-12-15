import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');
mkdirSync(publicDir, { recursive: true });

const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function makeIcon(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  const setPixel = (x, y, r, g, b) => {
    const row = y * (size * 3 + 1) + 1 + x * 3;
    raw[row] = r; raw[row + 1] = g; raw[row + 2] = b;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) setPixel(x, y, 10, 10, 15);
  }
  // Candlestick chart motif
  const accent = [0, 212, 170];
  const red = [255, 95, 87];
  const cx = size / 2;
  const baseY = size * 0.72;
  const barW = Math.max(3, Math.floor(size / 22));
  for (let i = 0; i < 5; i++) {
    const x0 = Math.floor(size * 0.18 + i * (size * 0.16));
    const up = i % 2 === 0;
    const top = Math.floor(baseY - size * (up ? 0.22 + i * 0.03 : 0.12));
    const bottom = Math.floor(baseY + size * (up ? 0.06 : 0.16));
    const color = up ? accent : red;
    for (let y = top; y <= bottom; y++) {
      for (let w = -1; w <= 1; w++) setPixel(x0 + w, y, ...color);
    }
    const bodyTop = Math.floor(baseY - size * 0.12);
    for (let y = bodyTop; y < bodyTop + Math.floor(size * 0.1); y++) {
      for (let x = x0 - barW; x <= x0 + barW; x++) setPixel(x, y, ...color);
    }
  }
  // Baseline
  for (let x = Math.floor(size * 0.12); x < size * 0.88; x++) {
    for (let w = 0; w < 2; w++) setPixel(x, Math.floor(baseY + size * 0.06) + w, 62, 62, 82);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type RGB
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(join(publicDir, `icon-${size}.png`), png);
  console.log(`icon-${size}.png: ${png.length} bytes`);
}

makeIcon(192);
makeIcon(512);
