import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/generate-pwa-icons.mjs <source-image>");
  process.exit(1);
}

const appDir = path.join(process.cwd(), "src", "app");
const publicIcons = path.join(process.cwd(), "public", "icons");
const publicPwa = path.join(process.cwd(), "public", "pwa");

fs.mkdirSync(publicIcons, { recursive: true });
fs.mkdirSync(publicPwa, { recursive: true });

async function square(size, outPath) {
  await sharp(input)
    .resize(size, size, { fit: "cover", position: "centre" })
    .png()
    .toFile(outPath);
}

await sharp(input).jpeg({ quality: 92 }).toFile(path.join(publicPwa, "home-screen-bg.jpg"));

const logo512 = await sharp(input)
  .resize(520, 520, { fit: "cover", position: "centre" })
  .png()
  .toBuffer();

await sharp({
  create: {
    width: 1200,
    height: 630,
    channels: 3,
    background: { r: 244, g: 169, b: 197 },
  },
})
  .composite([{ input: logo512, gravity: "centre" }])
  .jpeg({ quality: 90 })
  .toFile(path.join(process.cwd(), "public", "og-share.jpg"));

await square(512, path.join(publicIcons, "icon-512.png"));
await square(192, path.join(publicIcons, "icon-192.png"));
await square(512, path.join(appDir, "icon.png"));
await square(180, path.join(appDir, "apple-icon.png"));

console.log("PWA + OG: public/icons, og-share.jpg, src/app icons, public/pwa/home-screen-bg.jpg");