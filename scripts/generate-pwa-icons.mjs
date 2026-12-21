import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/icons", { recursive: true });

const logo = "public/logo.jpg";
await sharp(logo).resize(192, 192, { fit: "cover" }).png().toFile("public/icons/icon-192.png");
await sharp(logo).resize(512, 512, { fit: "cover" }).png().toFile("public/icons/icon-512.png");
await sharp(logo).resize(180, 180, { fit: "cover" }).png().toFile("public/icons/apple-touch-icon.png");

const maskable = await sharp(logo).resize(410, 410, { fit: "cover" }).png().toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: "#07090d" },
})
  .composite([{ input: maskable, gravity: "center" }])
  .png()
  .toFile("public/icons/icon-maskable-512.png");

console.log("PWA icons generated in public/icons/");
