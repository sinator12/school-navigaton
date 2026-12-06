import React from 'react';
import { MapPin, Navigation, Layers, Users, Info, ImageOff } from 'lucide-react';
import type { Building, Floor, Room, Section } from '../types/campus';

interface RoomDetailViewProps {
  building: Building;
  floor: Floor;
  room: Room;
  section: Section | null;
  onNavigate: () => void;
  onOpenFloorPlan: () => void;
}

/**
 * Fallback visual when a room has no real photo asset.
 * Draws the room's actual footprint (room.bounds) inside the floor
 * outline, so the user sees WHERE the room is rather than a fake photo.
 */
const RoomPlanThumbnail: React.FC<{ floor: Floor; room: Room }> = ({ floor, room }) => (
  <svg
    viewBox="0 0 1000 600"
    className="w-full h-full"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label={`Floor plan position of ${room.name}`}
  >
    <defs>
      <pattern id="rdGrid" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="#E8E3DC" />
        <line x1="0" y1="0" x2="24" y2="0" stroke="#DFD9D0" strokeWidth="1" />
        <line x1="0" y1="0" x2="0" y2="24" stroke="#DFD9D0" strokeWidth="1" />
      </pattern>
    </defs>

    <rect x="10" y="10" width="980" height="580" rx="14" fill="url(#rdGrid)" stroke="#A09080" strokeWidth="3" />
    <rect x="10" y="270" width="980" height="60" fill="#D4CFC8" opacity="0.9" />
    <text x="500" y="307" textAnchor="middle" fill="#8C8275" fontSize="15" fontWeight="800" letterSpacing="5">
      CORRIDOR
    </text>

    {floor.rooms.map((r) => {
      const active = r.id === room.id;
      return (
        <g key={r.id}>
          <rect
            x={r.bounds.x}
            y={r.bounds.y}
            width={r.bounds.width}
            height={r.bounds.height}
            rx="10"
            fill={active ? '#F2B544' : '#FFFFFF'}
            fillOpacity={active ? 0.55 : 1}
            stroke={active ? '#F2B544' : '#C8C0B4'}
            strokeWidth={active ? 5 : 2}
          />
          <text
            x={r.bounds.x + r.bounds.width / 2}
            y={r.bounds.y + r.bounds.height / 2 + 6}
            textAnchor="middle"
            fill={active ? '#17324D' : '#8C8275'}
            fontSize="22"
            fontWeight={active ? 900 : 600}
          >
            {r.roomNumber}
          </text>
        </g>
      );
    })}
  </svg>
);

export const RoomDetailView: React.FC<RoomDetailViewProps> = ({
  building,
  floor,
  room,
  section,
  onNavigate,
  onOpenFloorPlan,
}) => {
  const [imageFailed, setImageFailed] = React.useState(false);
  const showRealImage = Boolean(room.imageUrl) && !imageFailed;

  return (
    <div className="flex flex-col min-h-0">
      {/* Image / plan thumbnail */}
      <div className="px-4 pt-3 shrink-0">
        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#DCE3E7] bg-[#F0EDE8]">
          {showRealImage ? (
            <img
              src={room.imageUrl}
              alt={room.imageCaption || `${room.name} (${room.roomNumber})`}
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <RoomPlanThumbnail floor={floor} room={room} />
          )}

          <div className="absolute top-2 left-2 flex items-center gap-1">
            <span className="text-[9px] font-black uppercase tracking-wider bg-[#17324D] text-white px-2 py-0.5 rounded-full shadow-sm">
              {floor.label}
            </span>
            {!showRealImage && (
              <span className="text-[9px] font-bold uppercase tracking-wider bg-white/90 text-[#617184] px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                <ImageOff className="w-2.5 h-2.5" /> Plan view
              </span>
            )}
          </div>
        </div>

        <p className="text-[10px] text-[#617184] mt-1 text-center">
          {showRealImage
            ? room.imageCaption || `${room.name} — ${building.name}`
            : `Highlighted position of ${room.roomNumber} on ${floor.label}. No photo on file.`}
        </p>
      </div>

      {/* Details */}
      <div className="px-4 pt-2 pb-3 overflow-y-auto flex-1 min-h-0 space-y-2.5">
        <div>
          <h2 className="text-lg font-black text-[#17324D] leading-tight">{room.name}</h2>
          <p className="text-[11px] text-[#617184]">
            {room.roomNumber} · <span className="capitalize">{room.type}</span> · {building.name}
          </p>
        </div>

        {/* Section block — only rendered from a real Section record */}
        <div
          className={`rounded-xl p-2.5 border ${
            section
              ? 'bg-[#F2B544]/12 border-[#F2B544]'
              : 'bg-[#F6F8F7] border-[#DCE3E7]'
          }`}
        >
          <span className="text-[9px] font-black uppercase tracking-wider text-[#617184] block mb-0.5">
            Section
          </span>
          {section ? (
            <>
              <span className="text-sm font-black text-[#17324D] block">
                {section.name}
              </span>
              <span className="text-[11px] text-[#617184]">
                Grade {section.gradeLevel} · S.Y. {section.schoolYear}
                {section.adviser ? ` · Adviser: ${section.adviser}` : ''}
              </span>
            </>
          ) : (
            <span className="text-[11px] text-[#617184]">
              No section is assigned to this room in the campus records.
            </span>
          )}
        </div>

        {/* Room information */}
        {room.description && (
          <div className="flex gap-2">
            <Info className="w-3.5 h-3.5 text-[#277A5B] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#17324D] leading-snug">{room.description}</p>
          </div>
        )}

        {room.landmark && (
          <div className="flex gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#2878D0] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#17324D] leading-snug">
              <span className="font-bold">How to find it: </span>
              {room.landmark}
            </p>
          </div>
        )}

        {typeof room.capacity === 'number' && (
          <div className="flex gap-2">
            <Users className="w-3.5 h-3.5 text-[#966304] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#17324D]">
              <span className="font-bold">Capacity: </span>
              {room.capacity} seats
            </p>
          </div>
        )}

        {room.facilities && room.facilities.length > 0 && (
          <div>
            <span className="text-[9px] font-black uppercase tracking-wider text-[#617184] block mb-1">
              Facilities
            </span>
            <div className="flex flex-wrap gap-1">
              {room.facilities.map((f) => (
                <span
                  key={f}
                  className="text-[10px] font-bold bg-[#F6F8F7] border border-[#DCE3E7] text-[#17324D] px-2 py-0.5 rounded-full"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Entrance reference — reuses existing building.entrance data */}
        <div className="rounded-xl bg-[#F6F8F7] border border-[#DCE3E7] p-2.5">
          <span className="text-[9px] font-black uppercase tracking-wider text-[#617184] block mb-0.5">
            Building entrance
          </span>
          <span className="text-[11px] text-[#17324D]">{building.entrance.name}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pt-2 pb-3 border-t border-[#DCE3E7] bg-white flex gap-2 shrink-0">
        <button
          onClick={onNavigate}
          className="flex-1 bg-[#277A5B] hover:bg-[#20674c] text-white py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
        >
          <Navigation className="w-3.5 h-3.5 fill-white" />
          <span>Navigate here</span>
        </button>
        <button
          onClick={onOpenFloorPlan}
          className="flex-1 bg-[#17324D] hover:bg-[#1f4265] text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
        >
          <Layers className="w-3.5 h-3.5 text-[#F2B544]" />
          <span>Floor plan</span>
        </button>
      </div>
    </div>
  );
};
