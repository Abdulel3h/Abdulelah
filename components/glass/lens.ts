/**
 * Glass that bends what is behind it. The rim of each control is a lens: a
 * displacement map as wide as the control itself, fed to an SVG filter inside
 * `backdrop-filter`. Only Chromium can bend a backdrop, so everywhere else the
 * stylesheet's blur stands on its own.
 */

const BEVEL = 22;
const PULL = 74;
const SVG = "http://www.w3.org/2000/svg";

let defs: SVGSVGElement | null = null;
const made: Record<string, true> = {};

export function canBend() {
  if (typeof window === "undefined") return false;

  const chromium = "chrome" in window && !/iP(hone|ad|od)/.test(navigator.userAgent);

  return (
    chromium &&
    CSS.supports("backdrop-filter", "url(#a)") &&
    !window.matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more)").matches
  );
}

/** Red and green hold how far each pixel is pushed towards the centre. */
function map(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) return null;

  const image = context.createImageData(width, height);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = x - Math.max(radius, Math.min(width - radius, x));
      const dy = y - Math.max(radius, Math.min(height - radius, y));
      const reach = Math.hypot(dx, dy);
      const depth = radius - reach;
      const push = depth < 0 || depth > BEVEL ? 0 : (1 - depth / BEVEL) ** 2.2;
      const at = (y * width + x) * 4;

      image.data[at] = 128 - (dx / (reach || 1)) * push * 127;
      image.data[at + 1] = 128 - (dy / (reach || 1)) * push * 127;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);

  return canvas.toDataURL();
}

/** Fits a lens to the element's current size and turns it on. */
export function bend(element: HTMLElement) {
  const width = Math.round(element.offsetWidth);
  const height = Math.round(element.offsetHeight);

  if (width < 20 || height < 20) return;

  const radius = Math.min(Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, height / 2, width / 2);
  const id = `lens-${width}-${height}-${Math.round(radius)}`;

  if (!made[id]) {
    const href = map(width, height, radius);

    if (!href) return;

    if (!defs) {
      defs = document.createElementNS(SVG, "svg");
      defs.setAttribute("width", "0");
      defs.setAttribute("height", "0");
      defs.setAttribute("aria-hidden", "true");
      defs.style.position = "absolute";
      document.body.append(defs);
    }

    defs.insertAdjacentHTML(
      "beforeend",
      `<filter id="${id}" x="0" y="0" width="${width}" height="${height}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${href}" x="0" y="0" width="${width}" height="${height}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${PULL}" xChannelSelector="R" yChannelSelector="G"/></filter>`
    );
    made[id] = true;
  }

  element.style.setProperty("--lens", `url(#${id})`);
  element.dataset.lens = "";
}
