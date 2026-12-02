// Raw input, nothing else: mouse position, clicks, and keys pressed.
// main.js decides what a click or a key means.
export function createInput(canvas) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    clicks: [],
    keys: [],
  };

  function pos(event) {
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / r.width;
    const sy = canvas.height / r.height;
    return { x: (event.clientX - r.left) * sx, y: (event.clientY - r.top) * sy };
  }

  canvas.addEventListener("mousemove", (event) => {
    const p = pos(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener("mouseleave", () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener("click", (event) => {
    input.clicks.push(pos(event));
  });
  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
    if (!event.repeat) input.keys.push(event.key.toLowerCase());
  });
  return input;
}
