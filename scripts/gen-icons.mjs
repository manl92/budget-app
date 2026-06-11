// One-time icon generation: navy rounded square with a lime vault-arch mark.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const svg = (size, radius) => `
<svg width="${size}" height="${size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="${radius}" fill="#10101c"/>
  <circle cx="256" cy="256" r="158" fill="#a3d635"/>
  <path d="M186 352v-86a70 70 0 0 1 140 0v86z" fill="#10101c"/>
  <rect x="170" y="344" width="172" height="22" rx="11" fill="#10101c"/>
</svg>`;

mkdirSync("public", { recursive: true });

await sharp(Buffer.from(svg(512, 110))).png().toFile("public/icon-512.png");
await sharp(Buffer.from(svg(192, 42))).resize(192, 192).png().toFile("public/icon-192.png");
// apple-touch-icon: no transparency, square-ish corners (iOS masks it)
await sharp(Buffer.from(svg(180, 0))).resize(180, 180).png().toFile("src/app/apple-icon.png");

console.log("icons written");
