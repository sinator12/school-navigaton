import React from 'react';
import { NavBreadcrumb } from './NavBreadcrumb';
import { FloorSelectView } from './FloorSelectView';
import { RoomListView } from './RoomListView';
import { RoomDetailView } from './RoomDetailView';
import type { Building, Floor, NavView, Room, Section } from '../types/campus';

interface NavigationPanelProps {
  view: NavView;
  building: Building;
  floor: Floor | null;
  room: Room | null;
  section: Section | null;
  onSelectFloor: (floor: Floor) => void;
  onSelectRoom: (room: Room) => void;
  onSwitchFloor: (floor: Floor) => void;
  onBack: () => void;
  onClose: () => void;
  onGoToFloors: () => void;
  onGoToRooms: () => void;
  onNavigate: () => void;
  onOpenFloorPlan: (floor?: Floor) => void;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = ({
  view,
  building,
  floor,
  room,
  section,
  onSelectFloor,
  onSelectRoom,
  onSwitchFloor,
  onBack,
  onClose,
  onGoToFloors,
  onGoToRooms,
  onNavigate,
  onOpenFloorPlan,
}) => {
  if (view === 'map') return null;

  return (
    <div
      role="dialog"
      aria-label={`${building.name} navigation`}
      className="nav-panel rounded-t-3xl md:rounded-2xl shadow-2xl border border-[#17324D]/20 w-full max-w-lg mx-auto overflow-hidden flex flex-col max-h-[72vh] md:max-h-[76vh]"
      style={{ backgroundColor: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(12px)' }}
    >
      {/* Mobile drag handle */}
      <div className="w-10 h-1.5 bg-[#DCE3E7] rounded-full mx-auto mt-2 mb-1 shrink-0 md:hidden" />

      <NavBreadcrumb
        view={view}
        building={building}
        floor={floor}
        room={room}
        onBack={onBack}
        onClose={onClose}
        onGoToFloors={onGoToFloors}
        onGoToRooms={onGoToRooms}
      />

      {/* Step views — key forces a fresh fade-in per step */}
      <div key={view} className="nav-step flex flex-col min-h-0 flex-1">
        {view === 'floors' && (
          <FloorSelectView
            building={building}
            onSelectFloor={onSelectFloor}
            onNavigateToBuilding={onNavigate}
            onOpenFloorPlan={(f) => onOpenFloorPlan(f)}
          />
        )}

        {view === 'rooms' && floor && (
          <RoomListView
            building={building}
            floor={floor}
            onSelectRoom={onSelectRoom}
            onSwitchFloor={onSwitchFloor}
          />
        )}

        {view === 'room-detail' && floor && room && (
          <RoomDetailView
            building={building}
            floor={floor}
            room={room}
            section={section}
            onNavigate={onNavigate}
            onOpenFloorPlan={() => onOpenFloorPlan(floor)}
          />
        )}
      </div>
    </div>
  );
};
