import React, { useState } from 'react';
import { Order, Product, WarehouseLocation, PickRoute, OrderItem } from '../types.ts';
import { WarehouseMap } from './WarehouseMap.tsx';
import { PickingSequence } from './PickingSequence.tsx';
import { PickingProgress } from './PickingProgress.tsx';
import { 
  Zap, 
  MapPin, 
  Sparkles, 
  Clock, 
  ArrowRight, 
  Footprints, 
  CheckCircle2, 
  ChevronRight, 
  Package, 
  Layers,
  Flame,
  Info
} from 'lucide-react';

interface PickingDashboardProps {
  orders: Order[];
  selectedOrder: Order;
  products: Product[];
  locations: WarehouseLocation[];
  onSelectOrder: (order: Order) => void;
  onStartPicking: (orderId: number) => Promise<void>;
  onPickItem: (params: { orderId: number; itemId: string; scannedBarcode?: string; substituteProductId?: string }) => Promise<void>;
  onCompletePick: (orderId: number) => Promise<void>;
  onAdvanceStatus: (orderId: number, status: 'Packed' | 'Shipped') => Promise<void>;
  onRestock: (productId: string) => Promise<void>;
  isProcessing: boolean;
}

export const PickingDashboard: React.FC<PickingDashboardProps> = ({
  orders,
  selectedOrder,
  products,
  locations,
  onSelectOrder,
  onStartPicking,
  onPickItem,
  onCompletePick,
  onAdvanceStatus,
  onRestock,
  isProcessing
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const route = selectedOrder.optimizedRoute;
  const score = selectedOrder.priorityScore || 90;
  const isPickFirst = score >= 90;

  return (
    <div className="space-y-4">
      {/* Top Hero Banner: Active Order Header & AI Priority Scoring (Requirement 1 & 3) */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Order Selector Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Package className="w-3.5 h-3.5 text-orange-400" /> Active Orders:
            </span>
            {orders.map(o => {
              const isSelected = selectedOrder.id === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    onSelectOrder(o);
                    setCurrentStepIndex(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 ring-1 ring-white/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <span>#{o.orderNumber}</span>
                  <span className="opacity-80 font-normal">({o.customerName.split(' ')[0]})</span>
                  {o.priorityScore >= 90 && (
                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Start Pick Action if pending */}
          {selectedOrder.status === 'Pending' && (
            <button
              onClick={() => onStartPicking(selectedOrder.id)}
              disabled={isProcessing}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-lg shadow-orange-500/20 transition-all group"
            >
              <Zap className="w-4 h-4 text-white animate-bounce" />
              <span>Start Smart Picking</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>

        {/* Priority Score Gauge Strip (Requirement 3) */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Priority Score */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">AI Priority Score</span>
            <div className="flex items-center space-x-2">
              <span className={`text-lg font-black ${score >= 90 ? 'text-rose-400' : score >= 75 ? 'text-orange-400' : 'text-amber-400'}`}>
                {score} / 100
              </span>
              {isPickFirst && (
                <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  ⚡ PICK FIRST
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400">{selectedOrder.priorityBreakdown?.label || 'Expedited Dispatch'}</p>
          </div>

          {/* Customer & Items */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Customer & Basket</span>
            <p className="text-sm font-bold text-white">{selectedOrder.customerName}</p>
            <p className="text-[11px] text-slate-400">{selectedOrder.itemsCount} Products Across {new Set(selectedOrder.items.map(i => i.locationLabel[0])).size} Warehouse Zones</p>
          </div>

          {/* Estimated Time & Distance Savings */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Optimized Pick Time</span>
            <p className="text-sm font-bold text-emerald-400">
              {route ? `${route.optimizedTimeMinutes} min` : '4.8 min'}
              <span className="text-[10px] text-slate-400 ml-1.5 font-normal">(saved ~{route?.timeSavedMinutes || 3.5}m)</span>
            </p>
            <p className="text-[10px] text-slate-400">Walking Dist: <strong className="text-white">{route?.optimizedDistanceMeters || 88}m</strong> (-{route?.distanceSavedPercent || 42}%)</p>
          </div>

          {/* SLA Deadline Cutoff */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Dispatch Carrier SLA</span>
            <p className="text-sm font-bold text-amber-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {selectedOrder.deadlineMinutesRemaining} min remaining
            </p>
            <p className="text-[10px] text-emerald-400 font-semibold">100% On-Time Target</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Warehouse Map (Left) & Picking Console + Sequence (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Interactive 2D Warehouse Floor Map */}
        <div className="lg:col-span-7 space-y-4">
          <WarehouseMap
            locations={locations}
            activeRoute={route}
            products={products}
            currentStepIndex={currentStepIndex}
          />

          {/* Smart Picking Sequence Comparison (Requirement 4 & 5) */}
          {route && (
            <PickingSequence
              route={route}
              currentStepIndex={currentStepIndex}
              onSelectStep={(idx) => setCurrentStepIndex(idx)}
            />
          )}
        </div>

        {/* Right Column: Live Picking Console & Progress Checklist (Requirement 6 & 7) */}
        <div className="lg:col-span-5 space-y-4">
          <PickingProgress
            order={selectedOrder}
            products={products}
            onPickItem={onPickItem}
            onCompletePick={onCompletePick}
            onAdvanceStatus={onAdvanceStatus}
            onRestock={onRestock}
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </div>
  );
};
