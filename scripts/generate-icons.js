const sharp = require("sharp");
const path = require("path");

const OUT_DIR = path.join(__dirname, "..", "public", "icons");

const STANDARD_SIZES = [72, 96, 128, 144, 152, 192, 384, 512];
const MASKABLE_SIZES = [192, 512];

async function main() {
  const standardSvg = path.join(__dirname, "icon-source.svg");
  const maskableSvg = path.join(__dirname, "icon-source-maskable.svg");

  for (const size of STANDARD_SIZES) {
    await sharp(standardSvg, { density: 384 })
      .resize(size, size)
      .png()
      .toFile(path.join(OUT_DIR, `icon-${size}.png`));
    console.log(`icon-${size}.png`);
  }

  for (const size of MASKABLE_SIZES) {
    await sharp(maskableSvg, { density: 384 })
      .resize(size, size)
      .png()
      .toFile(path.join(OUT_DIR, `maskable-${size}.png`));
    console.log(`maskable-${size}.png`);
  }

  // Apple touch icon (no transparency expected, 180x180)
  await sharp(standardSvg, { density: 384 })
    .resize(180, 180)
    .png()
    .toFile(path.join(OUT_DIR, "apple-touch-icon.png"));
  console.log("apple-touch-icon.png");

  // Favicon
  await sharp(standardSvg, { density: 384 })
    .resize(32, 32)
    .png()
    .toFile(path.join(__dirname, "..", "app", "icon.png"));
  console.log("app/icon.png");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
