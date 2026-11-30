import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import sharp from "sharp";
import { passUrl } from "./qr";

/** Where the QR goes on src/assets/access-card.jpg (1600 x 915), measured from the designer's PDF. */
const BOX = { left: 1314, top: 56, size: 224 };

let card: Promise<Buffer> | undefined;

/** The printed-style access card with this guest's QR in the top-right box, as a JPEG. */
export async function accessCardJpeg(token: string) {
  card ??= readFile(path.join(process.cwd(), "src/assets/access-card.jpg"));
  const qr = await QRCode.toBuffer(passUrl(token), {
    type: "png",
    errorCorrectionLevel: "L",
    margin: 2,
    width: BOX.size,
    color: { dark: "#000000", light: "#FFFFFF" },
  });
  const fitted = await sharp(qr).resize(BOX.size, BOX.size, { kernel: "nearest" }).png().toBuffer();
  return sharp(await card)
    .composite([{ input: fitted, left: BOX.left, top: BOX.top }])
    .jpeg({ quality: 88 })
    .toBuffer();
}
