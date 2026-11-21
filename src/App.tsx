import { useState } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CampusMap } from './components/CampusMap';
import { BuildingDrawer } from './components/BuildingDrawer';
import { FloorPlanModal } from './components/FloorPlanModal';
import { DestinationCard } from './components/DestinationCard';
import { LocationModal } from './components/LocationModal';
import { ActiveDirections } from './components/ActiveDirections';
import { IndoorGuidance } from './components/IndoorGuidance';
import { BUILDINGS, CAMPUS_GATES } from './data/campusData';
import type { Building, CampusGate, CustomWalkingRoute, Floor, Room, SearchableItem } from './types/campus';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Selected Building state
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
  // Destination details state
  const [destinationItem, setDestinationItem] = useState<{
    title: string;
    building: Building;
    floor: Floor;
    room: Room | null;
  } | null>(null);

  // Modals & Navigation state
  const [isFloorPlanOpen, setIsFloorPlanOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isIndoorGuidanceOpen, setIsIndoorGuidanceOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeWalkingRoute, setActiveWalkingRoute] = useState<CustomWalkingRoute | null>(null);

  // Handle building selection from map or search
  const handleSelectBuilding = (building: Building) => {
    setSelectedBuilding(building);
    const firstFloor = building.floors?.[0] || null;
    setSelectedFloor(firstFloor);
    setSelectedRoom(firstFloor?.rooms?.[0] || null);
    setDestinationItem(null);
  };

  // Handle search item selection
  const handleSelectSearchResult = (item: SearchableItem) => {
    const targetBuilding = BUILDINGS.find((b) => b.id === item.buildingId);
    if (!targetBuilding) return;

    setSelectedBuilding(targetBuilding);

    const targetFloor =
      targetBuilding.floors.find((f) => f.id === item.floorId) ||
      targetBuilding.floors[0] || null;
    setSelectedFloor(targetFloor);

    const targetRoom =
      targetFloor?.rooms.find((r) => r.id === item.roomId) || null;
    setSelectedRoom(targetRoom);

    // Open Destination Card
    if (targetFloor) {
      setDestinationItem({
        title: item.title,
        building: targetBuilding,
        floor: targetFloor,
        room: targetRoom,
      });
    }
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
          // Fallback to Exit Gate 1 (Main Road)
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
          setDestinationItem(null);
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
          <div className="absolute top-4 left-4 right-4 max-w-lg mx-auto z-30">
            <SearchBar
              onSelectResult={handleSelectSearchResult}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        )}

        {/* Floating Active Directions Card (Bottom Overlay when Navigating) */}
        {isNavigating && selectedBuilding && (
          <div className="absolute bottom-4 left-4 right-4 max-w-md mx-auto z-30">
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

        {/* Destination Details Card (When a search result is picked) */}
        {!isNavigating && destinationItem && (
          <div className="absolute bottom-4 left-4 right-4 max-w-md mx-auto z-30">
            <DestinationCard
              destinationName={destinationItem.title}
              building={destinationItem.building}
              floor={destinationItem.floor}
              room={destinationItem.room}
              onOpenFloorPlan={() => setIsFloorPlanOpen(true)}
              onRequestDirections={handleStartDirections}
              onClose={() => setDestinationItem(null)}
            />
          </div>
        )}

        {/* Building Details Bottom Sheet (When building is selected and not navigating) */}
        {!isNavigating && !destinationItem && selectedBuilding && (
          <div className="absolute bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none">
            <div className="pointer-events-auto w-full max-w-lg md:max-w-md">
              <BuildingDrawer
                building={selectedBuilding}
                selectedFloorId={selectedFloor?.id || null}
                onSelectFloor={(floor) => {
                  setSelectedFloor(floor);
                  setSelectedRoom(floor.rooms[0] || null);
                }}
                selectedRoom={selectedRoom}
                onSelectRoom={(room) => setSelectedRoom(room)}
                onOpenFloorPlan={() => setIsFloorPlanOpen(true)}
                onRequestDirections={handleStartDirections}
                onClose={() => {
                  setSelectedBuilding(null);
                  setSelectedFloor(null);
                  setSelectedRoom(null);
                }}
              />
            </div>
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
