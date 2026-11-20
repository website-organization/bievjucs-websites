export function panoramaImageBackground(image: HTMLImageElement): void {
  const update = (): void => {
    if (!image.naturalWidth || !image.naturalHeight) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = false;
    let weight = 0;
    let brightness = 0;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const alpha = pixels[offset + 3] ?? 0;
      if (alpha < 255) transparent = true;
      if (alpha < 32) continue;
      const red = pixels[offset] ?? 0;
      const green = pixels[offset + 1] ?? 0;
      const blue = pixels[offset + 2] ?? 0;
      brightness += ((0.2126 * red + 0.7152 * green + 0.0722 * blue) * alpha) / 255;
      weight += alpha;
    }
    if (transparent && weight) image.style.backgroundColor = brightness / weight > 0.45 ? "#10212b" : "#fff";
  };
  image.addEventListener("load", update);
  if (image.complete) update();
}
