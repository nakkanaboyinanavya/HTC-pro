import React, { useState } from 'react';
import { Product } from '../types.ts';
import { PlusCircle, Package, Zap, User, Mail, Sparkles } from 'lucide-react';

interface NewOrderModalProps {
  products: Product[];
  isOpen: boolean;
  onClose: () => void;
  onCreateOrder: (orderData: {
    customerName: string;
    customerEmail: string;
    priority: string;
    productIds: string[];
  }) => Promise<void>;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  products,
  isOpen,
  onClose,
  onCreateOrder
}) => {
  const [customerName, setCustomerName] = useState('Rahul Verma');
  const [customerEmail, setCustomerEmail] = useState('rahul.v@enterprise.com');
  const [priority, setPriority] = useState('High');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([
    products[0]?.id || 'prod-01',
    products[1]?.id || 'prod-02',
    products[3]?.id || 'prod-04'
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleProduct = (prodId: string) => {
    setSelectedProductIds(prev => 
      prev.includes(prodId) ? prev.filter(id => id !== prodId) : [...prev, prodId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProductIds.length === 0) return;
    setIsSubmitting(true);
    await onCreateOrder({
      customerName,
      customerEmail,
      priority,
      productIds: selectedProductIds
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Inject Test Warehouse Order</h3>
              <p className="text-xs text-slate-400">Trigger live AI sequence optimization & spatial pathfinding</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Customer info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Customer Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Priority SLA Tier</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-semibold"
              >
                <option value="Urgent">🔴 Urgent (Score &gt;90 • SLA Fast-Track)</option>
                <option value="High">🟠 High Priority</option>
                <option value="Medium">🟡 Medium Schedule</option>
                <option value="Normal">🟢 Normal Batch Queue</option>
              </select>
            </div>
          </div>

          {/* Select Items */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Select Warehouse Products for this Order ({selectedProductIds.length} chosen):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {products.map(prod => {
                const isSelected = selectedProductIds.includes(prod.id);
                return (
                  <div
                    key={prod.id}
                    onClick={() => toggleProduct(prod.id)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-orange-500/10 border-orange-500 text-white font-semibold shadow-sm'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="truncate">
                      <p className="truncate text-white">{prod.name.split('(')[0]}</p>
                      <p className="text-[10px] text-orange-400 font-mono">{prod.locationLabel}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="accent-orange-500 rounded"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || selectedProductIds.length === 0}
              className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-lg shadow-orange-500/20 disabled:opacity-50 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? 'Optimizing...' : 'Calculate Route & Inject'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
