import React, { useState } from 'react';
import { Order, OrderItem, Product } from '../types.ts';
import { 
  CheckCircle2, 
  Clock, 
  Circle, 
  ScanLine, 
  PackageCheck, 
  AlertTriangle, 
  ArrowRight, 
  Sparkles, 
  Box, 
  Truck, 
  RefreshCw,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PickingProgressProps {
  order: Order;
  products: Product[];
  onPickItem: (params: { orderId: number; itemId: string; scannedBarcode?: string; substituteProductId?: string }) => Promise<void>;
  onCompletePick: (orderId: number) => Promise<void>;
  onAdvanceStatus: (orderId: number, status: 'Packed' | 'Shipped') => Promise<void>;
  onRestock: (productId: string) => Promise<void>;
  isProcessing: boolean;
}

export const PickingProgress: React.FC<PickingProgressProps> = ({
  order,
  products,
  onPickItem,
  onCompletePick,
  onAdvanceStatus,
  onRestock,
  isProcessing
}) => {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [stockErrorModal, setStockErrorModal] = useState<{
    item: OrderItem;
    product: Product;
  } | null>(null);

  const items = order.items;
  const pickedCount = items.filter(i => i.picked).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((pickedCount / totalCount) * 100) : 0;
  const allPicked = pickedCount === totalCount && totalCount > 0;

  // Handle single item pick confirmation with inventory check
  const handleConfirmPick = async (item: OrderItem) => {
    const prod = products.find(p => p.id === item.productId);
    
    // Simulate real-time stock check
    if (prod && prod.quantity < item.quantity) {
      setStockErrorModal({ item, product: prod });
      return;
    }

    try {
      await onPickItem({
        orderId: order.id,
        itemId: item.id,
        scannedBarcode: prod?.sku || item.sku
      });
      // Move to next unpicked item
      const nextUnpicked = items.findIndex(i => !i.picked && i.id !== item.id);
      if (nextUnpicked !== -1) {
        setActiveItemIndex(nextUnpicked);
      }
    } catch (err: any) {
      if (err.data && err.data.product) {
        setStockErrorModal({ item, product: err.data.product });
      }
    }
  };

  // Handle Substitute Pick
  const handlePickSubstitute = async (item: OrderItem, substituteProdId: string) => {
    try {
      await onPickItem({
        orderId: order.id,
        itemId: item.id,
        substituteProductId: substituteProdId
      });
      setStockErrorModal(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Complete & Confetti
  const handleCompleteOrder = async () => {
    await onCompletePick(order.id);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const currentTargetItem = items.find(i => !i.picked) || items[items.length - 1];

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-orange-400 bg-orange-950/80 px-2 py-0.5 rounded border border-orange-500/30">
              Order #{order.orderNumber}
            </span>
            <h3 className="text-sm font-bold text-white">
              Picking Progress Console
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Customer: <strong className="text-slate-200">{order.customerName}</strong> • Picker: <span className="text-emerald-400">{order.assignedPicker || 'Devon Miles'}</span>
          </p>
        </div>

        {/* Status Badge */}
        <div>
          <span className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
            order.status === 'Shipped'
              ? 'bg-purple-950/80 text-purple-300 border-purple-800'
              : order.status === 'Packed'
              ? 'bg-blue-950/80 text-blue-300 border-blue-800'
              : order.status === 'Picked'
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
              : 'bg-amber-950/80 text-amber-300 border-amber-800 animate-pulse'
          }`}>
            {order.status === 'Shipped' && <Truck className="w-3.5 h-3.5" />}
            {order.status === 'Packed' && <PackageCheck className="w-3.5 h-3.5" />}
            {order.status === 'Picked' && <CheckCircle2 className="w-3.5 h-3.5" />}
            {order.status === 'In Progress' && <Clock className="w-3.5 h-3.5" />}
            Status: {order.status}
          </span>
        </div>
      </div>

      {/* Progress Bar with Requirement 6 metrics */}
      <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Fulfillment Progress: <strong className="text-white">{pickedCount} / {totalCount} Items Picked</strong>
          </span>
          <span className="font-bold text-orange-400">{progressPercent}% Completed</span>
        </div>
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 h-full rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Target Item Callout (If currently in progress) */}
      {!allPicked && currentTargetItem && (
        <div className="bg-gradient-to-r from-orange-950/40 to-slate-900 border border-orange-500/40 rounded-xl p-3.5 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Current Waypoint Pick:
            </span>
            <span className="text-xs font-mono font-bold bg-slate-800 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">
              {currentTargetItem.locationLabel}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-white">{currentTargetItem.productName}</p>
              <p className="text-xs text-slate-400">
                SKU: <span className="font-mono text-slate-300">{currentTargetItem.sku}</span> • Qty to Pick: <strong className="text-orange-300">{currentTargetItem.quantity} unit</strong>
              </p>
            </div>

            <button
              onClick={() => handleConfirmPick(currentTargetItem)}
              disabled={isProcessing}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-orange-500/20 transition-all"
            >
              <ScanLine className="w-4 h-4" />
              <span>Scan & Confirm</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Item Checklist (Requirement 6 Format) */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Order Items & Location Checklist
        </h4>
        <div className="space-y-1.5">
          {items.map((item, idx) => {
            const isPicked = item.picked;
            const isCurrent = !isPicked && currentTargetItem?.id === item.id;
            const prod = products.find(p => p.id === item.productId);
            const isLowStock = prod && prod.quantity < 5;

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                  isPicked
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-slate-300'
                    : isCurrent
                    ? 'bg-orange-950/30 border-orange-500/60 text-white ring-1 ring-orange-500/30'
                    : 'bg-slate-800/50 border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  {/* Status Checkbox / Icon */}
                  <div className="shrink-0">
                    {isPicked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : isCurrent ? (
                      <Clock className="w-5 h-5 text-orange-400 animate-spin" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600" />
                    )}
                  </div>

                  <div className="truncate">
                    <div className="flex items-center space-x-2">
                      <span className={`font-semibold truncate ${isPicked ? 'line-through text-slate-400' : 'text-white'}`}>
                        {item.productName.split('(')[0].trim()}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        (x{item.quantity})
                      </span>
                      {isLowStock && (
                        <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.2 rounded border border-rose-500/30">
                          Low Stock: {prod?.quantity} left
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Location: <strong className="text-orange-400 font-mono">{item.locationLabel}</strong>
                    </p>
                  </div>
                </div>

                {/* Pick Action / Confirmed Timestamp */}
                <div className="shrink-0 flex items-center space-x-2">
                  {isPicked ? (
                    <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/60 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Picked
                    </span>
                  ) : (
                    <button
                      onClick={() => handleConfirmPick(item)}
                      disabled={isProcessing}
                      className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-orange-500 text-slate-200 hover:text-white text-[11px] font-semibold transition-colors flex items-center gap-1"
                    >
                      <ScanLine className="w-3 h-3" /> Pick
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Post-Pick Stage Advancement (Packing & Shipping) */}
      {allPicked && (
        <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-xl p-3.5 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-emerald-300">
              <PackageCheck className="w-5 h-5" />
              <span className="font-bold text-sm">All {totalCount} Items Picked Successfully!</span>
            </div>
            <span className="text-xs bg-emerald-900/80 text-emerald-200 px-2.5 py-0.5 rounded-full border border-emerald-700">
              Ready for Station
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {order.status === 'Picked' && (
              <button
                onClick={() => onAdvanceStatus(order.id, 'Packed')}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3 rounded-xl text-xs shadow-md transition-all"
              >
                <Box className="w-4 h-4" />
                <span>Move to Packing Station</span>
              </button>
            )}

            {order.status === 'Packed' && (
              <button
                onClick={() => onAdvanceStatus(order.id, 'Shipped')}
                className="w-full flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-3 rounded-xl text-xs shadow-md transition-all"
              >
                <Truck className="w-4 h-4" />
                <span>Dispatch to Shipping Dock</span>
              </button>
            )}

            {order.status === 'Shipped' && (
              <div className="col-span-2 text-center text-xs text-purple-300 bg-purple-950/60 p-2 rounded-lg border border-purple-800 font-semibold flex items-center justify-center gap-2">
                <Truck className="w-4 h-4" /> Dispatched to Courier Outbound Bay • SLA Met on-time!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Real-time Inventory Stock Out / Anomaly Modal (Requirement 7) */}
      {stockErrorModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-rose-500/60 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">⚠️ Product Unavailable at Primary Slot</h4>
                <p className="text-xs text-rose-300 font-medium">Real-Time Inventory Validation Anomaly</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1 text-slate-300">
              <p>Item: <strong className="text-white">{stockErrorModal.item.productName}</strong></p>
              <p>Primary Slot: <span className="font-mono text-rose-400">{stockErrorModal.item.locationLabel}</span></p>
              <p>Current Shelf Stock: <strong className="text-rose-400">{stockErrorModal.product.quantity} units remaining</strong></p>
            </div>

            {/* Suggestions */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Suggested Resolution:</p>
              
              {/* Alternative Location Suggestion */}
              {stockErrorModal.product.alternativeLocationLabel && (
                <div className="bg-slate-800/80 border border-amber-500/40 p-2.5 rounded-xl text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-amber-300">📦 Alternative Warehouse Location</p>
                    <p className="text-slate-400">{stockErrorModal.product.alternativeLocationLabel}</p>
                  </div>
                  <button
                    onClick={() => handleConfirmPick(stockErrorModal.item)}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs"
                  >
                    Reroute Here
                  </button>
                </div>
              )}

              {/* Similar Product Substitution */}
              {stockErrorModal.product.similarProductId && stockErrorModal.product.similarProductName && (
                <div className="bg-slate-800/80 border border-blue-500/40 p-2.5 rounded-xl text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-blue-300">🔄 Similar Available Product</p>
                    <p className="text-slate-400">{stockErrorModal.product.similarProductName}</p>
                  </div>
                  <button
                    onClick={() => handlePickSubstitute(stockErrorModal.item, stockErrorModal.product.similarProductId!)}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                  >
                    Substitute
                  </button>
                </div>
              )}

              {/* Restock Trigger */}
              <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-200">⚡ Automated Restock Request</p>
                  <p className="text-slate-400">Transfer 20 units from bulk replenishment</p>
                </div>
                <button
                  onClick={async () => {
                    await onRestock(stockErrorModal.product.id);
                    setStockErrorModal(null);
                  }}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Restock
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setStockErrorModal(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
