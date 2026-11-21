import React, { useState } from 'react';
import { X, Navigation, Layers, Sparkles, CheckCircle2, ChevronUp, ChevronDown } from 'lucide-react';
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
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className="rounded-2xl shadow-2xl border border-[#17324D]/20 w-full max-w-lg mx-auto animate-in slide-in-from-bottom duration-200 select-none overflow-hidden"
      style={{ backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)' }}
    >
      {/* Compact Header — always visible */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-[#F2B544]/20 border border-[#F2B544] flex items-center justify-center text-base shrink-0 shadow-sm">
              🏫
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[9px] font-black uppercase tracking-wider bg-[#277A5B]/15 text-[#277A5B] px-1.5 py-px rounded-full flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Destination
                </span>
                {building.isHighlightedExample && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-[#F2B544]/25 text-[#966304] px-1.5 py-px rounded-full flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" /> Target
                  </span>
                )}
              </div>
              <h2 className="text-sm font-black text-[#17324D] tracking-tight leading-tight truncate">
                {building.name}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-full text-[#617184] hover:bg-[#F6F8F7] hover:text-[#17324D] transition-colors"
              title={isExpanded ? 'Collapse' : 'Show details'}
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-[#617184] hover:bg-[#F6F8F7] hover:text-[#17324D] transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected room quick-line (visible even when collapsed) */}
        {selectedRoom && !isExpanded && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            <span className="text-[#966304] font-bold">★</span>
            <span className="font-bold text-[#17324D] truncate">{selectedRoom.name}</span>
            <span className="text-[10px] text-[#617184]">({selectedRoom.roomNumber})</span>
            <span className="text-[10px] text-[#617184]">· {currentFloor?.label}</span>
          </div>
        )}
      </div>

      {/* Expandable Details Section */}
      {isExpanded && (
        <div className="px-3 pb-2 space-y-2 max-h-[35vh] overflow-y-auto">
          {/* Description */}
          <p className="text-[11px] text-[#617184] leading-snug">{building.description}</p>

          {/* Target Section Banner */}
          {selectedRoom && (
            <div className="bg-[#F2B544]/15 border border-[#F2B544] rounded-xl p-2 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-black uppercase tracking-wider text-[#966304] block">
                  ★ Target Destination
                </span>
                <span className="text-xs font-extrabold text-[#17324D]">
                  {selectedRoom.name} ({selectedRoom.roomNumber})
                </span>
                <span className="text-[10px] text-[#617184] block">
                  {currentFloor?.label} · {selectedRoom.type}
                </span>
              </div>
              <span className="text-[10px] font-black bg-[#F2B544] text-[#17324D] px-1.5 py-0.5 rounded-lg shadow-xs">
                Selected
              </span>
            </div>
          )}

          {/* Floor Selector */}
          {floors.length > 1 && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#617184]">
                  Select Floor Level
                </span>
                <span className="text-[9px] text-[#617184]">{floors.length} Floors</span>
              </div>
              <div className="flex gap-1">
                {floors.map((floor) => {
                  const isSelected = floor.id === currentFloor?.id;
                  return (
                    <button
                      key={floor.id}
                      onClick={() => onSelectFloor(floor)}
                      className={`flex-1 py-1 px-1.5 rounded-lg font-bold text-[11px] transition-all border ${
                        isSelected
                          ? 'bg-[#17324D] text-white border-[#17324D] shadow-sm'
                          : 'bg-[#F6F8F7] text-[#17324D] border-[#DCE3E7] hover:border-[#17324D]'
                      }`}
                    >
                      {floor.order}F ({floor.label.split(' ')[0]})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Room Chips */}
          {currentFloor && currentFloor.rooms && currentFloor.rooms.length > 0 && (
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#617184] block mb-1">
                {currentFloor.label} — Sections & Rooms
              </span>
              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1">
                {currentFloor.rooms.map((room) => {
                  const isRoomSelected = selectedRoom?.id === room.id;
                  const isYakan = room.name.includes('Yakan');
                  return (
                    <button
                      key={room.id}
                      onClick={() => onSelectRoom(room)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all border flex items-center gap-0.5 ${
                        isRoomSelected
                          ? 'bg-[#F2B544] text-[#17324D] border-[#F2B544] shadow-sm'
                          : isYakan
                          ? 'bg-[#F2B544]/15 border-[#F2B544] text-[#17324D]'
                          : 'bg-[#F6F8F7] border-[#DCE3E7] text-[#17324D]'
                      }`}
                    >
                      {isYakan && <span>★</span>}
                      <span>{room.name}</span>
                      <span className="text-[9px] opacity-70 font-normal">({room.roomNumber})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons — always visible */}
      <div className="px-3 pb-3 pt-1 flex gap-2">
        <button
          onClick={onNavigate}
          className="flex-1 bg-[#277A5B] hover:bg-[#20674c] text-white py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
        >
          <Navigation className="w-3.5 h-3.5 fill-white" />
          <span>Navigate</span>
        </button>

        <button
          onClick={onOpenFloorPlan}
          className="flex-1 bg-[#17324D] hover:bg-[#1f4265] text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
        >
          <Layers className="w-3.5 h-3.5 text-[#F2B544]" />
          <span>Floor Plan</span>
        </button>
      </div>
    </div>
  );
};
