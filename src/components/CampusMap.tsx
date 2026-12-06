import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Plus,
  Minus,
  Navigation,
  Compass,
  Footprints,
  Check,
  Save,
} from 'lucide-react';
import type { Building, CampusGate, Coordinate, CustomWalkingRoute, WalkingStep } from '../types/campus';
import { BUILDINGS as DEFAULT_BUILDINGS, CAMPUS_CENTER, CAMPUS_GATES as DEFAULT_GATES } from '../data/campusData';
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
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const polygonLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const drawLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [zoomLevel, setZoomLevel] = useState(18);
  const [mapType, setMapType] = useState<'satellite' | 'streets'>('satellite');

  // Buildings & Gates
  const [buildings] = useState<Building[]>(() => {
    try {
      localStorage.removeItem('school_nav_calibrated_buildings_v2');
      localStorage.removeItem('school_nav_calibrated_gates_v2');
    } catch {}
    return DEFAULT_BUILDINGS;
  });

  const [gates] = useState<CampusGate[]>(() => DEFAULT_GATES);

  // Calibrated Walking Routes
  const [walkingRoutes, setWalkingRoutes] = useState<CustomWalkingRoute[]>(() => {
    try {
      const saved = localStorage.getItem('school_nav_walking_routes');
      if (saved) return JSON.parse(saved);
    } catch {}
    return (defaultWalkingRoutesJson as unknown as CustomWalkingRoute[]) || DEFAULT_WALKING_ROUTES;
  });

  // ─── Walking Guideline Calibrator Drawer State ───
  const [isCalibrateOpen, setIsCalibrateOpen] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('exit-gate-1_to_building-14');
  const [isDrawingRoute, setIsDrawingRoute] = useState(false);
  const [routeDrawPoints, setRouteDrawPoints] = useState<Coordinate[]>([]);
  const [routesSavedSuccess, setRoutesSavedSuccess] = useState(false);

  // The active route currently selected in the calibrator
  const activeCalRoute: CustomWalkingRoute = walkingRoutes.find((r) => r.id === selectedRouteId) ||
    walkingRoutes[0] || {
      id: 'custom_route_1',
      name: 'Exit Gate 1 (Main Road) - Building 14',
      fromGateId: 'exit-gate-1',
      toBuildingId: 'building-14',
      fromName: 'Exit Gate 1 (Main Road)',
      toName: 'Building 14 (Grade 8)',
      waypoints: [],
      steps: [],
    };

  // Helper to persist walking routes
  const persistRoutes = (updatedRoutes: CustomWalkingRoute[]) => {
    setWalkingRoutes(updatedRoutes);
    try {
      localStorage.setItem('school_nav_walking_routes', JSON.stringify(updatedRoutes));
      fetch('/api/save-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRoutes),
      }).catch(() => {});
    } catch {}
    setRoutesSavedSuccess(true);
    setTimeout(() => setRoutesSavedSuccess(false), 2500);
  };

  // Update current route in list
  const updateActiveCalRoute = (patch: Partial<CustomWalkingRoute>) => {
    const updated: CustomWalkingRoute = { ...activeCalRoute, ...patch };
    const nextList = walkingRoutes.map((r) => (r.id === activeCalRoute.id ? updated : r));
    setWalkingRoutes(nextList);
  };

  // ─── 1. Initialize Leaflet Map ───────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: 18,
      zoomControl: false,
      attributionControl: false,
      maxZoom: 21,
      minZoom: 15,
    });

    mapInstanceRef.current = map;

    polygonLayerGroupRef.current = L.layerGroup().addTo(map);
    routeLayerGroupRef.current = L.layerGroup().addTo(map);
    drawLayerGroupRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => setZoomLevel(map.getZoom()));

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // ─── Tile Layer: maxNativeZoom: 18 ensures background NEVER cuts off or disappears on zoom ───
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (mapType === 'satellite') {
      const satLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 21,
          maxNativeZoom: 18, // Cleanly stretches zoom 18 satellite tiles to zoom 19, 20, 21 so background never disappears!
        }
      );
      satLayer.addTo(map);
      tileLayerRef.current = satLayer;
    } else {
      const osmLayer = L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          maxZoom: 19,
          attribution: '© OpenStreetMap',
        }
      );
      osmLayer.addTo(map);
      tileLayerRef.current = osmLayer;
    }
  }, [mapType]);

  // ─── 2. Render Calibrated Buildings & Gates ──────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = polygonLayerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    buildings.forEach((bldg) => {
      const isSelected = selectedBuilding?.id === bldg.id;
      const isBldg14 = bldg.id === 'building-14';

      const polygon = L.polygon(
        bldg.polygon.map((c) => [c.lat, c.lng] as [number, number]),
        {
          color: isSelected ? '#F2B544' : isBldg14 ? '#F2B544' : '#277A5B',
          weight: isSelected ? 4 : isBldg14 ? 3 : 2.5,
          fillColor: isSelected ? '#F2B544' : isBldg14 ? '#F2B544' : '#277A5B',
          // Raised from 0.28 → 0.38 so every building reads as tappable
          fillOpacity: isSelected ? 0.65 : isBldg14 ? 0.45 : 0.38,
          interactive: !isDrawingRoute,
          className: 'campus-building-shape',
        }
      );

      polygon.on('click', (e) => {
        if (isDrawingRoute) return;
        L.DomEvent.stopPropagation(e);
        onSelectBuilding(bldg);
      });

      // Hover affordance on desktop
      polygon.on('mouseover', () => {
        if (isDrawingRoute || isSelected) return;
        polygon.setStyle({ fillOpacity: 0.55, weight: 3.5 });
      });
      polygon.on('mouseout', () => {
        if (isDrawingRoute || isSelected) return;
        polygon.setStyle({ fillOpacity: isBldg14 ? 0.45 : 0.38, weight: isBldg14 ? 3 : 2.5 });
      });

      // Permanent short label on EVERY building so users know what to tap
      polygon.bindTooltip(
        `${isBldg14 ? '★ ' : ''}${bldg.shortName}`,
        {
          permanent: true,
          direction: 'center',
          className: isSelected ? 'campus-bldg-label selected-label' : 'campus-bldg-label',
        }
      );

      polygon.addTo(group);

      // Centre tap target — guarantees a reachable hit area on mobile
      const tapIcon = L.divIcon({
        className: '',
        html: `<div class="campus-tap-dot" role="button" aria-label="Open ${bldg.shortName}"></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });
      const tapMarker = L.marker([bldg.center.lat, bldg.center.lng], {
        icon: tapIcon,
        zIndexOffset: 400,
        interactive: !isDrawingRoute,
        keyboard: false,
      });
      tapMarker.on('click', (e) => {
        if (isDrawingRoute) return;
        L.DomEvent.stopPropagation(e);
        onSelectBuilding(bldg);
      });
      tapMarker.addTo(group);
    });

    gates.forEach((gate) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:#17324D;color:#fff;font-size:10px;font-weight:800;padding:3px 8px;border-radius:9999px;border:2px solid #fff;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.45);cursor:pointer;">🚪 Gate ${gate.gateNumber}</div>`,
        iconSize: [82, 24],
        iconAnchor: [41, 12],
      });
      const marker = L.marker([gate.coords.lat, gate.coords.lng], { icon, zIndexOffset: 500 });
      marker.bindTooltip(gate.name, { permanent: false, direction: 'top' });
      marker.addTo(group);
    });
  }, [buildings, gates, selectedBuilding, isNavigating, isDrawingRoute, onSelectBuilding]);

  // ─── 3. Pan & fit to Selected Building ───────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedBuilding || isNavigating || isDrawingRoute) return;

    const bounds = L.latLngBounds(
      selectedBuilding.polygon.map((c) => [c.lat, c.lng] as [number, number])
    );

    // Leave room at the bottom for the navigation panel (mobile sheet is taller)
    const isSmall = window.innerWidth < 768;
    map.flyToBounds(bounds, {
      paddingTopLeft: L.point(20, 20),
      paddingBottomRight: L.point(20, isSmall ? 340 : 120),
      maxZoom: 20,
      duration: 0.6,
    });
  }, [selectedBuilding, isNavigating, isDrawingRoute]);

  // ─── 4. Active Navigation Walking Route (ONLY when isNavigating) ───
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = routeLayerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // REMOVED any default dummy diagonal lines! ONLY render if actively navigating:
    if (!isNavigating || !selectedBuilding) return;

    const startPoint: [number, number] = userLocation
      ? [userLocation.lat, userLocation.lng]
      : [gates[0].coords.lat, gates[0].coords.lng];

    const entranceCoords = selectedBuilding.entrance?.coords ?? selectedBuilding.center;

    // Find calibrated route — PRIORITIZE exact toBuildingId match over proximity
    const exactIdRoutes = walkingRoutes.filter(
      (r) => r.toBuildingId === selectedBuilding.id && r.waypoints && r.waypoints.length >= 2
    );

    let matchedRoute: CustomWalkingRoute | null = null;

    if (exactIdRoutes.length > 0) {
      // Pick the exact-ID route whose start point is closest to the user/gate
      matchedRoute = exactIdRoutes.reduce((best, r) => {
        const d = Math.hypot(startPoint[0] - r.waypoints[0].lat, startPoint[1] - r.waypoints[0].lng);
        const bd = Math.hypot(startPoint[0] - best.waypoints[0].lat, startPoint[1] - best.waypoints[0].lng);
        return d < bd ? r : best;
      }, exactIdRoutes[0]);
    } else {
      // Fallback: find route whose endpoint is very close to the building entrance
      const proximityRoutes = walkingRoutes.filter((r) => {
        if (!r.waypoints || r.waypoints.length < 2) return false;
        const last = r.waypoints[r.waypoints.length - 1];
        const dEntrance = Math.hypot(last.lat - entranceCoords.lat, last.lng - entranceCoords.lng);
        return dEntrance < 0.0003; // Tighter radius (~33m) to avoid matching nearby buildings
      });
      if (proximityRoutes.length > 0) {
        matchedRoute = proximityRoutes.reduce((best, r) => {
          const d = Math.hypot(startPoint[0] - r.waypoints[0].lat, startPoint[1] - r.waypoints[0].lng);
          const bd = Math.hypot(startPoint[0] - best.waypoints[0].lat, startPoint[1] - best.waypoints[0].lng);
          return d < bd ? r : best;
        }, proximityRoutes[0]);
      }
    }

    onActiveRouteChanged?.(matchedRoute);

    // Only render if a real calibrated route with at least 2 points exists
    if (matchedRoute && matchedRoute.waypoints && matchedRoute.waypoints.length >= 2) {
      const routeWaypoints = matchedRoute.waypoints.map((p) => [p.lat, p.lng] as [number, number]);

      L.polyline(routeWaypoints, {
        color: '#2878D0',
        weight: 6,
        dashArray: '10, 8',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(group);

      L.marker(routeWaypoints[0], {
        icon: L.divIcon({
          className: '',
          html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;width:30px;height:30px;border-radius:50%;background:rgba(40,120,208,.3);animation:ping 1.4s cubic-bezier(0,0,.2,1) infinite;"></span>
            <span style="width:14px;height:14px;border-radius:50%;background:#2878D0;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);"></span>
          </div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).addTo(group);

      L.marker(routeWaypoints[routeWaypoints.length - 1], {
        icon: L.divIcon({
          className: '',
          html: `<div style="background:#F2B544;color:#17324D;font-weight:900;font-size:11px;padding:4px 10px;border-radius:8px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35);display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">★ ${selectedBuilding.shortName} Entrance</div>`,
          iconSize: [150, 28],
          iconAnchor: [75, 28],
        }),
      }).addTo(group);

      map.fitBounds(L.latLngBounds(routeWaypoints), { padding: [70, 70], maxZoom: 20 });
    }
  }, [isNavigating, userLocation, selectedBuilding, gates, walkingRoutes, onActiveRouteChanged]);

  // ─── 5. Route Drawing & Preview in Calibrator ────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const drawGroup = drawLayerGroupRef.current;
    if (!map || !drawGroup) return;

    drawGroup.clearLayers();

    if (!isDrawingRoute) {
      map.getContainer().style.cursor = '';
      // If calibrator drawer is open, show preview of activeCalRoute
      if (isCalibrateOpen && activeCalRoute?.waypoints && activeCalRoute.waypoints.length >= 2) {
        const pts = activeCalRoute.waypoints;
        const startPt = pts[0];
        const endPt = pts[pts.length - 1];

        // Start marker
        L.marker([startPt.lat, startPt.lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="background:#277A5B;color:#fff;font-weight:900;font-size:10px;padding:3px 8px;border-radius:12px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.35);white-space:nowrap;">🟢 Start: ${activeCalRoute.fromName || 'Start'}</div>`,
            iconSize: [120, 24],
            iconAnchor: [60, 12],
          }),
        }).addTo(drawGroup);

        // End marker
        L.marker([endPt.lat, endPt.lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="background:#F2B544;color:#17324D;font-weight:900;font-size:10px;padding:3px 8px;border-radius:12px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.35);white-space:nowrap;">🏁 End: ${activeCalRoute.toName || 'Destination'}</div>`,
            iconSize: [120, 24],
            iconAnchor: [60, 12],
          }),
        }).addTo(drawGroup);

        // Turn points
        pts.slice(1, -1).forEach((pt, i) => {
          L.circleMarker([pt.lat, pt.lng], {
            radius: 5,
            color: '#2878D0',
            fillColor: '#fff',
            fillOpacity: 1,
            weight: 2,
          })
            .bindTooltip(`Point ${i + 2}`, { permanent: false, direction: 'top' })
            .addTo(drawGroup);
        });

        // Path line
        L.polyline(pts.map((p) => [p.lat, p.lng] as [number, number]), {
          color: '#2878D0',
          weight: 5,
          dashArray: '6, 6',
          lineCap: 'round',
        }).addTo(drawGroup);
      }
      return;
    }

    // ── Drawing mode active ──
    map.getContainer().style.cursor = 'crosshair';

    routeDrawPoints.forEach((pt, i) => {
      const isStart = i === 0;
      const isEnd = i === routeDrawPoints.length - 1 && routeDrawPoints.length > 1;

      if (isStart) {
        L.marker([pt.lat, pt.lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="background:#277A5B;color:#fff;font-weight:900;font-size:11px;padding:4px 9px;border-radius:14px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.4);white-space:nowrap;">🟢 START POINT</div>`,
            iconSize: [110, 26],
            iconAnchor: [55, 13],
          }),
        }).addTo(drawGroup);
      } else if (isEnd) {
        L.marker([pt.lat, pt.lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="background:#F2B544;color:#17324D;font-weight:900;font-size:11px;padding:4px 9px;border-radius:14px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.4);white-space:nowrap;">🏁 END POINT</div>`,
            iconSize: [100, 26],
            iconAnchor: [50, 13],
          }),
        }).addTo(drawGroup);
      } else {
        L.circleMarker([pt.lat, pt.lng], {
          radius: 5,
          color: '#2878D0',
          fillColor: '#fff',
          fillOpacity: 1,
          weight: 2,
        })
          .bindTooltip(`Turn ${i}`, { permanent: true, direction: 'top' })
          .addTo(drawGroup);
      }
    });

    if (routeDrawPoints.length > 1) {
      L.polyline(routeDrawPoints.map((p) => [p.lat, p.lng] as [number, number]), {
        color: '#2878D0',
        weight: 5,
        dashArray: '6, 6',
        lineCap: 'round',
      }).addTo(drawGroup);
    }

    const handleRouteMapClick = (e: L.LeafletMouseEvent) => {
      const newPt: Coordinate = {
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      };
      setRouteDrawPoints((prev) => [...prev, newPt]);
    };

    map.on('click', handleRouteMapClick);
    return () => {
      map.off('click', handleRouteMapClick);
    };
  }, [isDrawingRoute, routeDrawPoints, isCalibrateOpen, activeCalRoute]);

  // Finish Drawing Handler
  const handleFinishRouteDrawing = () => {
    if (routeDrawPoints.length < 2) return;
    updateActiveCalRoute({
      waypoints: routeDrawPoints,
    });
    setIsDrawingRoute(false);
    setRouteDrawPoints([]);
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-[#17324D]">
      {/* ── Leaflet Map Container ── */}
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      />

      {/* ── Route Drawing Banner (Top Overlay) ── */}
      {isDrawingRoute && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-[#17324D] text-white px-5 py-3 rounded-2xl shadow-2xl border-2 border-[#2878D0] flex flex-col sm:flex-row items-center gap-3 animate-in fade-in" style={{ zIndex: 1000 }}>
          <div className="flex items-center gap-2">
            <Footprints className="w-5 h-5 text-[#2878D0] animate-bounce" />
            <div>
              <div className="text-xs font-extrabold text-white">
                {routeDrawPoints.length === 0 && '🟢 Step 1: Click anywhere on map to set START POINT'}
                {routeDrawPoints.length === 1 && '🟢 Start set! Click next turns or walkways'}
                {routeDrawPoints.length >= 2 && `Guide Line: ${routeDrawPoints.length} points (🟢 Start → 🏁 End)`}
              </div>
              <div className="text-[10px] text-white/70">
                Click along walkways, corridors, or courtyards to guide visitors
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {routeDrawPoints.length >= 2 && (
              <button
                onClick={handleFinishRouteDrawing}
                className="text-xs bg-[#277A5B] hover:bg-[#20674c] text-white font-extrabold px-3 py-1.5 rounded-xl shadow-md transition-all flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Finish ({routeDrawPoints.length} pts)</span>
              </button>
            )}
            {routeDrawPoints.length > 0 && (
              <button
                onClick={() => setRouteDrawPoints((p) => p.slice(0, -1))}
                className="text-xs bg-white/20 hover:bg-white/30 text-white font-bold px-2.5 py-1.5 rounded-xl transition-all"
              >
                ↩ Undo
              </button>
            )}
            <button
              onClick={() => {
                setIsDrawingRoute(false);
                setRouteDrawPoints([]);
              }}
              className="text-xs bg-white/10 hover:bg-white/20 text-white/80 font-bold px-2.5 py-1.5 rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Walking Guideline Calibrator Drawer (Left Side) ── */}
      {isCalibrateOpen && (
        <div className="absolute top-20 left-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border-2 border-[#17324D] w-88 max-w-[90vw] space-y-3 max-h-[82vh] overflow-y-auto animate-in slide-in-from-left duration-200" style={{ zIndex: 1000 }}>
          <div className="flex items-center justify-between border-b pb-2">
            <div>
              <h3 className="font-extrabold text-sm text-[#17324D] flex items-center gap-1.5">
                <Footprints className="w-4 h-4 text-[#2878D0]" /> Walking Guideline Calibrator
              </h3>
              <p className="text-[10px] text-[#617184]">
                Create walking guide lines from any start to any destination. Click anywhere on the map to set points.
              </p>
            </div>
            <button
              onClick={() => setIsCalibrateOpen(false)}
              className="text-[#617184] hover:text-[#17324D] font-bold text-sm px-1.5"
            >
              ✕
            </button>
          </div>

          {/* Select Guide Line & + New Line */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] uppercase font-bold text-[#617184]">
                SELECT GUIDE LINE
              </label>
              <button
                onClick={() => {
                  const newId = `route_${Date.now()}`;
                  const newRoute: CustomWalkingRoute = {
                    id: newId,
                    name: `New Guide Line ${walkingRoutes.length + 1}`,
                    fromName: 'Exit Gate 1 (Main Road)',
                    toName: 'Building 14 (Grade 8)',
                    toBuildingId: 'building-14',
                    fromGateId: 'exit-gate-1',
                    waypoints: [],
                    steps: [
                      { id: 's1', instruction: 'Enter through the gate and follow the main walkway.', landmark: 'Gate' },
                    ],
                  };
                  const nextList = [newRoute, ...walkingRoutes];
                  setWalkingRoutes(nextList);
                  setSelectedRouteId(newId);
                }}
                className="text-[10px] font-extrabold text-white bg-[#277A5B] hover:bg-[#20674c] px-2 py-0.5 rounded-md flex items-center gap-1"
              >
                <span>+ New Line</span>
              </button>
            </div>

            <select
              value={selectedRouteId}
              onChange={(e) => {
                setSelectedRouteId(e.target.value);
                setIsDrawingRoute(false);
                setRouteDrawPoints([]);
              }}
              className="w-full text-xs font-bold p-2 bg-[#F6F8F7] border border-[#DCE3E7] rounded-xl text-[#17324D]"
            >
              {walkingRoutes.map((r) => (
                <option key={r.id} value={r.id}>
                  🚶 {r.name || `${r.fromName || 'Gate'} → ${r.toName || 'Destination'}`}
                </option>
              ))}
            </select>
          </div>

          {/* Route Name Input */}
          <div>
            <label className="text-[10px] uppercase font-bold text-[#617184] block mb-1">
              GUIDE LINE NAME
            </label>
            <input
              type="text"
              value={activeCalRoute.name || ''}
              onChange={(e) => updateActiveCalRoute({ name: e.target.value })}
              className="w-full text-xs font-bold p-2 bg-[#F6F8F7] border border-[#DCE3E7] rounded-xl text-[#17324D]"
              placeholder="e.g. Exit Gate 1 (Main Road) - Building 14"
            />
          </div>

          {/* Start (From) & End (To) Cards */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#F6F8F7] p-2 rounded-xl border border-[#DCE3E7]">
              <span className="text-[9px] font-bold text-[#277A5B] block mb-0.5">
                🟢 START (FROM)
              </span>
              <input
                type="text"
                value={activeCalRoute.fromName || ''}
                onChange={(e) => updateActiveCalRoute({ fromName: e.target.value })}
                className="w-full text-[11px] font-bold bg-transparent text-[#17324D] outline-none"
                placeholder="Gate 1"
              />
            </div>
            <div className="bg-[#F6F8F7] p-2 rounded-xl border border-[#DCE3E7]">
              <span className="text-[9px] font-bold text-[#F2B544] block mb-0.5">
                🏁 END (TO)
              </span>
              <input
                type="text"
                value={activeCalRoute.toName || ''}
                onChange={(e) => updateActiveCalRoute({ toName: e.target.value })}
                className="w-full text-[11px] font-bold bg-transparent text-[#17324D] outline-none"
                placeholder="Building Name"
              />
            </div>
          </div>

          {/* Walking Steps Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase font-bold text-[#617184] flex items-center gap-1">
                <span>WALKING STEPS</span>
              </label>
              <button
                onClick={() => {
                  const nextSteps = [
                    ...(activeCalRoute.steps || []),
                    {
                      id: `s_${Date.now()}`,
                      instruction: 'Follow walkway toward entrance.',
                      landmark: 'Walkway',
                    },
                  ];
                  updateActiveCalRoute({ steps: nextSteps });
                }}
                className="text-[10px] font-bold text-[#277A5B] hover:underline"
              >
                + Add Step
              </button>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {(activeCalRoute.steps || []).map((step: WalkingStep, idx: number) => (
                <div key={step.id || idx} className="bg-[#F6F8F7] p-2 rounded-xl border border-[#DCE3E7] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-[#17324D]">
                      Step {idx + 1}
                    </span>
                    <button
                      onClick={() => {
                        const nextSteps = activeCalRoute.steps.filter((_, i) => i !== idx);
                        updateActiveCalRoute({ steps: nextSteps });
                      }}
                      className="text-[10px] text-[#C84B4B] hover:underline font-bold"
                    >
                      ✕ Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={step.instruction}
                    onChange={(e) => {
                      const nextSteps = [...activeCalRoute.steps];
                      nextSteps[idx] = { ...step, instruction: e.target.value };
                      updateActiveCalRoute({ steps: nextSteps });
                    }}
                    placeholder="Turn instruction..."
                    className="w-full text-[11px] bg-white border border-[#DCE3E7] rounded-lg p-1.5 text-[#17324D]"
                  />
                  <input
                    type="text"
                    value={step.landmark || ''}
                    onChange={(e) => {
                      const nextSteps = [...activeCalRoute.steps];
                      nextSteps[idx] = { ...step, landmark: e.target.value };
                      updateActiveCalRoute({ steps: nextSteps });
                    }}
                    placeholder="Landmark name (optional)"
                    className="w-full text-[10px] bg-white border border-[#DCE3E7] rounded-lg p-1 text-[#617184]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Action: Draw Guide Line Button */}
          <button
            onClick={() => {
              setIsDrawingRoute(true);
              setRouteDrawPoints(activeCalRoute.waypoints || []);
            }}
            className="w-full bg-[#17324D] hover:bg-[#1f4265] text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Footprints className="w-4 h-4 text-[#F2B544]" />
            <span>Draw Guide Line (Click Start & End on Map)</span>
          </button>

          {activeCalRoute.waypoints && activeCalRoute.waypoints.length >= 2 && (
            <div className="text-[10px] text-[#277A5B] font-bold bg-[#EBF3FF] p-2 rounded-xl text-center">
              ✓ Guide line set with {activeCalRoute.waypoints.length} points ({activeCalRoute.fromName} → {activeCalRoute.toName})
            </div>
          )}

          {/* Action: Save Walking Route & Steps */}
          <div className="pt-2 border-t">
            <button
              onClick={() => persistRoutes(walkingRoutes)}
              className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              {routesSavedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{routesSavedSuccess ? 'Saved & Applied!' : '💾 Save Walking Route & Steps'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Floating Controls (Zoom + Calibrator Toggle) ── */}
      <div
        className="absolute right-4 flex flex-col gap-2"
        style={{ zIndex: 1000, bottom: isNavigating ? '8rem' : '2rem' }}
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
        {!isNavigating && (
          <button
            onClick={onLocateMe}
            className="w-10 h-10 rounded-xl bg-[#2878D0] text-white shadow-lg border-2 border-white flex items-center justify-center hover:bg-[#1f63b0] active:scale-95 transition-all"
            title="Start Navigation Guide"
          >
            <Navigation className="w-5 h-5 fill-white" />
          </button>
        )}
      </div>

      {/* ── Walking Calibrator & Coordinates Bar (Bottom-Left) ── */}
      <div
        className="absolute left-4 bottom-6 flex items-center gap-2"
        style={{ zIndex: 1000 }}
      >
        <button
          onClick={() => setIsCalibrateOpen(!isCalibrateOpen)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black shadow-lg border transition-all ${
            isCalibrateOpen
              ? 'bg-[#17324D] text-[#F2B544] border-[#F2B544] ring-2 ring-[#F2B544]/20'
              : 'bg-white text-[#17324D] border-[#DCE3E7] hover:bg-[#F6F8F7]'
          }`}
          title="Open Walking Guideline Calibrator"
        >
          <Footprints className="w-4 h-4 text-[#2878D0]" />
          <span>Calibrate Walking Guide</span>
        </button>

        <button
          onClick={() => setMapType(mapType === 'satellite' ? 'streets' : 'satellite')}
          className="bg-white hover:bg-[#F6F8F7] text-[#17324D] border border-[#DCE3E7] shadow-lg px-2.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5"
          title="Toggle Satellite vs Street Map"
        >
          <span>{mapType === 'satellite' ? '🛰️ Satellite' : '🗺️ Streets'}</span>
        </button>

        <div className="bg-white/95 backdrop-blur-md px-2.5 py-2 rounded-xl border border-[#DCE3E7] shadow-md flex items-center gap-2 text-[11px] font-bold text-[#17324D] hidden sm:flex">
          <Compass className="w-4 h-4 text-[#277A5B]" />
          <span>7.0121° N, 125.4973° E (Z{zoomLevel})</span>
        </div>
      </div>
    </div>
  );
};
