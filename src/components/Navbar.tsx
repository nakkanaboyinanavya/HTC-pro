import React from 'react';
import { Box, Layers, RefreshCw, Zap, ShieldCheck, Sparkles, Navigation } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  onResetDemo: () => void;
  isResetting: boolean;
  onSelectScenario: (scenario: 'rush' | 'bottleneck' | 'stockout') => void;
  activeOrdersCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onResetDemo,
  isResetting,
  onSelectScenario,
  activeOrdersCount
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & System Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 ring-1 ring-white/20">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  SmartWarehouse OS
                </span>
                <span className="bg-orange-500/20 text-orange-400 text-xs font-semibold px-2 py-0.5 rounded-full border border-orange-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Route Optimizer
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Autonomous Picking Sequence & Warehouse Pathfinding Engine
              </p>
            </div>
          </div>

          {/* Quick Demo Scenarios & Actions */}
          <div className="flex items-center space-x-3">
            {/* Quick Demo Presets */}
            <div className="hidden lg:flex items-center bg-slate-800/80 border border-slate-700 rounded-lg p-1 space-x-1">
              <span className="text-xs text-slate-400 px-2 font-medium flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" /> Demo:
              </span>
              <button
                onClick={() => onSelectScenario('rush')}
                className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                title="Scenario: High Priority Order #1024 (Rahul)"
              >
                1. Multi-Zone Rush
              </button>
              <button
                onClick={() => onSelectScenario('bottleneck')}
                className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                title="Scenario: Zone A2 Congestion"
              >
                2. Zone A2 Bottleneck
              </button>
              <button
                onClick={() => onSelectScenario('stockout')}
                className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                title="Scenario: Out of stock validation & alternate routing"
              >
                3. Stock Anomaly
              </button>
            </div>

            {/* Warehouse Status Badge */}
            <div className="hidden md:flex items-center space-x-2 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-lg text-emerald-400 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-semibold">Hub Alpha-1: Live</span>
              <span className="text-emerald-500/80">({activeOrdersCount} Pending)</span>
            </div>

            {/* Reset Demo Data Button */}
            <button
              onClick={onResetDemo}
              disabled={isResetting}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 transition-all shadow-sm disabled:opacity-50"
              title="Reset sample orders and locations for clean presentation"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-orange-400' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
