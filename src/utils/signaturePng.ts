type Point = { x: number; y: number };

function setPixel(
  pixels: Uint8Array,
  width: number,
  height: number,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= width || yi >= height) return;
  const i = (yi * width + xi) * 4;
  pixels[i] = r;
  pixels[i + 1] = g;
  pixels[i + 2] = b;
  pixels[i + 3] = 255;
}

function drawDisc(
  pixels: Uint8Array,
  width: number,
  height: number,
  x: number,
  y: number,
  radius: number,
  r: number,
  g: number,
  b: number,
) {
  const rad = Math.max(1, radius);
  const rad2 = rad * rad;
  const x0 = Math.floor(x - rad);
  const x1 = Math.ceil(x + rad);
  const y0 = Math.floor(y - rad);
  const y1 = Math.ceil(y + rad);
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const dx = px - x;
      const dy = py - y;
      if (dx * dx + dy * dy <= rad2) {
        setPixel(pixels, width, height, px, py, r, g, b);
      }
    }
  }
}

function drawStroke(
  pixels: Uint8Array,
  width: number,
  height: number,
  points: Point[],
  scaleX: number,
  scaleY: number,
  thickness: number,
) {
  if (points.length === 0) return;
  const r = 7;
  const g = 50;
  const b = 79;

  for (let i = 0; i < points.length; i++) {
    const x = points[i].x * scaleX;
    const y = points[i].y * scaleY;
    drawDisc(pixels, width, height, x, y, thickness, r, g, b);
    if (i === 0) continue;
    const x0 = points[i - 1].x * scaleX;
    const y0 = points[i - 1].y * scaleY;
    const dist = Math.hypot(x - x0, y - y0);
    const steps = Math.max(1, Math.ceil(dist));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      drawDisc(pixels, width, height, x0 + (x - x0) * t, y0 + (y - y0) * t, thickness, r, g, b);
    }
  }
}

function crcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = crcTable();

function crc32(buf: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u32(n: number) {
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
}

function chunk(type: string, data: Uint8Array) {
  const typeBytes = new Uint8Array(type.split('').map((ch) => ch.charCodeAt(0)));
  const len = u32(data.length);
  const crcInput = new Uint8Array(typeBytes.length + data.length);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, typeBytes.length);
  const crc = u32(crc32(crcInput));
  const out = new Uint8Array(4 + 4 + data.length + 4);
  out.set(len, 0);
  out.set(typeBytes, 4);
  out.set(data, 8);
  out.set(crc, 8 + data.length);
  return out;
}

/** DEFLATE stored blocks + zlib wrapper (no external deps). */
function zlibStore(data: Uint8Array) {
  const blocks: number[] = [0x78, 0x01];
  let offset = 0;
  while (offset < data.length) {
    const size = Math.min(65535, data.length - offset);
    const isLast = offset + size >= data.length ? 1 : 0;
    blocks.push(isLast);
    blocks.push(size & 0xff, (size >> 8) & 0xff);
    blocks.push(~size & 0xff, (~size >> 8) & 0xff);
    for (let i = 0; i < size; i++) blocks.push(data[offset + i]);
    offset += size;
  }

  let adlerA = 1;
  let adlerB = 0;
  for (let i = 0; i < data.length; i++) {
    adlerA = (adlerA + data[i]) % 65521;
    adlerB = (adlerB + adlerA) % 65521;
  }
  const adler = ((adlerB << 16) | adlerA) >>> 0;
  blocks.push(...u32(adler));
  return new Uint8Array(blocks);
}

function encodePng(rgba: Uint8Array, width: number, height: number) {
  const stride = width * 4;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    raw.set(rgba.subarray(y * stride, (y + 1) * stride), rowStart + 1);
  }

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array([
    ...u32(width),
    ...u32(height),
    8,
    6,
    0,
    0,
    0,
  ]);
  const ihdrChunk = chunk('IHDR', ihdr);
  const idatChunk = chunk('IDAT', zlibStore(raw));
  const iendChunk = chunk('IEND', new Uint8Array());

  const png = new Uint8Array(
    signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length,
  );
  let o = 0;
  png.set(signature, o);
  o += signature.length;
  png.set(ihdrChunk, o);
  o += ihdrChunk.length;
  png.set(idatChunk, o);
  o += idatChunk.length;
  png.set(iendChunk, o);

  let binary = '';
  for (let i = 0; i < png.length; i++) {
    binary += String.fromCharCode(png[i]);
  }
  return `data:image/png;base64,${globalThis.btoa(binary)}`;
}

/** Rasteriza trazos de firma a PNG (compatible con Image y expo-print). */
export function strokesToPngDataUri(
  strokes: Point[][],
  sourceWidth: number,
  sourceHeight: number,
) {
  const maxW = 360;
  const maxH = 160;
  const width = Math.max(1, Math.min(maxW, Math.round(sourceWidth)));
  const height = Math.max(1, Math.min(maxH, Math.round(sourceHeight)));
  const scaleX = width / Math.max(1, sourceWidth);
  const scaleY = height / Math.max(1, sourceHeight);
  const thickness = Math.max(2, Math.round(2.5 * Math.min(scaleX, scaleY) * 1.4));

  const pixels = new Uint8Array(width * height * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 255;
    pixels[i + 1] = 255;
    pixels[i + 2] = 255;
    pixels[i + 3] = 255;
  }

  for (const stroke of strokes) {
    drawStroke(pixels, width, height, stroke, scaleX, scaleY, thickness);
  }

  return encodePng(pixels, width, height);
}
