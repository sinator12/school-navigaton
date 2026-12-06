import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CampusMap } from './components/CampusMap';
import { NavigationPanel } from './components/NavigationPanel';
import { FloorPlanModal } from './components/FloorPlanModal';
import { LocationModal } from './components/LocationModal';
import { ActiveDirections } from './components/ActiveDirections';
import { IndoorGuidance } from './components/IndoorGuidance';
import {
  BUILDINGS,
  CAMPUS_GATES,
  getSectionForRoom,
  getSortedFloors,
} from './data/campusData';
import type {
  Building,
  CampusGate,
  CustomWalkingRoute,
  Floor,
  NavView,
  Room,
  SearchableItem,
} from './types/campus';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // ─── Building → Floor → Room flow ───
  const [navView, setNavView] = useState<NavView>('map');
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // ─── Modals & navigation ───
  const [isFloorPlanOpen, setIsFloorPlanOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isIndoorGuidanceOpen, setIsIndoorGuidanceOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeWalkingRoute, setActiveWalkingRoute] = useState<CustomWalkingRoute | null>(null);

  const pushedViewRef = useRef<NavView>('map');
  const selectedSection = selectedRoom ? getSectionForRoom(selectedRoom) : null;

  // ─── STEP 1: building clicked on the map ───
  // Does NOT auto-pick a floor or room — that would skip the flow.
  const handleSelectBuilding = useCallback((building: Building) => {
    setSelectedBuilding(building);
    setSelectedFloor(null);
    setSelectedRoom(null);
    setNavView('floors');
  }, []);

  // ─── STEP 2: floor chosen ───
  const handleSelectFloor = useCallback((floor: Floor) => {
    setSelectedFloor(floor);
    setSelectedRoom(null);
    setNavView('rooms');
  }, []);

  // Floor switcher inside the room list — stays on the room list.
  const handleSwitchFloor = useCallback((floor: Floor) => {
    setSelectedFloor(floor);
    setSelectedRoom(null);
  }, []);

  // ─── STEP 3: room chosen ───
  const handleSelectRoom = useCallback((room: Room) => {
    setSelectedRoom(room);
    setNavView('room-detail');
  }, []);

  // ─── Back / close ───
  const handleBack = useCallback(() => {
    setNavView((current) => {
      if (current === 'room-detail') {
        setSelectedRoom(null);
        return 'rooms';
      }
      if (current === 'rooms') {
        setSelectedFloor(null);
        return 'floors';
      }
      // 'floors' → back to the map
      setSelectedBuilding(null);
      setSelectedFloor(null);
      setSelectedRoom(null);
      return 'map';
    });
  }, []);

  const handleCloseFlow = useCallback(() => {
    setNavView('map');
    setSelectedBuilding(null);
    setSelectedFloor(null);
    setSelectedRoom(null);
    setIsNavigating(false);
  }, []);

  // Breadcrumb jumps
  const handleGoToFloors = useCallback(() => {
    setSelectedFloor(null);
    setSelectedRoom(null);
    setNavView('floors');
  }, []);

  const handleGoToRooms = useCallback(() => {
    setSelectedRoom(null);
    setNavView('rooms');
  }, []);

  // ─── Search result → jump straight to the deepest known step ───
  const handleSelectSearchResult = useCallback((item: SearchableItem) => {
    const targetBuilding = BUILDINGS.find((b) => b.id === item.buildingId);
    if (!targetBuilding) return;

    setSelectedBuilding(targetBuilding);

    const floors = getSortedFloors(targetBuilding);
    const targetFloor = floors.find((f) => f.id === item.floorId) ?? null;

    if (!targetFloor) {
      setSelectedFloor(null);
      setSelectedRoom(null);
      setNavView('floors');
      return;
    }

    setSelectedFloor(targetFloor);

    const targetRoom = targetFloor.rooms.find((r) => r.id === item.roomId) ?? null;
    if (targetRoom) {
      setSelectedRoom(targetRoom);
      setNavView('room-detail');
    } else {
      setSelectedRoom(null);
      setNavView('rooms');
    }
  }, []);

  // ─── Walking guide handover (unchanged behaviour) ───
  const handleStartDirections = useCallback(() => {
    if (!userLocation) setUserLocation(CAMPUS_GATES[0].coords);
    setIsNavigating(true);
  }, [userLocation]);

  const handleGrantPermission = useCallback(() => {
    setIsLocationModalOpen(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setIsNavigating(true);
        },
        () => {
          setUserLocation(CAMPUS_GATES[0].coords);
          setIsNavigating(true);
        },
        { timeout: 8000 }
      );
    } else {
      setUserLocation(CAMPUS_GATES[0].coords);
      setIsNavigating(true);
    }
  }, []);

  const handleSelectManualGate = useCallback((gate: CampusGate) => {
    setIsLocationModalOpen(false);
    setUserLocation(gate.coords);
    setIsNavigating(true);
  }, []);

  // ─── Floor plan modal: needs a floor; fall back to the first one ───
  const handleOpenFloorPlan = useCallback(
    (floor?: Floor) => {
      const target = floor ?? selectedFloor ?? (selectedBuilding ? getSortedFloors(selectedBuilding)[0] : null);
      if (!target) return;
      setSelectedFloor(target);
      setIsFloorPlanOpen(true);
    },
    [selectedBuilding, selectedFloor]
  );

  // ─── Esc key = back one step (or close the top-most modal) ───
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isIndoorGuidanceOpen) { setIsIndoorGuidanceOpen(false); return; }
      if (isFloorPlanOpen) { setIsFloorPlanOpen(false); return; }
      if (isLocationModalOpen) { setIsLocationModalOpen(false); return; }
      if (isNavigating) { setIsNavigating(false); return; }
      if (navView !== 'map') handleBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBack, isFloorPlanOpen, isIndoorGuidanceOpen, isLocationModalOpen, isNavigating, navView]);

  // ─── Android / browser back button pops one step instead of leaving ───
  useEffect(() => {
    if (navView === 'map') {
      pushedViewRef.current = 'map';
      return;
    }

    if (pushedViewRef.current !== navView) {
      window.history.pushState({ navView }, '');
      pushedViewRef.current = navView;
    }

    const onPopState = () => {
      pushedViewRef.current = 'map';
      handleBack();
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navView, handleBack]);

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col bg-[#F6F8F7]">
      <Header onResetView={handleCloseFlow} />

      <div className="relative flex-1 w-full h-full overflow-hidden">
        <CampusMap
          selectedBuilding={selectedBuilding}
          onSelectBuilding={handleSelectBuilding}
          userLocation={userLocation}
          isNavigating={isNavigating}
          destinationBuilding={selectedBuilding}
          onLocateMe={() => {
            if (selectedBuilding) handleStartDirections();
            else setIsLocationModalOpen(true);
          }}
          onActiveRouteChanged={setActiveWalkingRoute}
        />

        {/* Search bar — hidden while navigating */}
        {!isNavigating && (
          <div className="absolute top-4 left-4 right-4 max-w-lg mx-auto" style={{ zIndex: 1000 }}>
            <SearchBar
              onSelectResult={handleSelectSearchResult}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        )}

        {/* Active turn-by-turn card */}
        {isNavigating && selectedBuilding && (
          <div className="absolute bottom-4 left-4 right-4 max-w-md mx-auto" style={{ zIndex: 1000 }}>
            <ActiveDirections
              destinationBuilding={selectedBuilding}
              destinationRoom={selectedRoom}
              activeRoute={activeWalkingRoute}
              onStopDirections={() => setIsNavigating(false)}
              onOpenIndoorGuidance={() => setIsIndoorGuidanceOpen(true)}
              onChangeGate={() => setIsLocationModalOpen(true)}
            />
          </div>
        )}

        {/* Building → Floor → Room panel */}
        {!isNavigating && selectedBuilding && navView !== 'map' && (
          <div
            className="absolute bottom-0 md:bottom-4 left-0 md:left-4 right-0 md:right-4 max-w-lg mx-auto"
            style={{ zIndex: 1000 }}
          >
            <NavigationPanel
              view={navView}
              building={selectedBuilding}
              floor={selectedFloor}
              room={selectedRoom}
              section={selectedSection}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
              onSwitchFloor={handleSwitchFloor}
              onBack={handleBack}
              onClose={handleCloseFlow}
              onGoToFloors={handleGoToFloors}
              onGoToRooms={handleGoToRooms}
              onNavigate={handleStartDirections}
              onOpenFloorPlan={handleOpenFloorPlan}
            />
          </div>
        )}
      </div>

      {/* Floor plan modal */}
      {isFloorPlanOpen && selectedBuilding && selectedFloor && (
        <FloorPlanModal
          building={selectedBuilding}
          floor={selectedFloor}
          selectedRoom={selectedRoom}
          onSelectFloor={(floor) => {
            setSelectedFloor(floor);
            setSelectedRoom(null);
          }}
          onSelectRoom={(room) => {
            setSelectedRoom(room);
            setNavView('room-detail');
            setIsFloorPlanOpen(false);
          }}
          onRequestDirections={() => {
            setIsFloorPlanOpen(false);
            handleStartDirections();
          }}
          onClose={() => setIsFloorPlanOpen(false)}
        />
      )}

      {/* Gate / start location modal */}
      {isLocationModalOpen && (
        <LocationModal
          destinationBuilding={selectedBuilding || BUILDINGS[0]}
          onGrantPermission={handleGrantPermission}
          onSelectManualGate={handleSelectManualGate}
          onClose={() => setIsLocationModalOpen(false)}
        />
      )}

      {/* Indoor guidance handover */}
      {isIndoorGuidanceOpen && selectedBuilding && selectedFloor && (
        <IndoorGuidance
          building={selectedBuilding}
          floor={selectedFloor}
          room={selectedRoom}
          onClose={() => {
            setIsIndoorGuidanceOpen(false);
            setIsNavigating(false);
          }}
        />
      )}
    </div>
  );
}
export default App;
