import React from 'react';
import { X, Navigation, Layers } from 'lucide-react';
import type { Building, Floor, Room } from '../types/campus';

interface DestinationCardProps {
  destinationName: string;
  building: Building;
  floor: Floor;
  room?: Room | null;
  onOpenFloorPlan: () => void;
  onRequestDirections: () => void;
  onClose: () => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destinationName,
  building,
  floor,
  room,
  onOpenFloorPlan,
  onRequestDirections,
  onClose,
}) => {
  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-[#DCE3E7] w-full max-w-md mx-auto p-5 animate-in slide-in-from-bottom duration-200">
      {/* Top Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F2B544]/20 border border-[#F2B544] flex items-center justify-center text-[#17324D] font-extrabold text-xl">
            🏫
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xl font-extrabold text-[#17324D] tracking-tight">
                {destinationName}
              </h2>
              {destinationName.includes('Yakan') && (
                <span className="bg-[#F2B544] text-[#17324D] text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                  ★ Target
                </span>
              )}
            </div>
            <p className="text-xs text-[#277A5B] font-semibold flex items-center gap-1 mt-0.5">
              <span>● Confirmed Campus Location</span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full text-[#617184] hover:bg-[#F6F8F7] hover:text-[#17324D]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Structured Details Grid */}
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div className="bg-[#F6F8F7] p-2.5 rounded-xl border border-[#DCE3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184] block">
            Building
          </span>
          <span className="text-xs font-bold text-[#17324D] block truncate">
            {building.name}
          </span>
        </div>
        <div className="bg-[#F6F8F7] p-2.5 rounded-xl border border-[#DCE3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184] block">
            Floor Level
          </span>
          <span className="text-xs font-bold text-[#17324D] block truncate">
            {floor.label}
          </span>
        </div>
        <div className="bg-[#F6F8F7] p-2.5 rounded-xl border border-[#DCE3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184] block">
            Room Number
          </span>
          <span className="text-xs font-bold text-[#17324D] block truncate">
            {room ? room.roomNumber : 'Ground Floor Wing'}
          </span>
        </div>
        <div className="bg-[#F6F8F7] p-2.5 rounded-xl border border-[#DCE3E7]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#617184] block">
            Category
          </span>
          <span className="text-xs font-bold text-[#17324D] block truncate capitalize">
            {room ? room.type : 'Classroom Section'}
          </span>
        </div>
      </div>

      {/* Mini Floor Plan Preview */}
      <div 
        onClick={onOpenFloorPlan}
        className="bg-[#F0EDE8] rounded-xl p-3 border border-[#DCE3E7] mb-4 cursor-pointer hover:border-[#277A5B] transition-all group"
      >
        <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#617184] mb-2">
          <span>Floor Plan Preview</span>
          <span className="text-[#277A5B] group-hover:underline flex items-center gap-1">
            <Layers className="w-3 h-3" /> Expand
          </span>
        </div>
        <div className="h-20 bg-white rounded-lg border border-[#DCE3E7] p-2 flex items-center justify-center relative overflow-hidden">
          <div className="flex gap-2 w-full justify-around items-center">
            <div className="w-16 h-12 rounded bg-[#F2B544]/30 border-2 border-[#F2B544] flex flex-col items-center justify-center text-[10px] font-bold text-[#17324D]">
              <span>★</span>
              <span>Yakan</span>
            </div>
            <div className="w-16 h-12 rounded bg-[#F6F8F7] border border-[#DCE3E7] flex items-center justify-center text-[10px] text-[#617184]">
              Badjao
            </div>
            <div className="w-20 h-12 rounded bg-[#F6F8F7] border border-[#DCE3E7] flex items-center justify-center text-[10px] text-[#617184]">
              ICT Lab 1
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={onRequestDirections}
        className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#277A5B]/25 transition-all mb-2"
      >
        <Navigation className="w-4 h-4 fill-white" />
        <span>Start Outdoor Directions</span>
      </button>

      <button
        onClick={onOpenFloorPlan}
        className="w-full bg-[#F6F8F7] hover:bg-[#DCE3E7] text-[#17324D] py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all"
      >
        <Layers className="w-3.5 h-3.5" />
        <span>View Full Floor Plan</span>
      </button>
    </div>
  );
};
