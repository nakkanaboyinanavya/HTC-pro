import React, { useState } from 'react';
import { Order, OrderPriority } from '../types.ts';
import { 
  ClipboardList, 
  Zap, 
  Clock, 
  User, 
  Package, 
  Flame, 
  ArrowRight, 
  Filter, 
  Sparkles, 
  Info,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

interface OrderListProps {
  orders: Order[];
  selectedOrderId?: number;
  onSelectOrder: (order: Order) => void;
  onStartPicking: (orderId: number) => void;
}

export const OrderList: React.FC<OrderListProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  onStartPicking
}) => {
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showScoreModal, setShowScoreModal] = useState<Order | null>(null);

  const filteredOrders = orders.filter(order => {
    if (filterPriority !== 'all' && order.priority !== filterPriority) return false;
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    return true;
  });

  const getPriorityBadge = (priority: OrderPriority, score: number) => {
    if (score >= 90 || priority === 'Urgent') {
      return (
        <span className="bg-rose-950/80 text-rose-300 border border-rose-800 text-[11px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          🔴 Urgent ({score}/100)
        </span>
      );
    }
    if (score >= 75 || priority === 'High') {
      return (
        <span className="bg-orange-950/80 text-orange-300 border border-orange-800 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
          🟠 High ({score}/100)
        </span>
      );
    }
    if (score >= 60 || priority === 'Medium') {
      return (
        <span className="bg-amber-950/80 text-amber-300 border border-amber-800 text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
          🟡 Medium ({score}/100)
        </span>
      );
    }
    return (
      <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-800 text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
        🟢 Normal ({score}/100)
      </span>
    );
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <ClipboardList className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Warehouse Order Selection & Priority Queue
              <span className="text-xs text-slate-400 font-normal">({orders.length} total)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Ranked dynamically by AI Priority Score (Order Urgency, SLA Cutoff & Stock Distance)
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2">
          {/* Priority filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-orange-500"
          >
            <option value="all">All Priorities</option>
            <option value="Urgent">🔴 Urgent (Score &gt;90)</option>
            <option value="High">🟠 High Priority</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Normal">🟢 Normal</option>
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-orange-500"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Picked">Picked</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
          </select>
        </div>
      </div>

      {/* Orders Grid / Table */}
      <div className="space-y-2.5">
        {filteredOrders.map(order => {
          const isSelected = selectedOrderId === order.id;
          const score = order.priorityScore || 80;
          const isPickFirst = score >= 90;

          return (
            <div
              key={order.id}
              onClick={() => onSelectOrder(order)}
              className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-800/90 border-orange-500 ring-1 ring-orange-500/40 shadow-lg'
                  : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800/70 hover:border-slate-600'
              }`}
            >
              {/* Pick First Banner ribbon */}
              {isPickFirst && order.status === 'Pending' && (
                <div className="absolute top-0 right-0 bg-gradient-to-l from-rose-600 to-orange-600 text-white text-[9px] font-black uppercase tracking-wider px-3 py-0.5 rounded-bl-lg shadow-sm">
                  ⚡ PICK FIRST — SLA CUTOFF
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* Column 1: Order ID & Customer Info */}
                <div className="space-y-1 min-w-[180px]">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-orange-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                      #{order.orderNumber}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {order.customerName}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-slate-500" /> {order.itemsCount} Items
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" /> Est: {order.estimatedPickingTimeMinutes} min
                    </span>
                  </div>
                </div>

                {/* Column 2: AI Priority Score & Breakdown Trigger */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    {getPriorityBadge(order.priority, score)}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowScoreModal(order);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                      title="Inspect AI Priority Score algorithm calculation"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" /> Deadline in <strong className="text-slate-200">{order.deadlineMinutesRemaining} min</strong>
                  </p>
                </div>

                {/* Column 3: Items Mini Location Badges */}
                <div className="hidden md:flex flex-wrap items-center gap-1.5 max-w-xs">
                  {order.items.map(item => (
                    <span
                      key={item.id}
                      className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-700/80 font-mono"
                      title={`${item.productName} at ${item.locationLabel}`}
                    >
                      {item.locationLabel}
                    </span>
                  ))}
                </div>

                {/* Column 4: Status & Pick Button */}
                <div className="flex items-center space-x-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                    order.status === 'Pending'
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      : order.status === 'In Progress'
                      ? 'bg-blue-500/10 text-blue-300 border-blue-500/30 animate-pulse'
                      : order.status === 'Picked'
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : order.status === 'Packed'
                      ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                      : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                  }`}>
                    {order.status}
                  </span>

                  {order.status === 'Pending' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartPicking(order.id);
                      }}
                      className="flex items-center space-x-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-md transition-all group"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Start Pick</span>
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectOrder(order)}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition-colors"
                    >
                      View Route
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Priority Breakdown Modal (Requirement 3) */}
      {showScoreModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2 text-orange-400">
                <Sparkles className="w-5 h-5" />
                <h4 className="font-bold text-white text-base">AI Priority Score Breakdown</h4>
              </div>
              <button
                onClick={() => setShowScoreModal(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Order Target:</span>
                <span className="text-xs font-bold text-white">#{showScoreModal.orderNumber} ({showScoreModal.customerName})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Overall AI Priority Score:</span>
                <span className="text-sm font-extrabold text-orange-400">{showScoreModal.priorityScore} / 100</span>
              </div>
              <div className="text-[11px] text-emerald-400 font-semibold pt-1">
                Recommendation: {showScoreModal.priorityBreakdown?.label || 'High Priority SLA Queue'}
              </div>
            </div>

            {/* Score Weights Breakdown Table */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <span className="text-slate-300">1. Order SLA Tier (Urgent/High/Normal)</span>
                <strong className="text-orange-400">+{showScoreModal.priorityBreakdown?.orderPriorityWeight || 28} / 35 pts</strong>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <span className="text-slate-300">2. Shipment Deadline Urgency ({showScoreModal.deadlineMinutesRemaining}m remaining)</span>
                <strong className="text-orange-400">+{showScoreModal.priorityBreakdown?.deadlineUrgencyWeight || 24} / 25 pts</strong>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <span className="text-slate-300">3. Stock Availability & Risk Factor</span>
                <strong className="text-orange-400">+{showScoreModal.priorityBreakdown?.stockAvailabilityWeight || 20} / 20 pts</strong>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <span className="text-slate-300">4. Aisle Distance & Cluster Efficiency</span>
                <strong className="text-orange-400">+{showScoreModal.priorityBreakdown?.locationDistanceWeight || 20} / 20 pts</strong>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowScoreModal(null)}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
