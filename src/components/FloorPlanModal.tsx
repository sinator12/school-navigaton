import React from 'react';
import { X, Navigation, Layers } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface FloorPlanModalProps {
  building: Building;
  floor: Floor;
  selectedRoom: Room | null;
  onSelectFloor: (floor: Floor) => void;
  onSelectRoom: (room: Room) => void;
  onRequestDirections: () => void;
  onClose: () => void;
}

export const FloorPlanModal: React.FC<FloorPlanModalProps> = ({
  building,
  floor,
  selectedRoom,
  onSelectFloor,
  onSelectRoom,
  onRequestDirections,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#17324D]/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#DCE3E7] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#17324D] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#F2B544]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F2B544]">
                Floor Plan View
              </div>
              <h3 className="text-base font-extrabold tracking-tight">
                {building.name} — {floor.label}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floor Level Switcher */}
        <div className="bg-[#F6F8F7] px-4 py-2 border-b border-[#DCE3E7] flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-bold text-[#617184] uppercase tracking-wider mr-1">
            Floor:
          </span>
          {building.floors.map((f) => (
            <button
              key={f.id}
              onClick={() => onSelectFloor(f)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                f.id === floor.id
                  ? 'bg-[#277A5B] text-white shadow-sm'
                  : 'bg-white text-[#17324D] border border-[#DCE3E7] hover:border-[#277A5B]'
              }`}
            >
              {f.order}F ({f.label.split(' ')[0]})
            </button>
          ))}
        </div>

        {/* Floor Plan Canvas Area */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col items-center">
          <div className="w-full bg-[#F0EDE8] rounded-2xl p-4 border border-[#DCE3E7] relative shadow-inner">
            <svg
              viewBox="0 0 1000 600"
              className="w-full h-auto max-h-[360px]"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <pattern id="gridFloor" width="20" height="20" patternUnits="userSpaceOnUse">
                  <rect width="20" height="20" fill="#E8E3DC" />
                  <line x1="0" y1="0" x2="20" y2="0" stroke="#DFD9D0" strokeWidth="0.8" />
                  <line x1="0" y1="0" x2="0" y2="20" stroke="#DFD9D0" strokeWidth="0.8" />
                </pattern>
              </defs>

              {/* Floor Base */}
              <rect x="10" y="10" width="980" height="580" rx="12" fill="url(#gridFloor)" stroke="#A09080" strokeWidth="3" />

              {/* Central Hallway / Corridor */}
              <rect x="10" y="270" width="980" height="60" fill="#D4CFC8" opacity="0.9" />
              <text x="500" y="306" textAnchor="middle" fill="#8C8275" fontSize="14" fontWeight="800" letterSpacing="6">
                CENTRAL CORRIDOR / HALLWAY
              </text>

              {/* Entrance Point Marker */}
              <g transform="translate(500, 560)">
                <rect x="-80" y="0" width="160" height="30" rx="6" fill="#2878D0" />
                <text x="0" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
                  ▲ MAIN ENTRANCE
                </text>
              </g>

              {/* Stairs Marker */}
              <g transform="translate(930, 270)">
                <rect x="0" y="0" width="50" height="60" rx="4" fill="#C5BCB2" stroke="#A09080" strokeWidth="1.5" />
                <text x="25" y="36" textAnchor="middle" fill="#17324D" fontSize="18">
                  🚶
                </text>
              </g>

              {/* Rooms Render */}
              {floor.rooms.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                const isYakan = room.name.includes('Yakan');
                const { x, y, width, height } = room.bounds;

                return (
                  <g
                    key={room.id}
                    onClick={() => onSelectRoom(room)}
                    className="cursor-pointer transition-all"
                  >
                    {/* Room Box */}
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="8"
                      fill={
                        isSelected
                          ? '#F2B544'
                          : isYakan
                          ? 'rgba(242,181,68,0.3)'
                          : '#FFFFFF'
                      }
                      fillOpacity={isSelected ? 0.35 : 1}
                      stroke={isSelected ? '#F2B544' : isYakan ? '#F2B544' : '#C8C0B4'}
                      strokeWidth={isSelected ? '4' : isYakan ? '3' : '2'}
                      className="transition-all hover:stroke-[#277A5B]"
                    />

                    {/* Room Label */}
                    <text
                      x={x + width / 2}
                      y={y + height / 2 - 12}
                      textAnchor="middle"
                      fill="#17324D"
                      fontSize={width > 300 ? '20' : '17'}
                      fontWeight="800"
                    >
                      {room.name}
                    </text>

                    {/* Room Number */}
                    <text
                      x={x + width / 2}
                      y={y + height / 2 + 12}
                      textAnchor="middle"
                      fill="#617184"
                      fontSize="14"
                      fontWeight="600"
                    >
                      {room.roomNumber}
                    </text>

                    {/* Star Badge for Yakan */}
                    {isYakan && (
                      <g transform={`translate(${x + width / 2 - 15}, ${y + height / 2 + 30})`}>
                        <circle cx="15" cy="15" r="14" fill="#F2B544" />
                        <text x="15" y="21" textAnchor="middle" fill="#17324D" fontSize="14" fontWeight="900">
                          ★
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-xs text-[#617184]">
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 rounded bg-[#F2B544]/35 border-2 border-[#F2B544]" />
              <span>Selected Room / Destination</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 rounded bg-white border border-[#C8C0B4]" />
              <span>Classroom / Office</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>🚶</span>
              <span>Stairs / Access</span>
            </div>
          </div>
        </div>

        {/* Selected Room Details Bottom Strip */}
        <div className="p-4 bg-[#F6F8F7] border-t border-[#DCE3E7] flex flex-col md:flex-row items-center justify-between gap-3">
          {selectedRoom ? (
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-1.5">
                <span className="text-sm font-extrabold text-[#17324D]">
                  {selectedRoom.name}
                </span>
                <span className="text-xs text-[#617184]">
                  ({selectedRoom.roomNumber})
                </span>
                {selectedRoom.name === 'Yakan' && (
                  <span className="bg-[#F2B544]/20 text-[#966304] text-[10px] font-bold px-1.5 rounded-full">
                    ★ Target
                  </span>
                )}
              </div>
              <div className="text-xs text-[#617184]">
                {building.name} · {floor.label}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#617184] text-center md:text-left">
              Tap any room on the floor plan above to select it
            </div>
          )}

          <button
            onClick={onRequestDirections}
            className="w-full md:w-auto bg-[#277A5B] hover:bg-[#20674c] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Navigate to this Room</span>
          </button>
        </div>
      </div>
    </div>
  );
};
