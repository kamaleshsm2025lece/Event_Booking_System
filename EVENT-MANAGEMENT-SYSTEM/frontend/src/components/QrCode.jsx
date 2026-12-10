const SIZE = 21;
const ECC_CODEWORDS = 7;
const DATA_CODEWORDS = 19;

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let value = 1;
  for (let index = 0; index < 255; index += 1) {
    EXP[index] = value;
    LOG[value] = index;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let index = 255; index < 512; index += 1) EXP[index] = EXP[index - 255];
}

function multiply(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }

function appendBits(bits, value, count) {
  for (let index = count - 1; index >= 0; index -= 1) bits.push((value >>> index) & 1);
}

function makeCodewords(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 17) throw new Error("Booking reference is too long for the ticket QR code.");
  const bits = [];
  appendBits(bits, 0b0100, 4);
  appendBits(bits, bytes.length, 8);
  bytes.forEach((byte) => appendBits(bits, byte, 8));
  appendBits(bits, 0, Math.min(4, DATA_CODEWORDS * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let index = 0; index < bits.length; index += 8) {
    data.push(bits.slice(index, index + 8).reduce((result, bit) => (result << 1) | bit, 0));
  }
  for (let pad = 0; data.length < DATA_CODEWORDS; pad += 1) data.push(pad % 2 ? 0x11 : 0xec);

  let generator = [1];
  for (let degree = 0; degree < ECC_CODEWORDS; degree += 1) {
    const next = Array(generator.length + 1).fill(0);
    generator.forEach((coefficient, index) => {
      next[index] ^= coefficient;
      next[index + 1] ^= multiply(coefficient, EXP[degree]);
    });
    generator = next;
  }
  const remainder = Array(ECC_CODEWORDS).fill(0);
  data.forEach((byte) => {
    const factor = byte ^ remainder.shift();
    remainder.push(0);
    for (let index = 0; index < ECC_CODEWORDS; index += 1) remainder[index] ^= multiply(generator[index + 1], factor);
  });
  return [...data, ...remainder];
}

function makeMatrix(text) {
  const matrix = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const set = (x, y, dark) => { if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) matrix[y][x] = dark; };

  function finder(left, top) {
    for (let dy = -1; dy <= 7; dy += 1) for (let dx = -1; dx <= 7; dx += 1) {
      const distance = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      set(left + dx, top + dy, distance !== 2 && distance !== 4);
    }
  }
  finder(0, 0); finder(SIZE - 7, 0); finder(0, SIZE - 7);
  for (let index = 8; index < SIZE - 8; index += 1) {
    set(index, 6, index % 2 === 0);
    set(6, index, index % 2 === 0);
  }

  let format = 0b01 << 3;
  let remainder = format;
  for (let index = 0; index < 10; index += 1) remainder = (remainder << 1) ^ (((remainder >>> 9) & 1) * 0x537);
  const formatBits = ((format << 10) | remainder) ^ 0x5412;
  const bit = (index) => ((formatBits >>> index) & 1) !== 0;
  for (let index = 0; index <= 5; index += 1) set(8, index, bit(index));
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let index = 9; index < 15; index += 1) set(14 - index, 8, bit(index));
  for (let index = 0; index < 8; index += 1) set(SIZE - 1 - index, 8, bit(index));
  for (let index = 8; index < 15; index += 1) set(8, SIZE - 15 + index, bit(index));
  set(8, SIZE - 8, true);

  const codewords = makeCodewords(text);
  const dataBits = codewords.flatMap((byte) => Array.from({ length: 8 }, (_, index) => (byte >>> (7 - index)) & 1));
  let bitIndex = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vertical = 0; vertical < SIZE; vertical += 1) {
      const y = ((right + 1) & 2) === 0 ? SIZE - 1 - vertical : vertical;
      for (let offset = 0; offset < 2; offset += 1) {
        const x = right - offset;
        if (matrix[y][x] !== null) continue;
        const rawBit = bitIndex < dataBits.length ? dataBits[bitIndex] : 0;
        set(x, y, Boolean(rawBit ^ ((x + y) % 2 === 0 ? 1 : 0)));
        bitIndex += 1;
      }
    }
  }
  return matrix;
}

export default function QrCode({ value, size = 172 }) {
  const matrix = makeMatrix(value);
  const cells = [];
  matrix.forEach((row, y) => row.forEach((dark, x) => { if (dark) cells.push(`M${x + 4},${y + 4}h1v1h-1z`); }));
  return <svg className="qr-code" width={size} height={size} viewBox="0 0 29 29" role="img" aria-label={`QR code for ${value}`} shapeRendering="crispEdges"><rect width="29" height="29" rx="1.2" fill="#fff" /><path d={cells.join("")} fill="#13172a" /></svg>;
}
