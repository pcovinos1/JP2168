import L from "leaflet";
import dataUrl from "../data/san-isidro.json?url";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { LocateFixed, Maximize2, Minus, Plus, X } from "lucide-react";
import { located, origin } from "../data/neighborhood";
import type { MapProps } from "./NeighborhoodMap";
import { Streets, labelStreets, limits } from "./streets";

function destinations({ project, points }: MapProps) {
  const site = project.site ?? origin;
  return [
    {
      id: "project",
      name: project.name,
      category: project.developer,
      address: project.address,
      district: project.district,
      photo: project.galleries.find((g) => g.id === "fachada")?.images.find((i) => !i.hidden)?.src,
      number: "2168",
      order: 0,
      visible: true,
      ...site,
    },
    ...points.filter(located),
  ];
}

// Only displace the displayed pin. The line and directions keep the true location.
function separate(anchor: L.Point, used: L.Point[], size: L.Point, siteIndex: number, main: boolean) {
  const gap = size.x * size.y < 130000 ? 34 : 42;
  for (let r = 0; r < 420; r += 8) {
    for (let t = 0; t < Math.PI * 2; t += 0.36) {
      const p = anchor.add([r * Math.cos(t), r * Math.sin(t)]);
      if (
        p.x < (main ? 40 : 20) ||
        p.y < 20 ||
        p.y > size.y - 24 ||
        p.x > size.x - (main ? 40 : 20) ||
        (p.x > size.x - 80 && p.y < 224)
      )
        continue;
      if (used.every((q, i) => p.distanceTo(q) > (main || i === siteIndex ? 60 : gap))) return p;
    }
  }
  return anchor;
}

export default function CityMap(props: MapProps) {
  const frame = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map>();
  const current = useRef(props);
  current.current = props;
  const [revision, refresh] = useState(0);
  const { selectedId, project, onSelect, onPlace, points, filter } = props;
  const selected = destinations(props).find((p) => p.id === selectedId);
  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function overview(smooth = true, useSaved = true) {
    const map = instance.current!;
    const { project, filter } = current.current;
    const view = useSaved && (!filter || filter === "Todos") && project.mapView;
    const opts = { animate: smooth && animate, duration: 0.55 };
    map.stop();
    if (view) map.setView(view, view.zoom, opts);
    else
      map.fitBounds(L.latLngBounds(destinations(current.current)), {
        paddingTopLeft: [34, 40],
        paddingBottomRight: [78, 40],
        maxZoom: 17,
        ...opts,
      });
  }

  useEffect(() => {
    const map = L.map(frame.current!, {
      trackResize: false,
      zoomControl: false,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      maxZoom: 19,
      maxBounds: limits,
      maxBoundsViscosity: 1,
      keyboard: true,
    });
    instance.current = map;
    map.attributionControl.setPrefix(false).setPosition("bottomleft");
    new Streets({
      tileSize: 512,
      noWrap: true,
      bounds: limits,
      attribution:
        '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>' +
        ` · <a href="${import.meta.env.BASE_URL}licenses/mapa.txt" target="_blank" rel="noopener">ODbL</a>` +
        ` · <a href="${dataUrl}" download="san-isidro.json">Datos</a>`,
    }).addTo(map);
    map.on("moveend", () => {
      const { lat, lng } = map.getCenter();
      current.current.onView?.({ lat, lng, zoom: map.getZoom() });
      refresh((n) => n + 1);
    });
    map.on("click", (e) => {
      const { placing, selectedId, onPlace } = current.current;
      if (placing && selectedId) onPlace?.(selectedId, e.latlng);
    });
    function resize() {
      map.invalidateSize();
      map.setMinZoom(0);
      map.setMinZoom(map.getBoundsZoom(limits, true));
      if (!current.current.selectedId) overview(false);
      refresh((n) => n + 1);
    }
    overview(false);
    const observer = new ResizeObserver(resize);
    observer.observe(frame.current!);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, []);

  useEffect(() => {
    overview(false);
  }, [filter]);
  useEffect(() => {
    if (!selected) return;
    const map = instance.current!;
    const zoom = Math.max(map.getZoom(), 17);
    const shift = onPlace ? 0 : Math.min(map.getSize().y * 0.17, 85);
    const center = map.unproject(map.project(selected, zoom).add([0, shift]), zoom);
    map.stop().flyTo(center, zoom, { duration: 0.58, animate: animate && !onPlace });
  }, [selectedId, selected?.lat, selected?.lng]);

  useEffect(() => {
    const map = instance.current!;
    const layer = L.layerGroup().addTo(map);
    const size = map.getSize(),
      used: L.Point[] = [];
    const items = destinations(props);
    items.sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId));
    // At overview scale a small screen cannot fit individual touch targets near the mall.
    const grouped = new Set<string>();
    const cluster = !onPlace && (map.getZoom() < 15 || (map.getZoom() < 15.5 && Math.min(size.x,size.y) < 480));
    let siteIndex = -1;
    for (const item of items) {
      if (grouped.has(item.id)) continue;
      const main = item.id === "project";
      const active = item.id === selectedId;
      const anchor = map.latLngToContainerPoint(item);
      const inside = L.bounds([0, 0], size).contains(anchor);
      const nearby = cluster && inside && !active && !main
        ? items.filter(other => other.id !== "project" && other.id !== selectedId &&
            !grouped.has(other.id) && anchor.distanceTo(map.latLngToContainerPoint(other)) < 36)
        : [];
      nearby.forEach(other => grouped.add(other.id));
      const multiple = nearby.length > 1;
      const title = multiple ? "Acercar para ver " + nearby.length + " lugares" : item.name;
      function activate() {
        if (!multiple) return onSelect(item.id);
        onSelect(null);
        map.flyTo(L.latLngBounds(nearby).getCenter(), 16.5, {duration:.55, animate});
      }
      const pos = inside && !active ? separate(anchor, used, size, siteIndex, main) : anchor;
      if (main && inside) siteIndex = used.length;
      if (inside) used.push(pos);
      const location = map.containerPointToLatLng(pos);
      if (anchor.distanceTo(pos) > 2) {
        L.polyline([item, location], { weight: 1.3, color: "#61248f", opacity: 0.65, interactive: false }).addTo(
          layer,
        );
        L.circleMarker(item, {
          radius: 2,
          stroke: false,
          fillColor: "#61248f",
          fillOpacity: 1,
          interactive: false,
        }).addTo(layer);
      }
      const face = document.createElement("span");
      if (main && project.logoSrc) {
        const logo = document.createElement("img");
        logo.src = project.logoSrc;
        logo.alt = "";
        face.append(logo);
      }
      face.append(multiple ? "+" + nearby.length : ("icon" in item && item.icon) || item.number || String(item.order));
      const icon = L.divIcon({
        html: face,
        iconSize: [44, 44],
        className:
          "jp-pin" +
          (main ? " site" : "") +
          (multiple ? " cluster" : "") +
          (active ? " chosen" : "") +
          ("featured" in item && item.featured ? " featured" : "") +
          (item.visible ? "" : " muted"),
      });
      const marker = L.marker(location, {
        icon,
        title,
        keyboard: inside,
        draggable: !!onPlace,
        zIndexOffset: active ? 3000 : main ? 2000 : 0,
      })
        .on("click", activate)
        .on("dragend", (e) => onPlace?.(item.id, e.target.getLatLng()))
        .addTo(layer);
      const el = marker.getElement()!;
      el.setAttribute("aria-label", title);
      el.setAttribute("aria-pressed", String(active));
      el.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      };
    }
    const labels = labelStreets(map, used);
    return () => {
      layer.remove();
      labels.remove();
    };
  }, [revision, points, selectedId, project, onPlace]);

  const destination =
    selected &&
    (selected.verified
      ? selected.lat + "," + selected.lng
      : [selected.name, selected.district || project.district, "Lima", "Perú"].join(", "));
  return (
    <div className="jp-map" data-neighborhood-map>
      <div ref={frame} className="jp-city" aria-label="Mapa de San Isidro" />
      <div className="jp-map-controls">
        <button aria-label="Acercar" onClick={() => instance.current?.zoomIn()}>
          <Plus />
        </button>
        <button aria-label="Alejar" onClick={() => instance.current?.zoomOut()}>
          <Minus />
        </button>
        <button
          aria-label="Vista general"
          onClick={() => {
            onSelect(null);
            overview(true, false);
          }}
        >
          <Maximize2 />
        </button>
        <button
          aria-label="Ir al proyecto"
          onClick={() => {
            if (selectedId === "project")
              instance.current?.flyTo(project.site ?? origin, 18, { duration: 0.5, animate });
            else onSelect("project");
          }}
        >
          <LocateFixed />
        </button>
      </div>
      {!onPlace && selected && (
        <div className="jp-card" aria-live="polite">
          {selected.photo && <img src={selected.photo} alt={selected.name} />}
          <div>
            <small>
              {selected.number || selected.order} · {selected.category}
              {!selected.verified && " · Ubicación aproximada"}
            </small>
            <h3>{selected.name}</h3>
            {selected.address && (
              <p>
                {selected.address} · {selected.district || project.district}
              </p>
            )}
            {"description" in selected && selected.description && <p>{selected.description}</p>}
            {"distance" in selected || "walk" in selected || "drive" in selected ? (
              <p>
                {[
                  selected.distance,
                  selected.walk && "A pie " + selected.walk,
                  selected.drive && "En auto " + selected.drive,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={"https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination!)}
            >
              Cómo llegar ↗
            </a>
          </div>
          <button aria-label="Cerrar ficha" onClick={() => onSelect(null)}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
