import React from 'react';
import { Navigation, ShieldCheck, MapPin } from 'lucide-react';
import type { Building, CampusGate } from '../types/campus';
import { CAMPUS_GATES } from '../data/campusData';

interface LocationModalProps {
  destinationBuilding: Building;
  onGrantPermission: () => void;
  onSelectManualGate: (gate: CampusGate) => void;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  destinationBuilding,
  onGrantPermission,
  onSelectManualGate,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#17324D]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#DCE3E7] w-full max-w-sm p-6 text-center animate-in zoom-in-95 duration-200">
        {/* Pulsing Pin Icon */}
        <div className="w-16 h-16 rounded-full bg-[#2878D0]/10 text-[#2878D0] flex items-center justify-center mx-auto mb-4">
          <Navigation className="w-8 h-8 fill-[#2878D0]" />
        </div>

        <h3 className="text-xl font-extrabold text-[#17324D] tracking-tight mb-2">
          Show your location?
        </h3>

        <p className="text-sm text-[#617184] leading-relaxed mb-4">
          Allow location access so we can show where you are on campus and guide you along the path to{' '}
          <strong className="text-[#17324D]">{destinationBuilding.name}</strong>.
        </p>

        {/* Privacy Assurance Box */}
        <div className="bg-[#2878D0]/5 border border-[#2878D0]/20 rounded-2xl p-3 flex items-start gap-2.5 text-left mb-5">
          <ShieldCheck className="w-5 h-5 text-[#2878D0] shrink-0 mt-0.5" />
          <p className="text-xs text-[#617184] leading-snug">
            Your location is used only on your device while you navigate. It is never stored or shared with external servers.
          </p>
        </div>

        {/* Primary Continue Button */}
        <button
          onClick={onGrantPermission}
          className="w-full bg-[#2878D0] hover:bg-[#1f63b0] text-white py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#2878D0]/25 transition-all mb-2"
        >
          <Navigation className="w-4 h-4 fill-white" />
          <span>Continue with GPS</span>
        </button>

        {/* Manual Gate Starting Fallback */}
        <div className="mt-4 pt-4 border-t border-[#DCE3E7]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#617184] mb-2">
            Or choose starting gate manually:
          </div>
          <div className="space-y-1.5">
            {CAMPUS_GATES.map((gate) => (
              <button
                key={gate.id}
                onClick={() => onSelectManualGate(gate)}
                className="w-full bg-[#F6F8F7] hover:bg-[#DCE3E7] text-[#17324D] py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#277A5B]" />
                  {gate.name}
                </span>
                <span className="text-[10px] text-[#277A5B] font-bold">Start here →</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full text-xs text-[#617184] hover:text-[#17324D] font-medium py-2 mt-2"
        >
          Not now
        </button>
      </div>
    </div>
  );
};
