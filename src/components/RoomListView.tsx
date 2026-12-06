import React from 'react';
import type { ComponentType } from 'react';
import { ChevronRight, DoorOpen, FlaskConical, Briefcase, Dumbbell } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface RoomListViewProps {
  building: Building;
  floor: Floor;
  onSelectRoom: (room: Room) => void;
  onSwitchFloor: (floor: Floor) => void;
}

const ROOM_ICON: Record<Room['type'], ComponentType<{ className?: string }>> = {
  classroom: DoorOpen,
  laboratory: FlaskConical,
  office: Briefcase,
  facility: Dumbbell,
};

const ROOM_TONE: Record<Room['type'], string> = {
  classroom: 'bg-[#277A5B]/12 text-[#277A5B] border-[#277A5B]/30',
  laboratory: 'bg-[#2878D0]/12 text-[#2878D0] border-[#2878D0]/30',
  office: 'bg-[#966304]/12 text-[#966304] border-[#966304]/30',
  facility: 'bg-[#17324D]/10 text-[#17324D] border-[#17324D]/25',
};

export const RoomListView: React.FC<RoomListViewProps> = ({
  building,
  floor,
  onSelectRoom,
  onSwitchFloor,
}) => {
  const floorsBottomUp = [...building.floors].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col min-h-0">
      {/* Floor switcher */}
      {floorsBottomUp.length > 1 && (
        <div className="px-3 py-2 flex items-center gap-1.5 overflow-x-auto border-b border-[#DCE3E7] shrink-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#617184] shrink-0 mr-0.5">
            Floor
          </span>
          {floorsBottomUp.map((f) => {
            const active = f.id === floor.id;
            return (
              <button
                key={f.id}
                onClick={() => onSwitchFloor(f)}
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black whitespace-nowrap border transition-all active:scale-95 ${
                  active
                    ? 'bg-[#17324D] text-white border-[#17324D] shadow-sm'
                    : 'bg-white text-[#17324D] border-[#DCE3E7] hover:border-[#17324D]'
                }`}
              >
                {f.order}F
              </button>
            );
          })}
        </div>
      )}

      {/* Header */}
      <div className="px-4 pt-3 pb-1.5 shrink-0">
        <h2 className="text-base font-black text-[#17324D] leading-tight">
          {floor.label}
        </h2>
        <p className="text-[11px] text-[#617184]">
          {building.name} · {floor.rooms.length}{' '}
          {floor.rooms.length === 1 ? 'room' : 'rooms'} on this floor
        </p>
      </div>

      {/* Room list */}
      <div className="px-4 pb-3 overflow-y-auto flex-1 min-h-0">
        {floor.rooms.length === 0 ? (
          <div className="text-center py-8 text-[11px] text-[#617184]">
            No rooms are listed for this floor yet.
          </div>
        ) : (
          <div className="space-y-2">
            {floor.rooms.map((room) => {
              const Icon = ROOM_ICON[room.type] ?? DoorOpen;
              const isYakan = room.name.includes('Yakan');

              return (
                <button
                  key={room.id}
                  onClick={() => onSelectRoom(room)}
                  className={`group w-full p-3 rounded-2xl border flex items-center gap-3 text-left transition-all active:scale-[0.99] ${
                    isYakan
                      ? 'bg-[#F2B544]/10 border-[#F2B544] hover:bg-[#F2B544]/20'
                      : 'bg-white border-[#DCE3E7] hover:border-[#277A5B] hover:shadow-md'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${ROOM_TONE[room.type]}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-[#17324D] truncate">
                        {room.name}
                      </span>
                      {isYakan && (
                        <span className="text-[9px] font-black bg-[#F2B544] text-[#17324D] px-1.5 py-px rounded-full shrink-0">
                          ★ Target
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#617184] truncate">
                      {room.roomNumber} · <span className="capitalize">{room.type}</span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#617184] group-hover:text-[#277A5B] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
