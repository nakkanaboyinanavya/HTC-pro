import React from 'react';
import { PickRoute, RouteNode } from '../types.ts';
import { Navigation, ArrowRight, CheckCircle, Sparkles, Footprints, Clock, Check, AlertCircle } from 'lucide-react';

interface PickingSequenceProps {
  route: PickRoute;
  currentStepIndex: number;
  onSelectStep?: (index: number) => void;
}

export const PickingSequence: React.FC<PickingSequenceProps> = ({
  route,
  currentStepIndex,
  onSelectStep
}) => {
  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header & Comparison Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              AI Smart Picking Sequence
              <span className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                -{route.distanceSavedPercent}% TRAVERSAL
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              S-Shape Serpentine & Nearest-Neighbor Warehouse Pathfinding
            </p>
          </div>
        </div>

        {/* Efficiency Metrics Pill */}
        <div className="flex items-center space-x-2 text-xs">
          <div className="bg-slate-800/90 border border-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-slate-300">
            <Footprints className="w-3.5 h-3.5 text-orange-400" />
            <span><strong className="text-white">{route.optimizedDistanceMeters}m</strong> (vs {route.originalDistanceMeters}m)</span>
          </div>
          <div className="bg-emerald-950/70 border border-emerald-800/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-emerald-400">
            <Clock className="w-3.5 h-3.5" />
            <span><strong className="text-emerald-300">{route.optimizedTimeMinutes} min</strong> (~{route.timeSavedMinutes}m saved)</span>
          </div>
        </div>
      </div>

      {/* Comparative Sequence Preview Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {/* Naive / Unoptimized Sequence */}
        <div className="bg-slate-950/60 border border-rose-900/40 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-rose-400 font-semibold">
            <span>❌ Unoptimized (Chaotic Backtracking):</span>
            <span className="text-[11px] text-slate-400">{route.originalDistanceMeters} meters</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
            {route.originalSequence.map((seq, idx) => (
              <React.Fragment key={idx}>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{seq}</span>
                {idx < route.originalSequence.length - 1 && <ArrowRight className="w-3 h-3 text-slate-600" />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* AI Optimized Sequence */}
        <div className="bg-orange-950/20 border border-orange-500/40 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-orange-400 font-semibold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> ✅ AI Optimal Sequence:
            </span>
            <span className="text-[11px] text-emerald-400 font-bold">{route.optimizedDistanceMeters} meters</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[11px]">
            {route.optimizedSequence.map((seq, idx) => (
              <React.Fragment key={idx}>
                <span className="bg-orange-950/80 text-orange-200 px-2 py-0.5 rounded border border-orange-500/40 font-semibold">
                  {seq}
                </span>
                {idx < route.optimizedSequence.length - 1 && <ArrowRight className="w-3 h-3 text-orange-500" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Turn-by-Turn Waypoints Step List */}
      <div className="space-y-2 pt-1">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Turn-by-Turn Pick Navigation Path
        </h4>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {route.nodes.map((node, idx) => {
            const isCurrent = currentStepIndex === idx;
            const isCompleted = currentStepIndex > idx;

            return (
              <div
                key={node.id}
                onClick={() => onSelectStep && onSelectStep(idx)}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-orange-500/10 border-orange-500 text-white ring-1 ring-orange-500/40 shadow-sm'
                    : isCompleted
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-300'
                    : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  {/* Step Number or Checkmark */}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isCurrent
                      ? 'bg-orange-500 text-white animate-pulse'
                      : 'bg-slate-700 text-slate-300'
                  }`}>
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx === 0 ? 'S' : idx}
                  </div>

                  <div className="truncate">
                    <p className={`font-semibold truncate ${isCurrent ? 'text-orange-300' : ''}`}>
                      {node.instruction}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Aisle: {node.aisle} • Dist from prev: {node.distanceMetersFromPrev}m (~{node.walkingTimeSecFromPrev}s walk)
                    </p>
                  </div>
                </div>

                {/* Badge */}
                <div className="shrink-0 ml-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                    node.type === 'start'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : node.type === 'packing'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : node.type === 'shipping'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                  }`}>
                    {node.type.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
