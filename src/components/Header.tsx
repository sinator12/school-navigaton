import React from 'react';
import { Layers, MapPin } from 'lucide-react';

interface HeaderProps {
  onResetView?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onResetView }) => {
  return (
    <header className="bg-[#17324D] text-white px-4 py-2.5 flex items-center justify-between shadow-md z-30 select-none">
      <div 
        className="flex items-center gap-2.5 cursor-pointer"
        onClick={onResetView}
        title="Reset map to campus overview"
      >
        <div className="w-8 h-8 rounded-full bg-[#F2B544] text-[#17324D] font-extrabold flex items-center justify-center text-sm shadow-inner">
          D
        </div>
        <div>
          <h1 className="text-xs md:text-sm font-bold tracking-tight leading-tight flex items-center gap-1.5">
            Doña Carmen Denia NHS
            <span className="bg-[#277A5B] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full hidden sm:inline-block">
              Toril
            </span>
          </h1>
          <p className="text-[10px] text-white/70 flex items-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-[#F2B544]" />
            Official Campus & Visitor Navigation
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#277A5B] text-white shadow-xs ring-1 ring-white/10"
          title="Official Satellite Imagery"
        >
          <Layers className="w-3.5 h-3.5 text-[#F2B544]" />
          <span>Real Satellite</span>
        </div>
      </div>
    </header>
  );
};
