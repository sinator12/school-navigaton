import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Plus, Minus, Navigation, Compass } from 'lucide-react';
import type { Building, CampusGate, Coordinate, CustomWalkingRoute } from '../types/campus';
import { BUILDINGS as DEFAULT_BUILDINGS, CAMPUS_CENTER, CAMPUS_GATES as DEFAULT_GATES, CAMPUS_ZOOM } from '../data/campusData';
import { DEFAULT_WALKING_ROUTES } from '../data/walkingRoutes';
import defaultWalkingRoutesJson from '../data/user_walking_routes.json';

interface CampusMapProps {
  selectedBuilding: Building | null;
  onSelectBuilding: (building: Building) => void;
  userLocation: Coordinate | null;
  isNavigating: boolean;
  destinationBuilding?: Building | null;
  onLocateMe: () => void;
  onActiveRouteChanged?: (route: CustomWalkingRoute | null) => void;
  viewMode?: string;
  onChangeViewMode?: (mode: any) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  selectedBuilding,
  onSelectBuilding,
  userLocation,
  isNavigating,
  onLocateMe,
  onActiveRouteChanged,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const polygonLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [zoomLevel, setZoomLevel] = useState(CAMPUS_ZOOM);

  // Pre-baked calibrated buildings & gates from campusData.ts
  const [buildings] = useState<Building[]>(() => {
    try {
      const saved = localStorage.getItem('school_nav_calibrated_buildings_v2');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_BUILDINGS;
  });

  const [gates] = useState<CampusGate[]>(() => {
    try {
      const saved = localStorage.getItem('school_nav_calibrated_gates_v2');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_GATES;
  });

  // Pre-baked walking routes from user_walking_routes.json
  const [walkingRoutes] = useState<CustomWalkingRoute[]>(() => {
    try {
      const saved = localStorage.getItem('school_nav_walking_routes');
      if (saved) return JSON.parse(saved);
    } catch {}
    return (defaultWalkingRoutesJson as unknown as CustomWalkingRoute[]) || DEFAULT_WALKING_ROUTES;
  });

  // ─── 1. Initialize Leaflet Map ───────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: CAMPUS_ZOOM,
      zoomControl: false,
      attributionControl: false,
      maxZoom: 21,
      minZoom: 16,
    });

    mapInstanceRef.current = map;

    // ArcGIS World Imagery — high-res satellite
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 21, maxNativeZoom: 19 }
    ).addTo(map);

    polygonLayerGroupRef.current = L.layerGroup().addTo(map);
    routeLayerGroupRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => setZoomLevel(map.getZoom()));

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // ─── 2. Render Buildings & Gates Polygons ────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = polygonLayerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // ── Building Polygons ──
    buildings.forEach((bldg) => {
      const isSelected = selectedBuilding?.id === bldg.id;
      const isBldg14 = bldg.id === 'building-14';

      const polygon = L.polygon(
        bldg.polygon.map((c) => [c.lat, c.lng] as [number, number]),
        {
          color: isSelected ? '#F2B544' : isBldg14 ? '#F2B544' : '#277A5B',
          weight: isSelected ? 4 : isBldg14 ? 3 : 2,
          fillColor: isSelected ? '#F2B544' : isBldg14 ? '#F2B544' : '#277A5B',
          fillOpacity: isSelected ? 0.65 : isBldg14 ? 0.45 : 0.28,
          // Raise click priority so the polygon always fires before the map
          interactive: true,
        }
      );

      // ── Click: Select This Building ──
      polygon.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectBuilding(bldg);
      });

      // ── Tooltip label ──
      if (!isNavigating && (isSelected || isBldg14)) {
        polygon.bindTooltip(
          `${isBldg14 ? '★ ' : ''}${bldg.shortName} (${bldg.floorsCount}F)`,
          { permanent: true, direction: 'center', className: isSelected ? 'campus-bldg-label selected-label' : 'campus-bldg-label' }
        );
      } else {
        polygon.bindTooltip(bldg.name, {
          permanent: false,
          direction: 'center',
          className: 'campus-bldg-label',
        });
      }

      polygon.addTo(group);
    });

    // ── Gate Markers (hidden while navigating) ──
    if (!isNavigating) {
      gates.forEach((gate) => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="background:#17324D;color:#fff;font-size:10px;font-weight:800;padding:3px 8px;border-radius:9999px;border:2px solid #fff;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.45);cursor:default;">🚪 Gate ${gate.gateNumber}</div>`,
          iconSize: [82, 24],
          iconAnchor: [41, 12],
        });
        L.marker([gate.coords.lat, gate.coords.lng], { icon, zIndexOffset: 500 })
          .bindTooltip(gate.name, { permanent: false, direction: 'top' })
          .addTo(group);
      });
    }
  }, [buildings, gates, selectedBuilding, isNavigating, onSelectBuilding]);

  // ─── 3. Pan to Selected Building ─────────────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedBuilding || isNavigating) return;
    map.panTo([selectedBuilding.center.lat, selectedBuilding.center.lng], {
      animate: true,
      duration: 0.45,
    });
  }, [selectedBuilding, isNavigating]);

  // ─── 4. Render Active Navigation Route ───────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = routeLayerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (!isNavigating || !selectedBuilding) return;

    const startPoint: [number, number] = userLocation
      ? [userLocation.lat, userLocation.lng]
      : [gates[0].coords.lat, gates[0].coords.lng];

    // Safe entrance coords with fallback to center
    const entranceCoords = selectedBuilding.entrance?.coords ?? selectedBuilding.center;
    const endPoint: [number, number] = [entranceCoords.lat, entranceCoords.lng];

    // Find best matching calibrated route
    const candidateRoutes = walkingRoutes.filter((r) => {
      if (r.toBuildingId === selectedBuilding.id) return true;
      if (!r.waypoints || r.waypoints.length < 2) return false;
      const last = r.waypoints[r.waypoints.length - 1];
      const dEntrance = Math.hypot(last.lat - entranceCoords.lat, last.lng - entranceCoords.lng);
      const dCenter = Math.hypot(last.lat - selectedBuilding.center.lat, last.lng - selectedBuilding.center.lng);
      return dEntrance < 0.00065 || dCenter < 0.00065;
    });

    let matchedRoute: CustomWalkingRoute | null = null;
    if (candidateRoutes.length > 0) {
      matchedRoute = candidateRoutes.reduce((best, r) => {
        const d = Math.hypot(startPoint[0] - r.waypoints[0].lat, startPoint[1] - r.waypoints[0].lng);
        const bd = Math.hypot(startPoint[0] - best.waypoints[0].lat, startPoint[1] - best.waypoints[0].lng);
        return d < bd ? r : best;
      }, candidateRoutes[0]);
    }

    onActiveRouteChanged?.(matchedRoute);

    const routeWaypoints: [number, number][] = matchedRoute?.waypoints?.length
      ? matchedRoute.waypoints.map((p) => [p.lat, p.lng] as [number, number])
      : [startPoint, [7.012653, 125.49695], [7.012494, 125.49718], [7.01228, 125.49735], endPoint];

    // ── Blue dashed walking route line ──
    L.polyline(routeWaypoints, {
      color: '#2878D0',
      weight: 6,
      dashArray: '10, 8',
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);

    // ── Pulsing user start marker ──
    L.marker(startPoint, {
      icon: L.divIcon({
        className: '',
        html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;width:30px;height:30px;border-radius:50%;background:rgba(40,120,208,.25);animation:ping 1.4s cubic-bezier(0,0,.2,1) infinite;"></span>
          <span style="width:14px;height:14px;border-radius:50%;background:#2878D0;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);"></span>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      }),
    }).addTo(group);

    // ── Destination label marker ──
    L.marker(endPoint, {
      icon: L.divIcon({
        className: '',
        html: `<div style="background:#F2B544;color:#17324D;font-weight:800;font-size:11px;padding:4px 10px;border-radius:8px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.3);display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">★ ${selectedBuilding.shortName} Entrance</div>`,
        iconSize: [150, 28],
        iconAnchor: [75, 28],
      }),
    }).addTo(group);

    map.fitBounds(L.latLngBounds(routeWaypoints), { padding: [70, 70], maxZoom: 20 });

  }, [isNavigating, userLocation, selectedBuilding, gates, walkingRoutes, onActiveRouteChanged]);

  // ═══════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#17324D]">

      {/* ── Leaflet Map (fills entire container) ── */}
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      />

      {/* ── Zoom + Locate Controls (bottom-right, above drawer) ── */}
      <div
        className="absolute right-4 flex flex-col gap-2"
        style={{ zIndex: 25, bottom: isNavigating ? '8rem' : '1.5rem' }}
      >
        <button
          onClick={() => mapInstanceRef.current?.zoomIn()}
          className="w-10 h-10 rounded-xl bg-white text-[#17324D] shadow-lg border border-[#DCE3E7] flex items-center justify-center hover:bg-[#F6F8F7] active:scale-95 transition-all"
          title="Zoom In"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={() => mapInstanceRef.current?.zoomOut()}
          className="w-10 h-10 rounded-xl bg-white text-[#17324D] shadow-lg border border-[#DCE3E7] flex items-center justify-center hover:bg-[#F6F8F7] active:scale-95 transition-all"
          title="Zoom Out"
        >
          <Minus className="w-5 h-5" />
        </button>
        {/* Navigate button: only relevant when NOT yet navigating */}
        {!isNavigating && (
          <button
            onClick={onLocateMe}
            className="w-10 h-10 rounded-xl bg-[#2878D0] text-white shadow-lg border-2 border-white flex items-center justify-center hover:bg-[#1f63b0] active:scale-95 transition-all"
            title="Get Directions (Locate Me)"
          >
            <Navigation className="w-5 h-5 fill-white" />
          </button>
        )}
      </div>

      {/* ── Coordinates Badge (bottom-left) ── */}
      <div
        className="absolute left-4 bottom-6 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-[#DCE3E7] shadow-md flex items-center gap-2 text-[11px] font-bold text-[#17324D]"
        style={{ zIndex: 25 }}
      >
        <Compass className="w-4 h-4 text-[#277A5B]" />
        <span>7.0121° N, 125.4973° E (Z{zoomLevel})</span>
      </div>
    </div>
  );
};
