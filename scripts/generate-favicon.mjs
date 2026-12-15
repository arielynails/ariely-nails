import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/generate-favicon.mjs <source.png>");
  process.exit(1);
}

const appDir = path.join(process.cwd(), "src", "app");

function keyBlack(r, g, b) {
  const max = Math.max(r, g, b);
  if (max < 42) return 0;
  if (max < 72) return Math.min(255, Math.floor((max - 42) * 8));
  return 255;
}

const { data, info } = await sharp(input)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const pixels = Buffer.from(data);

for (let i = 0; i < width * height; i++) {
  const o = i * channels;
  const a = keyBlack(pixels[o], pixels[o + 1], pixels[o + 2]);
  pixels[o + 3] = Math.min(pixels[o + 3], a);
}

const transparent = await sharp(pixels, { raw: { width, height, channels: 4 } })
  .png()
  .toBuffer();

const icon512 = await sharp(transparent)
  .trim()
  .resize(512, 512, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

fs.mkdirSync(appDir, { recursive: true });
await sharp(icon512).png().toFile(path.join(appDir, "icon.png"));
await sharp(icon512)
  .resize(180, 180, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toFile(path.join(appDir, "apple-icon.png"));

const oldIco = path.join(appDir, "favicon.ico");
if (fs.existsSync(oldIco)) fs.unlinkSync(oldIco);

console.log("Wrote src/app/icon.png and apple-icon.png (fundo transparente).");