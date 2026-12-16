import { useRef, useState } from "react";
import { coverage, origin } from "../data/neighborhood";
import { fileToDataUrl } from "../services/files";
import type { MapView, PointOfInterest, Position, Project } from "../types/project";
import { NeighborhoodMap } from "./NeighborhoodMap";

const fields = {
  number: "Número",
  name: "Nombre",
  category: "Categoría",
  icon: "Icono o símbolo",
  address: "Dirección",
  district: "Distrito",
  description: "Descripción",
  distance: "Distancia",
  walk: "Tiempo a pie",
  drive: "Tiempo en auto",
  travelSource: "Fuente del recorrido",
} as const;

export function AdminLocation({
  project,
  updateProject,
}: {
  project: Project;
  updateProject: (fn: (p: Project) => Project) => Promise<void>;
}) {
  const [id, select] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [preview, setPreview] = useState(false);
  const view = useRef<MapView>();
  const points = [...project.pointsOfInterest].sort((a, b) => a.order - b.order);
  const poi = points.find((p) => p.id === id);
  const site = poi ?? project.site ?? origin;
  const target = poi?.id ?? "project";
  const categories = [...new Set(points.map((p) => p.category))];

  function patch(values: Partial<PointOfInterest>, key = target) {
    void updateProject((p) =>
      key === "project"
        ? { ...p, site: { ...(p.site ?? origin), ...values } }
        : {
            ...p,
            pointsOfInterest: p.pointsOfInterest.map((item) => (item.id === key ? { ...item, ...values } : item)),
          },
    );
  }
  function place(key: string, { lat, lng }: Position) {
    if (lat < coverage.south || lat > coverage.north || lng < coverage.west || lng > coverage.east) {
      alert("La posición queda fuera de la cartografía local de San Isidro.");
      return;
    }
    patch({ lat, lng, verified: false }, key);
    select(key);
    setPlacing(false);
  }
  function add() {
    const key = "jp-custom-" + Date.now();
    const { lat, lng } = view.current ?? project.site ?? origin;
    const order = Math.max(0, ...points.map((p) => p.order), ...points.map((p) => Number(p.number) || 0)) + 1;
    const item = {
      id: key,
      name: "Nuevo lugar",
      category: categories[0] ?? "Gastronomía",
      lat,
      lng,
      verified: false,
      x: 50,
      y: 50,
      visible: true,
      order,
      number: String(order),
      district: project.district,
    };
    void updateProject((p) => ({ ...p, pointsOfInterest: [...p.pointsOfInterest, item] }));
    select(key);
  }
  function reorder(delta: number) {
    const index = points.findIndex((p) => p.id === id);
    const list = points.map((p) => ({ ...p, number: p.number || String(p.order) }));
    list.splice(index + delta, 0, ...list.splice(index, 1));
    void updateProject((p) => ({ ...p, pointsOfInterest: list.map((point, i) => ({ ...point, order: i + 1 })) }));
  }
  return (
    <section className="jp-editor space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          className="primary-touch"
          onClick={() => {
            setPreview(!preview);
            setPlacing(false);
            select(null);
          }}
        >
          {preview ? "Volver a editar" : "Previsualizar"}
        </button>
        {!preview && (
          <>
            <button className="secondary-touch" onClick={add}>
              Añadir lugar
            </button>
            <button
              className="secondary-touch"
              onClick={() => {
                const mapView = view.current;
                void updateProject((p) => ({ ...p, mapView }));
              }}
            >
              Usar encuadre y zoom actuales
            </button>
            <button
              className="secondary-touch"
              onClick={() => void updateProject((p) => ({ ...p, mapView: undefined }))}
            >
              Encuadre automático
            </button>
          </>
        )}
      </div>
      <div className={preview ? "" : "grid gap-5 xl:grid-cols-[minmax(0,1fr)_350px]"}>
        <div className="min-w-0">
          {!preview && (
            <p className="mb-2 text-sm">
              Arrastra un marcador o selecciona «Posicionar» y toca el mapa.{" "}
              {project.mapView ? "Zoom inicial " + project.mapView.zoom : "Encuadre automático"}
            </p>
          )}
          <NeighborhoodMap
            key={String(preview)}
            project={project}
            points={points.filter((p) => !preview || p.visible)}
            selectedId={id}
            onSelect={(key) => {
              select(key);
              setPlacing(false);
            }}
            onView={(v) => {
              view.current = v;
            }}
            placing={placing}
            onPlace={preview ? undefined : place}
          />
          {!preview && (
            <p className="mt-2 text-sm">
              {points.filter((p) => !p.verified).length} lugares pendientes · {points.length} lugares en total
            </p>
          )}
        </div>
        {!preview && (
          <div className="space-y-3 rounded bg-white p-4">
            <label>
              Lugar seleccionado
              <select className="field" value={target} onChange={(e) => select(e.target.value)}>
                <option value="project">{project.name}</option>
                {points.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.number || p.order} · {p.name}
                    {p.verified ? "" : " · pendiente"}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="secondary-touch"
              aria-pressed={placing}
              onClick={() => {
                select(target);
                setPlacing(!placing);
              }}
            >
              {placing ? "Cancelar posición" : "Posicionar en el mapa"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              {(["lat", "lng"] as const).map((k) => (
                <label key={target + k + site[k]}>
                  {k === "lat" ? "Latitud" : "Longitud"}
                  <input
                    className="field"
                    type="number"
                    step="any"
                    defaultValue={site[k]}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    onBlur={(e) => {
                      const value = e.currentTarget.valueAsNumber;
                      e.currentTarget.value = String(site[k]);
                      if (Number.isFinite(value) && value !== site[k])
                        place(target, { lat: site.lat!, lng: site.lng!, [k]: value });
                    }}
                  />
                </label>
              ))}
            </div>
            <label>
              Fuente de ubicación
              <textarea
                className="field"
                value={site.source ?? ""}
                onChange={(e) => patch({ source: e.target.value })}
              />
            </label>
            <label className="block">
              <input
                type="checkbox"
                checked={!!site.verified}
                onChange={(e) => patch({ verified: e.target.checked })}
              />{" "}
              Ubicación verificada
            </label>
            {poi && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(fields) as Array<keyof typeof fields>).map((k) => (
                    <label
                      key={k}
                      className={
                        ["name", "description", "address", "travelSource"].includes(k) ? "col-span-2" : ""
                      }
                    >
                      {fields[k]}
                      <input
                        className="field"
                        list={k === "category" ? "jp-categories" : undefined}
                        maxLength={k === "icon" ? 4 : undefined}
                        value={poi[k] ?? (k === "number" ? poi.order : "")}
                        onChange={(e) =>
                          patch({
                            [k]: e.target.value,
                            ...(["name", "address", "district"].includes(k) ? { verified: false } : {}),
                          })
                        }
                      />
                    </label>
                  ))}
                  <datalist id="jp-categories">
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </datalist>
                  <label>
                    <input
                      type="checkbox"
                      checked={poi.visible}
                      onChange={(e) => patch({ visible: e.target.checked })}
                    />{" "}
                    Visible
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={!!poi.featured}
                      onChange={(e) => patch({ featured: e.target.checked })}
                    />{" "}
                    Destacado
                  </label>
                </div>
                <button
                  className="secondary-touch"
                  onClick={() => {
                    const name = prompt("Nuevo nombre para toda la categoría", poi.category)?.trim();
                    if (name && name !== "Todos")
                      void updateProject((p) => ({
                        ...p,
                        pointsOfInterest: p.pointsOfInterest.map((v) =>
                          v.category === poi.category ? { ...v, category: name } : v,
                        ),
                      }));
                  }}
                >
                  Renombrar categoría
                </button>
                <label className="block">
                  Fotografía
                  <input
                    className="field"
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) patch({ photo: await fileToDataUrl(file) });
                    }}
                  />
                </label>
                {poi.photo && <button onClick={() => patch({ photo: undefined })}>Quitar fotografía</button>}
                <div className="flex flex-wrap gap-2">
                  <button className="secondary-touch" disabled={poi === points[0]} onClick={() => reorder(-1)}>
                    Subir
                  </button>
                  <button
                    className="secondary-touch"
                    disabled={poi === points[points.length - 1]}
                    onClick={() => reorder(1)}
                  >
                    Bajar
                  </button>
                  <button
                    className="secondary-touch"
                    onClick={() => {
                      if (confirm("¿Eliminar " + poi.name + "?")) {
                        void updateProject((p) => ({
                          ...p,
                          pointsOfInterest: p.pointsOfInterest.filter((v) => v.id !== target),
                        }));
                        select(null);
                        setPlacing(false);
                      }
                    }}
                  >
                    Eliminar lugar
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
