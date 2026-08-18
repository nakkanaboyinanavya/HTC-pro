import React, { useState } from 'react';
import { Product, WarehouseLocation } from '../types.ts';
import { Package, MapPin, RefreshCw, Layers, ArrowRight, ShieldCheck, Search, Boxes } from 'lucide-react';

interface InventoryViewProps {
  products: Product[];
  locations: WarehouseLocation[];
  onRestockProduct: (productId: string) => Promise<void>;
  onReslotProduct: (productId: string, newLocationId: string) => Promise<void>;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  locations,
  onRestockProduct,
  onReslotProduct
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [reslotModal, setReslotModal] = useState<Product | null>(null);
  const [targetLocId, setTargetLocId] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.locationLabel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExecuteReslot = async () => {
    if (!reslotModal || !targetLocId) return;
    setIsUpdating(true);
    await onReslotProduct(reslotModal.id, targetLocId);
    setIsUpdating(false);
    setReslotModal(null);
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Product Location Mapping & Inventory Catalog
              <span className="text-xs text-slate-400 font-normal">({products.length} catalog SKUs)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Assigned warehouse coordinates, velocity ratings, and overflow staging slots
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search SKU, product, or shelf..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-orange-500 w-64"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
              <th className="pb-2 font-bold">Product Name & Category</th>
              <th className="pb-2 font-bold">SKU</th>
              <th className="pb-2 font-bold">Warehouse Location</th>
              <th className="pb-2 font-bold">Stock Qty</th>
              <th className="pb-2 font-bold">Velocity</th>
              <th className="pb-2 font-bold">Alternative Location</th>
              <th className="pb-2 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredProducts.map(prod => {
              const isLowStock = prod.quantity < 10;

              return (
                <tr key={prod.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3">
                    <p className="font-bold text-white">{prod.name}</p>
                    <p className="text-[10px] text-slate-500">{prod.category} • ${prod.price}</p>
                  </td>

                  <td className="py-3 font-mono text-slate-300 font-semibold">{prod.sku}</td>

                  {/* Location Badge (Requirement 2) */}
                  <td className="py-3">
                    <span className="bg-orange-950/80 text-orange-300 border border-orange-500/40 font-mono font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5 w-max shadow-sm">
                      <MapPin className="w-3 h-3 text-orange-400" />
                      {prod.locationLabel}
                    </span>
                  </td>

                  {/* Stock Qty */}
                  <td className="py-3">
                    <span className={`font-bold ${isLowStock ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {prod.quantity} units
                    </span>
                    {isLowStock && (
                      <span className="block text-[10px] text-rose-400/80 font-semibold">⚠️ Restock needed</span>
                    )}
                  </td>

                  {/* Velocity */}
                  <td className="py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      prod.velocity === 'High'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {prod.velocity} Velocity
                    </span>
                  </td>

                  {/* Alternative Location */}
                  <td className="py-3 text-slate-400 text-[11px]">
                    {prod.alternativeLocationLabel || '—'}
                  </td>

                  {/* Actions */}
                  <td className="py-3 text-right space-x-2">
                    <button
                      onClick={() => onRestockProduct(prod.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors"
                      title="Restock +20 units"
                    >
                      + Restock
                    </button>
                    <button
                      onClick={() => {
                        setReslotModal(prod);
                        setTargetLocId(locations[0]?.id || '');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 text-[11px] font-semibold border border-orange-500/30 transition-colors"
                    >
                      Re-slot
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Re-slotting Modal */}
      {reslotModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2 text-orange-400">
                <Boxes className="w-5 h-5" />
                <h4 className="font-bold text-white text-base">Re-slot Inventory Item</h4>
              </div>
              <button
                onClick={() => setReslotModal(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
              <p>Item: <strong className="text-white">{reslotModal.name}</strong></p>
              <p>Current Slot: <span className="font-mono text-orange-400">{reslotModal.locationLabel}</span></p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Select New Warehouse Shelf Slot:</label>
              <select
                value={targetLocId}
                onChange={(e) => setTargetLocId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
              >
                {locations.filter(l => l.zone !== 'Receiving' && l.zone !== 'Packing' && l.zone !== 'Shipping').map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.label} — {loc.description} (Zone {loc.zone})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                onClick={() => setReslotModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteReslot}
                disabled={isUpdating}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-md"
              >
                {isUpdating ? 'Moving...' : 'Confirm Re-slot'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
