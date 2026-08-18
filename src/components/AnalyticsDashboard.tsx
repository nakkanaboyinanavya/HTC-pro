import React from 'react';
import { WarehouseStats, PickingHistoryRecord } from '../types.ts';
import { 
  BarChart3, 
  Clock, 
  Footprints, 
  PackageCheck, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  Award,
  Calendar,
  Layers
} from 'lucide-react';

interface AnalyticsDashboardProps {
  stats: WarehouseStats;
  history: PickingHistoryRecord[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  stats,
  history
}) => {
  return (
    <div className="space-y-4">
      {/* Top 6 KPI Cards (Requirement 9) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Avg Picking Time */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Avg Picking Time</span>
            <Clock className="w-4 h-4 text-orange-400" />
          </div>
          <p className="text-xl font-black text-white">{stats.averagePickingTimeMin} min</p>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
            <TrendingDown className="w-3 h-3" /> ↓22% vs manual route
          </p>
        </div>

        {/* Card 2: Avg Walking Distance */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Walking Distance</span>
            <Footprints className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-black text-white">{stats.averageWalkingDistanceM} m</p>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
            <TrendingDown className="w-3 h-3" /> ↓41% path reduction
          </p>
        </div>

        {/* Card 3: Orders Picked Today */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Orders Picked Today</span>
            <PackageCheck className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-black text-white">{stats.ordersPickedToday}</p>
          <p className="text-[10px] text-blue-400 font-bold flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> 100% on-track
          </p>
        </div>

        {/* Card 4: Picking Accuracy */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Picking Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-black text-white">{stats.pickingAccuracyPercent}%</p>
          <p className="text-[10px] text-emerald-400 font-bold">
            Barcode Validated
          </p>
        </div>

        {/* Card 5: Delayed Orders */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Delayed Orders</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-xl font-black text-emerald-400">{stats.delayedOrdersCount}</p>
          <p className="text-[10px] text-slate-400 font-medium">
            0 SLA Breaches
          </p>
        </div>

        {/* Card 6: Bottleneck Zones */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold">Bottleneck Zones</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-xl font-black text-white">Zone A2</p>
          <p className="text-[10px] text-purple-300 font-bold">
            35% High Density
          </p>
        </div>
      </div>

      {/* Historical Dispatch Logs & Performance Table */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Recent Fulfillment History & Route Performance Log
              </h3>
              <p className="text-[11px] text-slate-400">
                Logged pick times, distance traversed, and accuracy audits
              </p>
            </div>
          </div>

          <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-lg border border-slate-700 font-medium">
            Daily Total Distance Saved: <strong className="text-emerald-400">{stats.totalDistanceSavedKm} km</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="pb-2 font-bold">Order ID</th>
                <th className="pb-2 font-bold">Customer</th>
                <th className="pb-2 font-bold">Items</th>
                <th className="pb-2 font-bold">Distance</th>
                <th className="pb-2 font-bold">Duration</th>
                <th className="pb-2 font-bold">Accuracy</th>
                <th className="pb-2 font-bold">Assigned Picker</th>
                <th className="pb-2 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {history.map(record => (
                <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 font-mono font-bold text-orange-400">#{record.orderId}</td>
                  <td className="py-2.5 font-medium text-white">{record.customerName}</td>
                  <td className="py-2.5 text-slate-300">{record.itemsCount} units</td>
                  <td className="py-2.5 font-mono text-emerald-400 font-bold">{record.walkingDistanceM} m</td>
                  <td className="py-2.5 text-slate-300">{record.durationMinutes} min</td>
                  <td className="py-2.5">
                    <span className="bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800/80 text-[10px] font-bold">
                      {record.accuracy}%
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-400">{record.pickerName}</td>
                  <td className="py-2.5 text-right">
                    <span className="bg-purple-950/80 text-purple-300 px-2 py-0.5 rounded border border-purple-800 text-[10px] font-bold">
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
