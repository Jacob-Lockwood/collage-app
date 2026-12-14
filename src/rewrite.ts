export default function rewrite(obj: Record<string, unknown>) {
  if (obj._class === "Circle") {
    if ("color" in obj && typeof obj.color === "string") {
      obj.hue = Number(obj.color.match(/(\d+)/)![0]);
    }
    delete obj.color;
  }
  return obj;
}
