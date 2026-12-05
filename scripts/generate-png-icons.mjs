import fs from 'fs';
import zlib from 'zlib';

// Minimal pure-Node PNG writer (RGBA 8-bit)
function createPNG(width, height, getPixelRGBA) {
  // CRC32 table
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii');
    const len = data.length;
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(len, 0);

    const chunkData = Buffer.concat([typeBuf, data]);
    const crcVal = crc32(chunkData);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crcVal, 0);

    return Buffer.concat([lenBuf, chunkData, crcBuf]);
  }

  // Header: 8 bytes
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0; // compression deflate
  ihdrData[11] = 0; // filter none
  ihdrData[12] = 0; // no interlace
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // Raw scanlines with filter byte 0
  const scanlineLength = 1 + width * 4;
  const rawData = Buffer.alloc(scanlineLength * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * scanlineLength;
    rawData[rowOffset] = 0; // filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixelRGBA(x, y, width, height);
      const pxOffset = rowOffset + 1 + x * 4;
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function renderRemixIcon(x, y, w, h) {
  const nx = x / w;
  const ny = y / h;
  const cx = 0.5;
  const cy = 0.5;
  const dx = nx - cx;
  const dy = ny - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Rounded rectangle outer mask (corner radius ~ 22%)
  const rCorner = 0.22;
  const qx = Math.max(0, Math.abs(dx) - (0.5 - rCorner));
  const qy = Math.max(0, Math.abs(dy) - (0.5 - rCorner));
  const cornerDist = Math.sqrt(qx * qx + qy * qy);
  if (cornerDist > rCorner) {
    return [0, 0, 0, 0]; // outside rounded rect
  }

  // Border ring
  if (cornerDist > rCorner - 0.018 || Math.abs(dx) > 0.482 || Math.abs(dy) > 0.482) {
    return [255, 22, 127, 255]; // pink border
  }

  // Base background: deep dark purple gradient
  let r = Math.floor(12 + nx * 40 + (1 - ny) * 20);
  let g = Math.floor(4 + ny * 10);
  let b = Math.floor(28 + (1 - nx) * 30 + ny * 40);

  // Diagonal gradient glow from top-left to bottom-right
  const diag = (nx + (1 - ny)) / 2;
  r = Math.min(255, Math.floor(r + diag * 60));
  b = Math.min(255, Math.floor(b + diag * 50));

  // Center Flame & Play icon region
  // Triangle play mark in center (nx from 0.42 to 0.62, ny from 0.38 to 0.62)
  const px = (nx - 0.42) / 0.22;
  const py = (ny - 0.36) / 0.28;
  if (px >= 0 && px <= 1 && py >= 0 && py <= 1) {
    // Play triangle
    const triWidthAtPy = 1 - Math.abs(py - 0.5) * 2;
    if (px <= triWidthAtPy) {
      return [255, 255, 255, 255]; // white play symbol
    }
  }

  // Outer radial flame glow
  if (dist < 0.28) {
    const factor = (0.28 - dist) / 0.28;
    r = Math.min(255, Math.floor(r * (1 - factor) + 255 * factor));
    g = Math.min(255, Math.floor(g * (1 - factor) + (factor > 0.5 ? 180 : 30) * factor));
    b = Math.min(255, Math.floor(b * (1 - factor) + 120 * factor));
  }

  return [r, g, b, 255];
}

console.log('Generating PNG icons...');
const icon192 = createPNG(192, 192, renderRemixIcon);
const icon512 = createPNG(512, 512, renderRemixIcon);

fs.writeFileSync('public/pwa-192x192.png', icon192);
fs.writeFileSync('public/icon-192.png', icon192);
fs.writeFileSync('public/apple-touch-icon.png', icon192);

fs.writeFileSync('public/pwa-512x512.png', icon512);
fs.writeFileSync('public/icon-512.png', icon512);
fs.writeFileSync('public/pwa-maskable-512x512.png', icon512);

console.log('Icons generated successfully in public/');
