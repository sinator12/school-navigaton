import React from 'react';
import { Building2, ChevronRight, Layers, Navigation } from 'lucide-react';
import type { Building, Floor } from '../types/campus';

interface FloorSelectViewProps {
  building: Building;
  onSelectFloor: (floor: Floor) => void;
  onNavigateToBuilding: () => void;
  onOpenFloorPlan: (floor: Floor) => void;
}

export const FloorSelectView: React.FC<FloorSelectViewProps> = ({
  building,
  onSelectFloor,
  onNavigateToBuilding,
  onOpenFloorPlan,
}) => {
  // Display top floor first — matches how a building looks from outside.
  const floorsTopDown = [...building.floors].sort((a, b) => b.order - a.order);
  const totalRooms = building.floors.reduce((n, f) => n + f.rooms.length, 0);

  return (
    <div className="flex flex-col min-h-0">
      {/* Building header */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#277A5B]/12 border border-[#277A5B]/35 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-[#277A5B]" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black text-[#17324D] leading-tight truncate">
              {building.name}
            </h2>
            <p className="text-[11px] text-[#617184] leading-snug line-clamp-2">
              {building.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-[#17324D]/8 text-[#17324D] px-2 py-0.5 rounded-full">
            {building.floors.length} {building.floors.length === 1 ? 'Floor' : 'Floors'}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-[#277A5B]/12 text-[#277A5B] px-2 py-0.5 rounded-full">
            {totalRooms} Rooms
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F6F8F7] text-[#617184] px-2 py-0.5 rounded-full capitalize">
            {building.category}
          </span>
        </div>
      </div>

      {/* Floor list */}
      <div className="px-4 pb-2 overflow-y-auto flex-1 min-h-0">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#617184] block mb-1.5">
          Select a floor
        </span>

        <div className="space-y-2">
          {floorsTopDown.map((floor) => (
            <div
              key={floor.id}
              className="group w-full bg-white border border-[#DCE3E7] rounded-2xl overflow-hidden hover:border-[#277A5B] hover:shadow-md transition-all"
            >
              <button
                onClick={() => onSelectFloor(floor)}
                className="w-full p-3 flex items-center gap-3 text-left active:scale-[0.99] transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-[#17324D] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                  <span className="text-base font-black leading-none">{floor.order}</span>
                  <span className="text-[8px] font-bold uppercase tracking-wide opacity-80">
                    Floor
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#17324D] truncate">
                    {floor.label}
                  </div>
                  <div className="text-[11px] text-[#617184]">
                    {floor.rooms.length} {floor.rooms.length === 1 ? 'room' : 'rooms'} ·{' '}
                    {floor.rooms.map((r) => r.roomNumber).join(', ')}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#617184] group-hover:text-[#277A5B] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              <button
                onClick={() => onOpenFloorPlan(floor)}
                className="w-full px-3 py-1.5 border-t border-[#DCE3E7] bg-[#F6F8F7] text-[10px] font-bold text-[#17324D] uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-[#EEF2F0] transition-colors"
              >
                <Layers className="w-3 h-3 text-[#F2B544]" />
                View floor plan
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer action */}
      <div className="px-4 pt-2 pb-3 border-t border-[#DCE3E7] bg-white shrink-0">
        <button
          onClick={onNavigateToBuilding}
          className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
        >
          <Navigation className="w-3.5 h-3.5 fill-white" />
          <span>Walk me to {building.shortName}</span>
        </button>
      </div>
    </div>
  );
};
