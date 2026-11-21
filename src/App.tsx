import { useState } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CampusMap } from './components/CampusMap';
import { DestinationBoard } from './components/DestinationBoard';
import { FloorPlanModal } from './components/FloorPlanModal';
import { LocationModal } from './components/LocationModal';
import { ActiveDirections } from './components/ActiveDirections';
import { IndoorGuidance } from './components/IndoorGuidance';
import { BUILDINGS, CAMPUS_GATES } from './data/campusData';
import type { Building, CampusGate, CustomWalkingRoute, Floor, Room, SearchableItem } from './types/campus';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Selected Destination Entities
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Navigation & Modals State
  const [isFloorPlanOpen, setIsFloorPlanOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isIndoorGuidanceOpen, setIsIndoorGuidanceOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeWalkingRoute, setActiveWalkingRoute] = useState<CustomWalkingRoute | null>(null);

  // Handle building selection from map
  const handleSelectBuilding = (building: Building) => {
    setSelectedBuilding(building);
    const firstFloor = building.floors?.[0] || null;
    setSelectedFloor(firstFloor);
    setSelectedRoom(firstFloor?.rooms?.[0] || null);
  };

  // Handle search item selection (Section, Room, Office, Facility)
  const handleSelectSearchResult = (item: SearchableItem) => {
    const targetBuilding = BUILDINGS.find((b) => b.id === item.buildingId);
    if (!targetBuilding) return;

    setSelectedBuilding(targetBuilding);

    const targetFloor =
      targetBuilding.floors.find((f) => f.id === item.floorId) ||
      targetBuilding.floors[0] ||
      null;
    setSelectedFloor(targetFloor);

    const targetRoom =
      targetFloor?.rooms.find((r) => r.id === item.roomId) || null;
    setSelectedRoom(targetRoom);
  };

  // Start walking guide directly
  const handleStartDirections = () => {
    if (!userLocation) {
      setUserLocation(CAMPUS_GATES[0].coords);
    }
    setIsNavigating(true);
  };

  // Grant GPS Geolocation
  const handleGrantPermission = () => {
    setIsLocationModalOpen(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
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
  };

  // Manual Gate Selection (Gate 1 - Gate 6)
  const handleSelectManualGate = (gate: CampusGate) => {
    setIsLocationModalOpen(false);
    setUserLocation(gate.coords);
    setIsNavigating(true);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col bg-[#F6F8F7]">
      {/* App Header */}
      <Header
        onResetView={() => {
          setSelectedBuilding(null);
          setSelectedFloor(null);
          setSelectedRoom(null);
          setIsNavigating(false);
        }}
      />

      {/* Main Map View Area */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* Full-bleed Campus Map */}
        <CampusMap
          selectedBuilding={selectedBuilding}
          onSelectBuilding={handleSelectBuilding}
          userLocation={userLocation}
          isNavigating={isNavigating}
          destinationBuilding={selectedBuilding}
          onLocateMe={() => {
            if (selectedBuilding) {
              handleStartDirections();
            } else {
              setIsLocationModalOpen(true);
            }
          }}
          onActiveRouteChanged={setActiveWalkingRoute}
        />

        {/* Floating Search Bar (Top Overlay) */}
        {!isNavigating && (
          <div className="absolute top-4 left-4 right-4 max-w-lg mx-auto" style={{ zIndex: 1000 }}>
            <SearchBar
              onSelectResult={handleSelectSearchResult}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        )}

        {/* Floating Active Directions Card (When Navigating) */}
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

        {/* Unified Destination & Navigation Board (When Building or Section is Selected) */}
        {!isNavigating && selectedBuilding && (
          <div className="absolute bottom-4 left-4 right-4 max-w-lg mx-auto" style={{ zIndex: 1000 }}>
            <DestinationBoard
              building={selectedBuilding}
              selectedFloor={selectedFloor}
              selectedRoom={selectedRoom}
              onSelectFloor={(floor) => {
                setSelectedFloor(floor);
                setSelectedRoom(floor.rooms[0] || null);
              }}
              onSelectRoom={(room) => setSelectedRoom(room)}
              onNavigate={handleStartDirections}
              onOpenFloorPlan={() => setIsFloorPlanOpen(true)}
              onClose={() => {
                setSelectedBuilding(null);
                setSelectedFloor(null);
                setSelectedRoom(null);
              }}
            />
          </div>
        )}
      </div>

      {/* Floor Plan & Classrooms Layout Modal */}
      {isFloorPlanOpen && selectedBuilding && selectedFloor && (
        <FloorPlanModal
          building={selectedBuilding}
          floor={selectedFloor}
          selectedRoom={selectedRoom}
          onSelectFloor={(floor) => setSelectedFloor(floor)}
          onSelectRoom={(room) => setSelectedRoom(room)}
          onRequestDirections={() => {
            setIsFloorPlanOpen(false);
            handleStartDirections();
          }}
          onClose={() => setIsFloorPlanOpen(false)}
        />
      )}

      {/* Starting Location / Gate Modal */}
      {isLocationModalOpen && (
        <LocationModal
          destinationBuilding={selectedBuilding || BUILDINGS[0]}
          onGrantPermission={handleGrantPermission}
          onSelectManualGate={handleSelectManualGate}
          onClose={() => setIsLocationModalOpen(false)}
        />
      )}

      {/* Indoor Guidance Handover Modal */}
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
