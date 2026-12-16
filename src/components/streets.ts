import L from "leaflet";
import dataUrl from "../data/san-isidro.json?url";

import { coverage } from "../data/neighborhood";

export const limits = L.latLngBounds([coverage.south, coverage.west], [coverage.north, coverage.east]);
const project = L.CRS.EPSG3857;
const styles = {
  shore: "#b8dadd",
  water: "#badce1",
  park: "#c7ded0",
  path: 1.2,
  street: 4,
  major: 6,
  avenue: 9,
};
type Kind = keyof typeof styles;
function prepare(data: [Kind, string, number[]][]) {
  return data
    .map(([kind, name, coords]) => {
      const points = [];
      for (let i = 0; i < coords.length; i += 2) {
        points.push(project.latLngToPoint(L.latLng(-12 + coords[i + 1] / 1e5, -77 + coords[i] / 1e5), 19));
      }
      if (kind === "shore") {
        points.push(L.point(points[points.length - 1].x, 150000000), L.point(points[0].x, 150000000));
      }
      return { kind, name, points, box: L.bounds(points) };
    })
    .sort((a, b) => Object.keys(styles).indexOf(a.kind) - Object.keys(styles).indexOf(b.kind));
}
let features: ReturnType<typeof prepare> = [];
export async function loadStreets() {
  if (features.length) return;
  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error("No se pudo cargar la cartografía.");
  features = prepare(await response.json());
}

export class Streets extends L.GridLayer {
  createTile(tile: L.Coords) {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(window.devicePixelRatio, 2);
    const size = this.getTileSize().x;
    canvas.width = canvas.height = Math.round(size * ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.fillStyle = "#eee9e3";
    ctx.fillRect(0, 0, size, size);
    const scale = 2 ** (tile.z - 19);
    const offset = tile.scaleBy(this.getTileSize());
    const bounds = L.bounds(
      offset.subtract([32, 32]).divideBy(scale),
      offset.add([size + 32, size + 32]).divideBy(scale),
    );
    const roads: Array<[Path2D, number]> = [];
    ctx.lineJoin = ctx.lineCap = "round";
    for (const { kind, points, box } of features) {
      if (!bounds.intersects(box) || (kind === "path" && tile.z < 17)) continue;
      const path = new Path2D();
      for (const p of points) path.lineTo(p.x * scale - offset.x, p.y * scale - offset.y);
      const style = styles[kind];
      if (typeof style === "string") {
        ctx.fillStyle = style;
        ctx.fill(path);
      } else {
        const width = style * Math.max(0.65, 2 ** (tile.z - 16));
        ctx.strokeStyle = "#d9d1ce";
        ctx.lineWidth = width + 1.2;
        ctx.stroke(path);
        roads.push([path, width]);
      }
    }
    ctx.strokeStyle = "#fffdfa";
    for (const [path, width] of roads) {
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
    return canvas;
  }
}

// Lay out labels across tile boundaries and reserve room for the markers.
export function labelStreets(map: L.Map, pins: L.Point[]) {
  const layer = L.layerGroup().addTo(map);
  const size = map.getSize(),
    zoom = map.getZoom(),
    scale = 2 ** (zoom - 19);
  const offset = map.project(map.getCenter()).subtract(size.divideBy(2));
  const viewport = L.bounds(offset.divideBy(scale), offset.add(size).divideBy(scale));
  const used = pins.map((p) => L.bounds(p.subtract([17, 17]), p.add([17, 17])));
  used.push(L.bounds([size.x - 67, 0], [size.x, 214]));
  const names = new Set<string>();
  const candidates = [];
  for (const { kind, name, points, box } of features) {
    if (!name || !box.intersects(viewport) || (kind === "street" && zoom < 16) || kind === "shore") continue;
    const park = kind === "park";
    if (park && box.getSize().x * scale < 70) continue;
    const label = name
      .replace(/^Avenida /, "Av. ")
      .replace(/^Calle /, "C. ")
      .replace(/^Jirón /, "Jr. ")
      .replace("General Felipe Santiago ", "")
      .replace("General Juan Antonio ", "");
    const priority = kind === "avenue" ? 3 : kind === "street" ? 1 : 2;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        d = b.subtract(a);
      const center = (park ? box.getCenter() : a.add(b).divideBy(2)).multiplyBy(scale).subtract(offset);

      const angle = park ? 0 : Math.atan(d.y / (d.x || 0.001));
      candidates.push({
        label,
        center,
        angle,
        park,
        score:
          priority * 10000 +
          Math.min(500, d.distanceTo([0, 0]) * scale) -
          center.distanceTo(size.divideBy(2)) * 0.25,
      });
      if (park) break;
    }
  }
  for (const { label, center, angle, park } of candidates.sort((a, b) => b.score - a.score)) {
    if (names.has(label)) continue;
    const half = label.length * 3.2;
    const radius = L.point(Math.abs(Math.cos(angle)) * half + 8, Math.abs(Math.sin(angle)) * half + 9);
    const rect = L.bounds(center.subtract(radius), center.add(radius));
    if (!L.bounds([0, 0], size).contains(rect) || used.some((b) => b.intersects(rect))) continue;
    names.add(label);
    used.push(rect);
    const span = document.createElement("span");
    span.textContent = label;
    span.style.transform = "translate(-50%,-50%) rotate(" + angle + "rad)";
    const icon = L.divIcon({ html: span, iconSize: [0, 0], className: park ? "jp-road green" : "jp-road" });
    L.marker(map.containerPointToLatLng(center), {
      icon,
      interactive: false,
      keyboard: false,
      pane: "overlayPane",
    }).addTo(layer);
  }
  return layer;
}
