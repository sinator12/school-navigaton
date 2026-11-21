import React from 'react';
import { X, Navigation, Layers, Sparkles, CheckCircle2 } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface DestinationBoardProps {
  building: Building;
  selectedFloor: Floor | null;
  selectedRoom: Room | null;
  onSelectFloor: (floor: Floor) => void;
  onSelectRoom: (room: Room) => void;
  onNavigate: () => void;
  onOpenFloorPlan: () => void;
  onClose: () => void;
}

export const DestinationBoard: React.FC<DestinationBoardProps> = ({
  building,
  selectedFloor,
  selectedRoom,
  onSelectFloor,
  onSelectRoom,
  onNavigate,
  onOpenFloorPlan,
  onClose,
}) => {
  const floors = building.floors || [];
  const currentFloor = selectedFloor || floors[0] || null;

  return (
    <div
      style={{ backgroundColor: '#ffffff', opacity: 1 }}
      className="rounded-3xl shadow-2xl border-2 border-[#17324D]/15 w-full max-w-lg mx-auto p-4 md:p-5 animate-in slide-in-from-bottom duration-200 select-none space-y-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-[#DCE3E7]">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F2B544]/20 border border-[#F2B544] flex items-center justify-center text-[#17324D] font-black text-xl shrink-0 mt-0.5 shadow-sm">
            🏫
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#277A5B]/15 text-[#277A5B] px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Destination Building
              </span>
              {building.isHighlightedExample && (
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#F2B544]/25 text-[#966304] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Target
                </span>
              )}
            </div>
            <h2 className="text-lg md:text-xl font-black text-[#17324D] tracking-tight mt-0.5">
              {building.name}
            </h2>
            <p className="text-xs text-[#617184] leading-snug">
              {building.description}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full text-[#617184] hover:bg-[#F6F8F7] hover:text-[#17324D] transition-colors"
          title="Close destination details"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Target Section Banner (if a room is selected) */}
      {selectedRoom && (
        <div className="bg-[#F2B544]/15 border-2 border-[#F2B544] rounded-2xl p-2.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#966304] block">
              ★ Target Destination
            </span>
            <span className="text-sm font-extrabold text-[#17324D]">
              {selectedRoom.name} ({selectedRoom.roomNumber})
            </span>
            <span className="text-[11px] text-[#617184] block">
              {currentFloor?.label} · {selectedRoom.type}
            </span>
          </div>
          <span className="text-xs font-black bg-[#F2B544] text-[#17324D] px-2 py-1 rounded-xl shadow-xs">
            Selected
          </span>
        </div>
      )}

      {/* Floor Level Selector */}
      {floors.length > 1 && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184]">
              Select Floor Level
            </span>
            <span className="text-[10px] text-[#617184]">
              {floors.length} Floors
            </span>
          </div>
          <div className="flex gap-1.5">
            {floors.map((floor) => {
              const isSelected = floor.id === currentFloor?.id;
              return (
                <button
                  key={floor.id}
                  onClick={() => onSelectFloor(floor)}
                  className={`flex-1 py-1.5 px-2 rounded-xl font-bold text-xs transition-all border ${
                    isSelected
                      ? 'bg-[#17324D] text-white border-[#17324D] shadow-sm'
                      : 'bg-[#F6F8F7] text-[#17324D] border-[#DCE3E7] hover:border-[#17324D]'
                  }`}
                >
                  <span>{floor.order}F ({floor.label.split(' ')[0]})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Classrooms & Sections Chips */}
      {currentFloor && currentFloor.rooms && currentFloor.rooms.length > 0 && (
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184] block mb-1">
            {currentFloor.label} — Classrooms & Sections
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
            {currentFloor.rooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              const isYakan = room.name.includes('Yakan');
              return (
                <button
                  key={room.id}
                  onClick={() => onSelectRoom(room)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1 ${
                    isSelected
                      ? 'bg-[#F2B544] text-[#17324D] border-[#F2B544] shadow-sm'
                      : isYakan
                      ? 'bg-[#F2B544]/15 border-[#F2B544] text-[#17324D] hover:bg-[#F2B544]/25'
                      : 'bg-[#F6F8F7] border-[#DCE3E7] text-[#17324D] hover:bg-white hover:border-[#277A5B]'
                  }`}
                >
                  {isYakan && <span>★</span>}
                  <span>{room.name}</span>
                  <span className="text-[10px] opacity-75 font-normal">({room.roomNumber})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons: Navigate & Floor Plan */}
      <div className="pt-2 border-t border-[#DCE3E7] grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          onClick={onNavigate}
          className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-3 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
        >
          <Navigation className="w-4 h-4 fill-white" />
          <span>Navigate to this Building</span>
        </button>

        <button
          onClick={onOpenFloorPlan}
          className="w-full bg-[#17324D] hover:bg-[#1f4265] text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
        >
          <Layers className="w-4 h-4 text-[#F2B544]" />
          <span>View Floor Plan & Classrooms</span>
        </button>
      </div>
    </div>
  );
};
