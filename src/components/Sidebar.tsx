import React from 'react';
import { 
  Zap, 
  ClipboardList, 
  MapPin, 
  Package, 
  AlertTriangle, 
  Sparkles, 
  BarChart3, 
  PlusCircle
} from 'lucide-react';

export type NavTab = 
  | 'smart-picking' 
  | 'orders' 
  | 'warehouse-map' 
  | 'inventory' 
  | 'bottlenecks' 
  | 'ai-insights' 
  | 'analytics';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingOrdersCount: number;
  bottlenecksCount: number;
  aiRecommendationsCount: number;
  onOpenNewOrderModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  pendingOrdersCount,
  bottlenecksCount,
  aiRecommendationsCount,
  onOpenNewOrderModal
}) => {
  const navItems = [
    {
      id: 'smart-picking' as NavTab,
      label: 'Smart Picking & Route',
      sublabel: 'AI Path & Live Picker',
      icon: Zap,
      badge: 'Feature Focus',
      badgeColor: 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
    },
    {
      id: 'orders' as NavTab,
      label: 'Order Selection & Queue',
      sublabel: 'Priority Scoring & SLAs',
      icon: ClipboardList,
      count: pendingOrdersCount,
      countColor: 'bg-amber-500/20 text-amber-300'
    },
    {
      id: 'warehouse-map' as NavTab,
      label: 'Warehouse Layout & Map',
      sublabel: 'Aisles, Shelves & Heatmap',
      icon: MapPin
    },
    {
      id: 'inventory' as NavTab,
      label: 'Inventory & Locations',
      sublabel: 'Product Mapping & Slots',
      icon: Package
    },
    {
      id: 'bottlenecks' as NavTab,
      label: 'Warehouse Bottlenecks',
      sublabel: 'Congestion & Hotspots',
      icon: AlertTriangle,
      count: bottlenecksCount,
      countColor: 'bg-rose-500/20 text-rose-300'
    },
    {
      id: 'ai-insights' as NavTab,
      label: 'AI Recommendations',
      sublabel: 'Gemini Engine & Slotting',
      icon: Sparkles,
      count: aiRecommendationsCount,
      countColor: 'bg-purple-500/20 text-purple-300'
    },
    {
      id: 'analytics' as NavTab,
      label: 'Operations Analytics',
      sublabel: 'Walking Distance & Time',
      icon: BarChart3
    }
  ];

  return (
    <aside className="w-full lg:w-72 bg-slate-900/90 border-r border-slate-800 flex flex-col justify-between shrink-0 p-3 sm:p-4">
      <div className="space-y-4">
        {/* New Order Trigger for Hackathon Demo */}
        <button
          onClick={onOpenNewOrderModal}
          className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-orange-500/20 transition-all text-sm group"
        >
          <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          <span>Inject Test Order</span>
        </button>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all group ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700 font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className={`p-2 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-orange-500 text-white shadow-sm' 
                      : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-700'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold leading-tight truncate">{item.label}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.sublabel}</p>
                  </div>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ml-1 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}

                {item.count !== undefined && item.count > 0 && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ml-1 ${item.countColor}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Picker Operator Active Card */}
      <div className="pt-4 border-t border-slate-800/80 mt-4">
        <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-xs text-white ring-2 ring-slate-700">
            DM
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-200 truncate">Devon Miles</p>
            <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Active Picker #4
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
