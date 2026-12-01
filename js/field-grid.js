import { hash } from "./math.js";

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load field image: ${url}`));
    img.src = url;
  });
}

function readPixels(img) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

// Loads a landscape's two grid images: each cell's color, and its kind
// (stored as the gray value by tools/make_grid.py).
export async function loadFieldGrid(colorsUrl, kindsUrl) {
  const [image, kindsImage] = await Promise.all([loadImage(colorsUrl), loadImage(kindsUrl)]);
  const { width: cols, height: rows, data } = readPixels(image);
  const kindData = readPixels(kindsImage);
  if (kindData.width !== cols || kindData.height !== rows) {
    throw new Error("Field color and kind grids must be the same size");
  }

  const count = cols * rows;
  const colors = new Array(count);
  const kinds = new Uint8Array(count);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    colors[i] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    kinds[i] = kindData.data[i * 4];
    seeds[i] = hash(i + 1);
  }
  return { cols, rows, colors, kinds, seeds, image };
}
