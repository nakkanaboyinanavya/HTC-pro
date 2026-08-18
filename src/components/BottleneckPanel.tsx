import React, { useState } from 'react';
import { WarehouseBottleneck, Product, WarehouseLocation } from '../types.ts';
import { AlertTriangle, Flame, ShieldAlert, ArrowRight, CheckCircle2, RefreshCw, Zap, TrendingUp, Sparkles } from 'lucide-react';

interface BottleneckPanelProps {
  bottlenecks: WarehouseBottleneck[];
  products: Product[];
  locations: WarehouseLocation[];
  onResolveBottleneck?: (bottleneckId: string) => Promise<void>;
  onNavigateToReslot?: () => void;
}

export const BottleneckPanel: React.FC<BottleneckPanelProps> = ({
  bottlenecks,
  products,
  locations,
  onResolveBottleneck,
  onNavigateToReslot
}) => {
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const handleMitigate = async (b: WarehouseBottleneck) => {
    setResolvingId(b.id);
    if (onResolveBottleneck) {
      await onResolveBottleneck(b.id);
    } else {
      await new Promise(r => setTimeout(r, 600));
    }
    setResolvedIds(prev => [...prev, b.id]);
    setResolvingId(null);
  };

  const highTrafficLocations = locations.filter(l => l.congestionScore > 65);
  const lowStockItems = products.filter(p => p.quantity < 15);

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              AI Warehouse Bottleneck Detection
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {bottlenecks.length} Active Hotspots
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Live anomaly detection across aisle congestion, SLA risk corridors & stockout hold-ups
            </p>
          </div>
        </div>

        {/* Live Heat Index */}
        <div className="flex items-center space-x-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300">
          <Flame className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
          <span>Warehouse Congestion Index: <strong className="text-rose-400">Zone A2 (88%)</strong></span>
        </div>
      </div>

      {/* Main Bottleneck Cards (Requirement 8 Format) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {bottlenecks.map(b => {
          const isResolved = resolvedIds.includes(b.id);
          const isResolving = resolvingId === b.id;

          return (
            <div
              key={b.id}
              className={`p-4 rounded-xl border transition-all space-y-3 ${
                isResolved
                  ? 'bg-emerald-950/20 border-emerald-800/60 opacity-80'
                  : b.severity === 'critical'
                  ? 'bg-rose-950/30 border-rose-500/50 shadow-lg shadow-rose-950/20'
                  : 'bg-amber-950/20 border-amber-500/40'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    b.severity === 'critical'
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-500 text-slate-900'
                  }`}>
                    {b.severity}
                  </span>
                  <span className="text-xs font-bold text-slate-200">{b.zone}</span>
                </div>
                <span className="text-xs font-mono font-bold text-rose-400">{b.metric}</span>
              </div>

              {/* Title & Description */}
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">{b.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{b.description}</p>
              </div>

              {/* Recommendation Callout */}
              <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> AI Recommendation:
                </span>
                <p className="text-slate-300 text-[11px] leading-tight font-medium italic">
                  "{b.recommendation}"
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-1">
                {isResolved ? (
                  <div className="flex items-center justify-center space-x-1 text-emerald-400 text-xs font-bold py-1.5 bg-emerald-950/60 rounded-lg border border-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mitigation Applied</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleMitigate(b)}
                    disabled={isResolving}
                    className="w-full flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-bold py-2 px-3 rounded-lg border border-slate-700 hover:border-rose-500 transition-all shadow-sm group"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400 group-hover:text-white" />
                    <span>{isResolving ? 'Executing...' : b.mitigationAction}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Telemetry Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-400">High-Traffic Aisle Zones</p>
          <p className="text-lg font-bold text-white mt-0.5">{highTrafficLocations.length} Locations &gt;65%</p>
          <p className="text-[11px] text-rose-400 font-medium">A2-Shelf-05 (88% Peak)</p>
        </div>

        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-400">Low-Stock Active Slots</p>
          <p className="text-lg font-bold text-white mt-0.5">{lowStockItems.length} Products At Risk</p>
          <p className="text-[11px] text-amber-400 font-medium">ANC Headset (4 units remaining)</p>
        </div>

        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-400">SLA Critical Orders</p>
          <p className="text-lg font-bold text-white mt-0.5">2 Orders &lt;45 min Cutoff</p>
          <p className="text-[11px] text-emerald-400 font-medium">Fast-tracked to Dispatch Dock</p>
        </div>
      </div>
    </div>
  );
};
