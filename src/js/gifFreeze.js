export function createGifFreezer(imgEl) {
  const wrap = imgEl.parentElement;
  if (!wrap) throw new Error("GIF must have a parent wrapper.");

  // ensuring that thattt wrapper can position overlay
  const prevPos = getComputedStyle(wrap).position;
  if (prevPos === "static") wrap.style.position = "relative";

  const canvas = document.createElement("canvas");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "none";
  canvas.style.pointerEvents = "none";

  wrap.appendChild(canvas);

  function freeze() {
    // draw current visible frame
    const rect = imgEl.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // drawImage uses current frame of animated image at that moment
    try {
      ctx.drawImage(imgEl, 0, 0, w, h);
      canvas.style.display = "block";
      imgEl.style.visibility = "hidden";
    } catch {
      // if draw fails for any reason, just hide nothing
    }
  }

  function unfreeze() {
    canvas.style.display = "none";
    imgEl.style.visibility = "visible";
  }

  return { freeze, unfreeze };
}
