import { lazy, Suspense } from "react";
import type { Project, PointOfInterest, MapView, Position } from "../types/project";

export interface MapProps {
  project: Project;
  points: PointOfInterest[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPlace?: (id: string, position: Position) => void;
  onView?: (view: MapView) => void;
  placing?: boolean;
  filter?: string;
}
const CityMap = lazy(async () => {
  try {
    const [component, layer] = await Promise.all([import("./CityMap"), import("./streets")]);
    await layer.loadStreets();
    return component;
  } catch {
    return {
      default: () => <p role="alert">Mapa no disponible. Conéctate y recarga para completar la descarga.</p>,
    };
  }
});
export function NeighborhoodMap(props: MapProps) {
  return (
    <Suspense fallback={<p role="status">Cargando mapa de San Isidro…</p>}>
      <CityMap {...props} />
    </Suspense>
  );
}
