import React from 'react';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';
import type { Building, Floor, NavView, Room } from '../types/campus';

interface NavBreadcrumbProps {
  view: NavView;
  building: Building | null;
  floor: Floor | null;
  room: Room | null;
  onBack: () => void;
  onClose: () => void;
  onGoToFloors: () => void;
  onGoToRooms: () => void;
}

export const NavBreadcrumb: React.FC<NavBreadcrumbProps> = ({
  view,
  building,
  floor,
  room,
  onBack,
  onClose,
  onGoToFloors,
  onGoToRooms,
}) => {
  const crumbClass =
    'truncate max-w-[90px] sm:max-w-[140px] hover:text-[#17324D] transition-colors';

  return (
    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#DCE3E7] bg-[#F6F8F7]">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="p-1.5 -ml-1 rounded-full text-[#17324D] hover:bg-white active:scale-90 transition-all shrink-0"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>

      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 text-[11px] font-semibold text-[#617184] min-w-0 flex-1 overflow-hidden"
      >
        <span className="shrink-0">Map</span>

        {building && (
          <>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <button
              onClick={onGoToFloors}
              className={`${crumbClass} ${view === 'floors' ? 'text-[#17324D] font-black' : ''}`}
            >
              {building.shortName}
            </button>
          </>
        )}

        {floor && view !== 'floors' && (
          <>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <button
              onClick={onGoToRooms}
              className={`${crumbClass} ${view === 'rooms' ? 'text-[#17324D] font-black' : ''}`}
            >
              {floor.label}
            </button>
          </>
        )}

        {room && view === 'room-detail' && (
          <>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <span className={`${crumbClass} text-[#17324D] font-black`}>
              {room.roomNumber}
            </span>
          </>
        )}
      </nav>

      <button
        onClick={onClose}
        aria-label="Close and return to map"
        className="p-1.5 -mr-1 rounded-full text-[#617184] hover:bg-white hover:text-[#17324D] active:scale-90 transition-all shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
