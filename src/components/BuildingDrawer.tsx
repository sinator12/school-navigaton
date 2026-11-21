import React from 'react';
import { X, Layers, Navigation, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface BuildingDrawerProps {
  building: Building;
  selectedFloorId: string | null;
  onSelectFloor: (floor: Floor) => void;
  selectedRoom: Room | null;
  onSelectRoom: (room: Room) => void;
  onOpenFloorPlan: () => void;
  onRequestDirections: () => void;
  onClose: () => void;
}

export const BuildingDrawer: React.FC<BuildingDrawerProps> = ({
  building,
  selectedFloorId,
  onSelectFloor,
  selectedRoom,
  onSelectRoom,
  onOpenFloorPlan,
  onRequestDirections,
  onClose,
}) => {
  const floors = building.floors || [];
  const currentFloor =
    floors.find((f) => f.id === selectedFloorId) ||
    floors[0] ||
    null;

  return (
    <div className="bg-white rounded-t-3xl md:rounded-2xl shadow-2xl border border-[#DCE3E7] w-full max-w-lg mx-auto md:max-w-md max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
      {/* Drag handle on mobile */}
      <div className="w-10 h-1.5 bg-[#DCE3E7] rounded-full mx-auto my-2.5 shrink-0 md:hidden" />

      {/* Header */}
      <div className="p-4 border-b border-[#DCE3E7] flex items-start justify-between bg-[#F6F8F7]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-[#277A5B]/10 text-[#277A5B] px-2 py-0.5 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Campus Building
            </span>
            {building.isHighlightedExample && (
              <span className="text-[11px] font-bold uppercase tracking-wider bg-[#F2B544]/20 text-[#966304] px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Selected Target
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-[#17324D] tracking-tight">
            {building.name}
          </h2>
          <p className="text-xs text-[#617184] mt-0.5">
            {building.description}
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full text-[#617184] hover:bg-white hover:text-[#17324D] transition-colors"
          title="Close details"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 overflow-y-auto flex-1 space-y-4">
        {/* Floor Selection Chips */}
        {floors.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#617184]">
                Select Floor Level
              </span>
              <span className="text-xs text-[#617184]">
                {floors.length} {floors.length === 1 ? 'Floor' : 'Floors'} available
              </span>
            </div>
            <div className="flex gap-2">
              {floors.map((floor) => {
                const isSelected = floor.id === currentFloor?.id;
                return (
                  <button
                    key={floor.id}
                    onClick={() => onSelectFloor(floor)}
                    className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center transition-all border ${
                      isSelected
                        ? 'bg-[#277A5B] text-white border-[#277A5B] shadow-md scale-[1.02]'
                        : 'bg-[#F6F8F7] text-[#17324D] border-[#DCE3E7] hover:border-[#277A5B]'
                    }`}
                  >
                    <span className="text-sm">{floor.order}F</span>
                    <span className="text-[10px] font-normal opacity-90 truncate max-w-full">
                      {floor.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Rooms / Sections in current floor */}
        {currentFloor && currentFloor.rooms && currentFloor.rooms.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#617184]">
                {currentFloor.label} — Sections & Rooms
              </span>
              <span className="text-xs text-[#277A5B] font-semibold">
                {currentFloor.rooms.length} destinations
              </span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {currentFloor.rooms.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                const isYakan = room.name === 'Yakan' || room.name.includes('Yakan');
                return (
                  <div
                    key={room.id}
                    onClick={() => onSelectRoom(room)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#F2B544]/15 border-[#F2B544] ring-2 ring-[#F2B544]/20'
                        : isYakan
                        ? 'bg-[#F2B544]/5 border-[#F2B544]/40 hover:bg-[#F2B544]/15'
                        : 'bg-[#F6F8F7] border-[#DCE3E7] hover:bg-white hover:border-[#277A5B]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#17324D]">
                          {room.name}
                        </span>
                        {isYakan && (
                          <span className="bg-[#F2B544] text-[#17324D] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                            ★ Primary Target
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#617184]">
                        {room.roomNumber} · {room.type}
                        {room.description ? ` (${room.description})` : ''}
                      </div>
                    </div>
                    <ArrowRight className={`w-4 h-4 ${isSelected ? 'text-[#17324D]' : 'text-[#617184]'}`} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-4 border-t border-[#DCE3E7] bg-white space-y-2">
        <button
          onClick={onOpenFloorPlan}
          className="w-full bg-[#17324D] hover:bg-[#1f4265] text-white py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Layers className="w-4 h-4 text-[#F2B544]" />
          <span>View Floor Plan & Classrooms Layout</span>
        </button>

        <button
          onClick={onRequestDirections}
          className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
        >
          <Navigation className="w-4 h-4" />
          <span>Start Walking Guide to {selectedRoom ? selectedRoom.name : building.shortName}</span>
        </button>
      </div>
    </div>
  );
};
