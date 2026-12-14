import { data, serialize } from "./serialize";

export type Point = { x: number; y: number };

export type RenderOptions = {
  highlight?: boolean;
};
interface Render {
  render(canvas: Canvas, options: RenderOptions): void;
}
@serialize
export abstract class CanvasNode implements Render {
  @data id: string;
  constructor() {
    this.id = Math.floor(Math.random() * 1e9).toString(36);
  }
  abstract render(canvas: Canvas, options: RenderOptions): void;
  abstract inBounds(point: Point): boolean;
}

@serialize
export class Canvas {
  element: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  @data title: string = "Untitled canvas";
  @data cameraCenter: Point = { x: 0, y: 0 };
  @data zoomFactor: number = Math.log(60 * devicePixelRatio ** 2);
  @data nodes: CanvasNode[] = [];
  effects: Render[];
  selection: Set<string>;

  init(element: HTMLCanvasElement) {
    this.element = element;
    this.ctx = element.getContext("2d")!;
    this.effects ||= [];
    this.nodes ||= [];
    this.selection = new Set();
  }

  get width() {
    return this.element.width;
  }
  set width(w) {
    this.element.width = w * devicePixelRatio;
    this.element.style.width = `${w}px`;
  }
  get height() {
    return this.element.height;
  }
  set height(h) {
    this.element.height = h * devicePixelRatio;
    this.element.style.height = `${h}px`;
  }

  registerNode(node: CanvasNode) {
    this.nodes.push(node);
  }
  registerEffect(render: Render["render"]) {
    this.effects.push({ render });
  }

  render() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.ctx.clearRect(0, 0, this.width, this.height);
    for (const effect of this.effects) effect.render(this, {});
    for (const node of this.nodes)
      node.render(this, { highlight: this.selection.has(node.id) });
  }

  screenScale(worldLen: number) {
    return Math.exp(this.zoomFactor) * (worldLen / devicePixelRatio);
  }
  worldScale(screenLen: number) {
    return (screenLen * devicePixelRatio) / Math.exp(this.zoomFactor);
  }
  screenX(xWorld: number) {
    return this.screenScale(xWorld - this.cameraCenter.x) + this.width / 2;
  }
  screenY(yWorld: number) {
    return this.screenScale(yWorld - this.cameraCenter.y) + this.height / 2;
  }
  worldX(xScreen: number) {
    return (
      this.worldScale(xScreen * devicePixelRatio - this.width / 2) +
      this.cameraCenter.x
    );
  }
  worldY(yScreen: number) {
    return (
      this.worldScale(yScreen * devicePixelRatio - this.height / 2) +
      this.cameraCenter.y
    );
  }
  world(screenPoint: Point): Point {
    return { x: this.worldX(screenPoint.x), y: this.worldY(screenPoint.y) };
  }
  screen(worldPoint: Point): Point {
    return { x: this.screenX(worldPoint.x), y: this.screenY(worldPoint.y) };
  }
}

@serialize
export class Circle extends CanvasNode {
  @data center: Point;
  @data radius: number;
  @data hue: number;
  constructor(center: Point, radius: number) {
    super();
    this.center = center;
    this.radius = radius;
    this.hue = Math.random() * 360;
  }
  render(canvas: Canvas, { highlight }: RenderOptions) {
    const r = canvas.screenScale(this.radius);
    const { x, y } = canvas.screen(this.center);
    const r2 = r + 10;
    const gradientPattern = canvas.ctx.createRadialGradient(x, y, r, x, y, r2);
    gradientPattern.addColorStop(0, `hsl(${this.hue}deg 80% 80%)`);
    gradientPattern.addColorStop(0.0001, `hsl(200deg 100% 60% / 90%)`);
    gradientPattern.addColorStop(0.2, `hsl(200deg 100% 60% / 90%)`);
    gradientPattern.addColorStop(1, `transparent`);
    canvas.ctx.beginPath();
    canvas.ctx.arc(x, y, highlight ? r2 : r, 0, 2 * Math.PI);
    canvas.ctx.fillStyle = gradientPattern;
    canvas.ctx.fill();
    canvas.ctx.closePath();
  }
  inBounds(point: Point) {
    return (
      Math.abs(point.x - this.center.x) < this.radius &&
      Math.abs(point.y - this.center.y) < this.radius
    );
  }
}
