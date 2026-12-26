const SOFT_WIDTH = 360;
const SOFT_RADIUS = 3;

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function blurRow(
  pixels: Uint8ClampedArray,
  start: number,
  step: number,
  count: number,
) {
  const last = count - 1;
  const size = SOFT_RADIUS * 2 + 1;
  for (let channel = 0; channel < 3; channel += 1) {
    const line = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      line[index] = pixels[start + index * step + channel];
    }
    let sum = 0;
    for (let offset = -SOFT_RADIUS; offset <= SOFT_RADIUS; offset += 1) {
      sum += line[Math.min(last, Math.max(0, offset))];
    }
    for (let index = 0; index < count; index += 1) {
      pixels[start + index * step + channel] = sum / size;
      sum +=
        line[Math.min(last, index + SOFT_RADIUS + 1)] -
        line[Math.max(0, index - SOFT_RADIUS)];
    }
  }
}

function soften(source: HTMLCanvasElement) {
  let current = source;
  while (current.width > SOFT_WIDTH * 2) {
    const half = createCanvas(current.width / 2, current.height / 2);
    half.getContext("2d")?.drawImage(current, 0, 0, half.width, half.height);
    current = half;
  }
  const scale = Math.min(1, SOFT_WIDTH / current.width);
  const soft = createCanvas(current.width * scale, current.height * scale);
  const context = soft.getContext("2d");
  if (!context) return soft;
  const { width, height } = soft;
  context.drawImage(current, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  for (let pass = 0; pass < 3; pass += 1) {
    for (let y = 0; y < height; y += 1) {
      blurRow(image.data, y * width * 4, 4, width);
    }
    for (let x = 0; x < width; x += 1) {
      blurRow(image.data, x * 4, width * 4, height);
    }
  }
  context.putImageData(image, 0, 0);
  return soft;
}

/**
 * 화면에 보이는 배경 사진을 object-fit: cover와 같은 위치로 그리고,
 * 그 위에 테마의 막을 덮는다. 유리 안쪽에 쓸 흐린 그림도 함께 만든다.
 */
export async function drawLensBackdrop(
  image: HTMLImageElement,
  pixelRatio: number,
) {
  await image.decode();
  const width = image.clientWidth;
  const height = image.clientHeight;
  const sharp = createCanvas(width * pixelRatio, height * pixelRatio);
  const context = sharp.getContext("2d");
  if (!context) return null;

  const styles = getComputedStyle(image);
  const [alignX, alignY] = styles.objectPosition
    .split(" ")
    .map((value) => parseFloat(value) / 100);
  const scale = Math.max(
    sharp.width / image.naturalWidth,
    sharp.height / image.naturalHeight,
  );
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (sharp.width - drawnWidth) * alignX,
    (sharp.height - drawnHeight) * alignY,
    drawnWidth,
    drawnHeight,
  );
  context.fillStyle = resolveColor("--photo-scrim");
  context.fillRect(0, 0, sharp.width, sharp.height);
  return { sharp, soft: soften(sharp), width, height };
}

function resolveColor(name: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

/** 색 CSS 변수를 0에서 1 사이의 RGB로 읽는다. */
export function readColor(name: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return [0.5, 0.5, 0.5];
  context.fillStyle = resolveColor(name);
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return [red / 255, green / 255, blue / 255];
}
