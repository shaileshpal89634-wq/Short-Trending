import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Pure-Node PNG encoder (RGBA 8-bit)
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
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
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const chunkData = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(chunkData), 0);
  return Buffer.concat([lenBuf, chunkData, crcBuf]);
}

function createPNG(width, height, getPixelRGBA) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  const scanlineLength = 1 + width * 4;
  const rawData = Buffer.alloc(scanlineLength * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * scanlineLength;
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixelRGBA(x, y, width, height);
      const pxOffset = rowOffset + 1 + x * 4;
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData, { level: 6 });
  return Buffer.concat([
    signature,
    ihdrChunk,
    makeChunk('IDAT', compressedData),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function drawEmblemPixel(nx, ny) {
  const dx = nx - 0.5;
  const dy = ny - 0.5;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Outer pink-to-violet gradient badge
  let r = Math.floor(20 + nx * 55);
  let g = Math.floor(6 + ny * 14);
  let b = Math.floor(42 + (1 - nx) * 55 + ny * 40);

  const diag = (nx + (1 - ny)) / 2;
  r = Math.min(255, Math.floor(r + diag * 75));
  b = Math.min(255, Math.floor(b + diag * 65));

  // Neon radial glow around center play triangle
  if (dist < 0.34) {
    const factor = (0.34 - dist) / 0.34;
    r = Math.min(255, Math.floor(r * (1 - factor * 0.85) + 255 * factor * 0.85));
    g = Math.min(255, Math.floor(g * (1 - factor * 0.7) + 22 * factor * 0.7));
    b = Math.min(255, Math.floor(b * (1 - factor * 0.7) + 127 * factor * 0.7));
  }

  // Stylized White Play Triangle in center
  const px = (nx - 0.41) / 0.24;
  const py = (ny - 0.34) / 0.32;
  if (px >= 0 && px <= 1 && py >= 0 && py <= 1) {
    const triWidthAtPy = 1 - Math.abs(py - 0.5) * 2;
    if (px <= triWidthAtPy) {
      return [255, 255, 255, 255];
    }
  }

  // Subtle horizontal speed streaks on left of triangle
  if (nx >= 0.22 && nx <= 0.36) {
    if (
      (ny >= 0.41 && ny <= 0.435) ||
      (ny >= 0.485 && ny <= 0.515 && nx >= 0.18) ||
      (ny >= 0.565 && ny <= 0.59 && nx >= 0.24)
    ) {
      return [255, 80, 175, 255];
    }
  }

  return [r, g, b, 255];
}

function renderLauncherIcon(x, y, w, h, shape = 'square') {
  const nx = x / w;
  const ny = y / h;
  const dx = nx - 0.5;
  const dy = ny - 0.5;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (shape === 'round') {
    if (dist > 0.49) return [0, 0, 0, 0];
    if (dist > 0.472) return [255, 22, 127, 255];
  } else if (shape === 'square') {
    const rCorner = 0.22;
    const qx = Math.max(0, Math.abs(dx) - (0.5 - rCorner));
    const qy = Math.max(0, Math.abs(dy) - (0.5 - rCorner));
    const cornerDist = Math.sqrt(qx * qx + qy * qy);
    if (cornerDist > rCorner) return [0, 0, 0, 0];
    if (cornerDist > rCorner - 0.02 || Math.abs(dx) > 0.48 || Math.abs(dy) > 0.48) {
      return [255, 22, 127, 255];
    }
  } else if (shape === 'foreground') {
    // Adaptive foreground: transparent outside 66% safe zone, centered emblem inside
    if (dist > 0.34) return [0, 0, 0, 0];
    if (dist > 0.322) return [255, 22, 127, 255];
    const scaledX = 0.5 + dx / 0.72;
    const scaledY = 0.5 + dy / 0.72;
    return drawEmblemPixel(scaledX, scaledY);
  }

  return drawEmblemPixel(nx, ny);
}

function renderSplashScreen(x, y, w, h) {
  const minDim = Math.min(w, h);
  const emblemSize = minDim * 0.28;
  const dx = (x - w / 2) / emblemSize;
  const dy = (y - h / 2) / emblemSize;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Deep AMOLED background #07030e with soft radial glow
  let r = 7;
  let g = 3;
  let b = 14;

  const bgGlow = Math.max(0, 1 - dist / 1.45);
  r = Math.min(255, Math.floor(r + bgGlow * 45));
  g = Math.min(255, Math.floor(g + bgGlow * 8));
  b = Math.min(255, Math.floor(b + bgGlow * 55));

  // Centered rounded badge
  const nx = dx + 0.5;
  const ny = dy + 0.5;
  if (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 0.5) {
    const rCorner = 0.24;
    const qx = Math.max(0, Math.abs(dx) - (0.5 - rCorner));
    const qy = Math.max(0, Math.abs(dy) - (0.5 - rCorner));
    const cornerDist = Math.sqrt(qx * qx + qy * qy);
    if (cornerDist <= rCorner) {
      if (cornerDist > rCorner - 0.025) {
        return [255, 22, 127, 255];
      }
      return drawEmblemPixel(nx, ny);
    }
  }

  return [r, g, b, 255];
}

const androidResDir = path.join(process.cwd(), 'android', 'app', 'src', 'main', 'res');

const mipmapDensities = [
  { folder: 'mipmap-mdpi', launcher: 48, foreground: 108 },
  { folder: 'mipmap-hdpi', launcher: 72, foreground: 162 },
  { folder: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
  { folder: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
  { folder: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 },
];

console.log('Generating Android mipmap launcher icons...');
for (const d of mipmapDensities) {
  const dir = path.join(androidResDir, d.folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'ic_launcher.png'),
    createPNG(d.launcher, d.launcher, (x, y, w, h) => renderLauncherIcon(x, y, w, h, 'square'))
  );
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_round.png'),
    createPNG(d.launcher, d.launcher, (x, y, w, h) => renderLauncherIcon(x, y, w, h, 'round'))
  );
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_foreground.png'),
    createPNG(d.foreground, d.foreground, (x, y, w, h) =>
      renderLauncherIcon(x, y, w, h, 'foreground')
    )
  );
}

const splashTargets = [
  { folder: 'drawable', w: 480, h: 800 },
  { folder: 'drawable-port-mdpi', w: 320, h: 480 },
  { folder: 'drawable-port-hdpi', w: 480, h: 800 },
  { folder: 'drawable-port-xhdpi', w: 720, h: 1280 },
  { folder: 'drawable-port-xxhdpi', w: 960, h: 1600 },
  { folder: 'drawable-port-xxxhdpi', w: 1280, h: 1920 },
  { folder: 'drawable-land-mdpi', w: 480, h: 320 },
  { folder: 'drawable-land-hdpi', w: 800, h: 480 },
  { folder: 'drawable-land-xhdpi', w: 1280, h: 720 },
  { folder: 'drawable-land-xxhdpi', w: 1600, h: 960 },
  { folder: 'drawable-land-xxxhdpi', w: 1920, h: 1280 },
];

console.log('Generating Android splash screens...');
for (const s of splashTargets) {
  const dir = path.join(androidResDir, s.folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'splash.png'),
    createPNG(s.w, s.h, renderSplashScreen)
  );
}

console.log('Android app icons & splash screens generated cleanly.');
