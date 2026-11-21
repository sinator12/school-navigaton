import React from 'react';
import { X, AlertCircle, ArrowLeft } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface IndoorGuidanceProps {
  building: Building;
  floor: Floor;
  room?: Room | null;
  onClose: () => void;
}

export const IndoorGuidance: React.FC<IndoorGuidanceProps> = ({
  building,
  floor,
  room,
  onClose,
}) => {
  const destinationName = room ? room.name : 'Yakan';
  const destinationRoomNumber = room ? room.roomNumber : 'Room 101';

  return (
    <div className="fixed inset-0 z-50 bg-[#17324D]/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#DCE3E7] w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#277A5B] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1 rounded-full text-white/80 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                Indoor Wayfinding
              </div>
              <h3 className="text-base font-extrabold tracking-tight">
                {destinationName} · {destinationRoomNumber}
              </h3>
              <p className="text-xs text-white/80">
                {building.name} — {floor.label}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Step by step checklist */}
          <div className="bg-[#F6F8F7] rounded-2xl p-4 border border-[#DCE3E7]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#617184] mb-3">
              Step-by-Step Directions
            </div>

            <div className="space-y-3 relative pl-6 border-l-2 border-[#277A5B]/30 ml-2">
              {/* Step 1 */}
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-[#277A5B] text-white text-xs font-bold flex items-center justify-center">
                  1
                </div>
                <h4 className="text-xs font-bold text-[#17324D]">
                  Enter through {building.entrance.name}
                </h4>
                <p className="text-xs text-[#617184] mt-0.5">
                  Walk through the main double doors into the ground floor foyer.
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-[#277A5B] text-white text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h4 className="text-xs font-bold text-[#17324D]">
                  Stay on the {floor.label}
                </h4>
                <p className="text-xs text-[#617184] mt-0.5">
                  Your destination is located on the ground level — no stair climbing is needed.
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-[#F2B544] text-[#17324D] text-xs font-bold flex items-center justify-center">
                  3
                </div>
                <h4 className="text-xs font-bold text-[#17324D]">
                  Locate {destinationName} ({destinationRoomNumber})
                </h4>
                <p className="text-xs text-[#617184] mt-0.5">
                  Turn left down the corridor. {destinationName} is the first classroom door on the left side.
                </p>
              </div>
            </div>
          </div>

          {/* Visual Floor Plan Diagram */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#617184] mb-2">
              Indoor Room Layout
            </div>
            <div className="bg-[#F0EDE8] rounded-2xl p-3 border border-[#DCE3E7]">
              <svg viewBox="0 0 600 350" className="w-full h-auto">
                {/* Building Base */}
                <rect x="5" y="5" width="590" height="340" rx="8" fill="#FFFFFF" stroke="#A09080" strokeWidth="2" />
                {/* Hallway */}
                <rect x="5" y="160" width="590" height="35" fill="#D4CFC8" />
                <text x="300" y="182" textAnchor="middle" fill="#888888" fontSize="10" fontWeight="bold">
                  CENTRAL HALLWAY
                </text>

                {/* Yakan (Target) */}
                <rect
                  x="20"
                  y="20"
                  width="160"
                  height="125"
                  rx="6"
                  fill="rgba(242,181,68,0.35)"
                  stroke="#F2B544"
                  strokeWidth="3"
                />
                <text x="100" y="65" textAnchor="middle" fill="#17324D" fontSize="16" fontWeight="900">
                  ★ YAKAN
                </text>
                <text x="100" y="85" textAnchor="middle" fill="#617184" fontSize="12" fontWeight="700">
                  Room 101
                </text>
                {/* Direction arrow to Yakan */}
                <path d="M 300 320 L 300 180 L 100 180 L 100 150" stroke="#2878D0" strokeWidth="4" strokeDasharray="6,4" fill="none" />
                <polygon points="95,150 105,150 100,140" fill="#2878D0" />

                {/* Badjao */}
                <rect x="200" y="20" width="160" height="125" rx="6" fill="#F6F8F7" stroke="#DCE3E7" strokeWidth="1.5" />
                <text x="280" y="75" textAnchor="middle" fill="#17324D" fontSize="13" fontWeight="bold">
                  Badjao
                </text>
                <text x="280" y="93" textAnchor="middle" fill="#617184" fontSize="11">
                  Room 102
                </text>

                {/* ICT Lab 1 */}
                <rect x="380" y="20" width="200" height="125" rx="6" fill="#F6F8F7" stroke="#DCE3E7" strokeWidth="1.5" />
                <text x="480" y="75" textAnchor="middle" fill="#17324D" fontSize="13" fontWeight="bold">
                  ICT Lab 1
                </text>

                {/* Entrance */}
                <g transform="translate(300, 310)">
                  <rect x="-60" y="0" width="120" height="25" rx="5" fill="#2878D0" />
                  <text x="0" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
                    ▲ Entrance
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* GPS Disclaimer Alert per Planning Document §5 & §8 */}
          <div className="bg-[#17324D]/5 border border-[#17324D]/15 rounded-xl p-3 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#17324D] shrink-0 mt-0.5" />
            <p className="text-xs text-[#617184] leading-relaxed">
              <strong>Notice:</strong> Standard phone GPS signals are not designed for indoor room tracking. Wayfinding inside buildings relies on this visual map and posted room signs.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-[#DCE3E7]">
          <button
            onClick={onClose}
            className="w-full bg-[#17324D] hover:bg-[#1f4265] text-white py-3 px-4 rounded-xl font-bold text-sm transition-all"
          >
            Done with Directions
          </button>
        </div>
      </div>
    </div>
  );
};
