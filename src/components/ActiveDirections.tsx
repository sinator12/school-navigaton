import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, CornerUpRight, ChevronRight, ChevronLeft, ListOrdered, ChevronDown, ChevronUp } from 'lucide-react';
import type { Building, CustomWalkingRoute, Room } from '../types/campus';

interface ActiveDirectionsProps {
  destinationBuilding: Building;
  destinationRoom?: Room | null;
  activeRoute?: CustomWalkingRoute | null;
  onStopDirections: () => void;
  onOpenIndoorGuidance: () => void;
  onChangeGate?: () => void;
}

export const ActiveDirections: React.FC<ActiveDirectionsProps> = ({
  destinationBuilding,
  destinationRoom,
  activeRoute,
  onStopDirections,
  onOpenIndoorGuidance,
  onChangeGate,
}) => {
  const [hasArrived, setHasArrived] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const steps = activeRoute?.steps && activeRoute.steps.length > 0
    ? activeRoute.steps
    : [
        {
          id: 'def-1',
          instruction: `Follow the main campus walkway toward ${destinationBuilding.name}.`,
          landmark: destinationBuilding.name,
          distanceMeters: 50,
        },
        {
          id: 'def-2',
          instruction: `Enter ${destinationBuilding.name} at the entrance.`,
          landmark: destinationBuilding.entrance.name,
          distanceMeters: 20,
        },
      ];

  const currentStep = steps[Math.min(currentStepIdx, steps.length - 1)];

  return (
    <div className="w-full max-w-lg mx-auto select-none">
      {/* If arrived */}
      {hasArrived ? (
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#277A5B] p-5 animate-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-[#277A5B] text-white flex items-center justify-center shrink-0 shadow-md">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#277A5B] bg-[#277A5B]/10 px-2 py-0.5 rounded-full">
                Destination Reached
              </span>
              <h3 className="text-lg font-extrabold text-[#17324D] mt-0.5">
                You have arrived at {destinationBuilding.name}!
              </h3>
            </div>
          </div>

          <p className="text-xs text-[#617184] leading-relaxed mb-4">
            You are now outside the entrance. Follow the indoor floor guidance to locate{' '}
            <strong className="text-[#17324D]">
              {destinationRoom ? destinationRoom.name : 'your destination'}
            </strong>{' '}
            inside.
          </p>

          <button
            onClick={onOpenIndoorGuidance}
            className="w-full bg-[#277A5B] hover:bg-[#20674c] text-white py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#277A5B]/25 transition-all mb-2"
          >
            <span>Open Indoor Floor Guidance</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onStopDirections}
            className="w-full text-xs text-[#617184] hover:text-[#17324D] font-semibold py-2"
          >
            Exit Navigation
          </button>
        </div>
      ) : (
        /* While navigating outdoors */
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#2878D0]/40 p-4 animate-in slide-in-from-bottom duration-200 space-y-3">
          {/* Top Status Strip */}
          <div className="flex items-center justify-between pb-2 border-b border-[#DCE3E7]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2878D0] animate-ping" />
              <span className="text-xs font-black text-[#17324D] tracking-wide">
                WALKING GUIDE · STEP {currentStepIdx + 1} OF {steps.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {onChangeGate && (
                <button
                  onClick={onChangeGate}
                  className="text-[11px] font-bold text-[#2878D0] hover:bg-[#2878D0]/10 px-2 py-0.5 rounded-lg transition-colors flex items-center gap-1"
                  title="Change starting gate or use GPS"
                >
                  <span>📍 Change Gate</span>
                </button>
              )}
              <button
                onClick={onStopDirections}
                className="text-xs font-bold text-[#C84B4B] hover:bg-[#C84B4B]/10 px-2 py-0.5 rounded-lg transition-colors flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Turn Instruction Block */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2878D0] text-white flex items-center justify-center shrink-0 shadow-md">
              <CornerUpRight className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-black text-[#17324D] leading-snug">
                {currentStep.instruction}
              </h4>
              <p className="text-xs text-[#617184] mt-0.5">
                Target: {destinationBuilding.name} {destinationRoom ? `· ${destinationRoom.name}` : ''}
              </p>
            </div>
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              disabled={currentStepIdx === 0}
              onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                currentStepIdx === 0
                  ? 'bg-[#F6F8F7] text-[#617184]/40 cursor-not-allowed'
                  : 'bg-[#F6F8F7] text-[#17324D] hover:bg-[#DCE3E7]'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev Step</span>
            </button>

            <button
              onClick={() => setShowAllSteps(!showAllSteps)}
              className="text-[11px] font-bold text-[#2878D0] hover:underline flex items-center gap-0.5"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>{showAllSteps ? 'Hide Guide' : 'All Steps'}</span>
              {showAllSteps ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {currentStepIdx < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                className="px-3 py-1.5 bg-[#2878D0] hover:bg-[#1f63b0] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setHasArrived(true)}
                className="px-3 py-1.5 bg-[#277A5B] hover:bg-[#20674c] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Arrived</span>
              </button>
            )}
          </div>

          {/* Expandable All Steps List */}
          {showAllSteps && (
            <div className="bg-[#F6F8F7] p-3 rounded-2xl border border-[#DCE3E7] space-y-2 animate-in fade-in duration-150 max-h-48 overflow-y-auto">
              <span className="text-[10px] uppercase font-bold text-[#617184] block">
                Complete Walking Route Instructions:
              </span>
              <div className="space-y-1.5">
                {steps.map((s, idx) => (
                  <div
                    key={s.id || idx}
                    onClick={() => setCurrentStepIdx(idx)}
                    className={`p-2 rounded-xl text-xs cursor-pointer transition-all flex items-start gap-2 ${
                      idx === currentStepIdx
                        ? 'bg-[#2878D0] text-white font-extrabold shadow-sm'
                        : 'bg-white text-[#17324D] hover:bg-[#DCE3E7] font-semibold border border-[#DCE3E7]'
                    }`}
                  >
                    <span className="shrink-0 w-5 h-5 rounded-full bg-black/10 flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{s.instruction}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metrics Bar & Arrival Action */}
          <div className="flex items-center justify-between pt-1 border-t border-[#DCE3E7]">
            <div className="text-[11px] text-[#617184] font-medium">
              Distance: <strong className="text-[#17324D]">~75m</strong> · Walk: <strong className="text-[#277A5B]">~1 min</strong>
            </div>

            <button
              onClick={() => setHasArrived(true)}
              className="text-xs bg-[#277A5B]/10 hover:bg-[#277A5B]/20 text-[#277A5B] px-3 py-1.5 rounded-xl font-extrabold transition-colors flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simulate Arrival</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
