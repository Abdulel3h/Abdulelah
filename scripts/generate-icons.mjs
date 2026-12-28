#!/usr/bin/env node
/**
 * Render the site's icons from public/favicon.svg, the mark whose line runs
 * off the edge of its tile:
 *
 *   public/favicon.ico            16, 32 and 48
 *   public/apple-touch-icon.png   180, square: the phone rounds it
 *
 *   node scripts/generate-icons.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const folder = path.join(process.cwd(), "public");
const svg = readFileSync(path.join(folder, "favicon.svg"), "utf8");
const browser = await chromium.launch({ channel: "chrome" });
const tab = await browser.newPage();

async function draw(size, source) {
  await tab.setViewportSize({ width: size, height: size });
  await tab.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${source}`);

  return tab.screenshot({ type: "png", omitBackground: true });
}

const sizes = [16, 32, 48];
const images = [];

for (const size of sizes) images.push(await draw(size, svg));

// An .ico is a small directory followed by the pictures themselves.
const header = Buffer.alloc(6 + 16 * sizes.length);
let offset = header.length;

header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
sizes.forEach((size, index) => {
  const entry = 6 + 16 * index;

  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images[index].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[index].length;
});

writeFileSync(path.join(folder, "favicon.ico"), Buffer.concat([header, ...images]));
writeFileSync(path.join(folder, "apple-touch-icon.png"), await draw(180, svg.replace(' rx="14"', "")));
await browser.close();
