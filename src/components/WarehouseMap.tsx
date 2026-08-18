import React, { useState, useEffect } from 'react';
import { WarehouseLocation, PickRoute, RouteNode, Product } from '../types.ts';
import { Layers, Eye, Zap, Flame, Info, CheckCircle2, ChevronRight, Navigation, Sparkles } from 'lucide-react';

interface WarehouseMapProps {
  locations: WarehouseLocation[];
  activeRoute?: PickRoute;
  products?: Product[];
  currentStepIndex?: number;
  highlightLocationId?: string;
  onSelectLocation?: (location: WarehouseLocation) => void;
  showComparisonToggle?: boolean;
}

export const WarehouseMap: React.FC<WarehouseMapProps> = ({
  locations,
  activeRoute,
  products = [],
  currentStepIndex = 0,
  highlightLocationId,
  onSelectLocation,
  showComparisonToggle = true
}) => {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [viewMode, setViewMode] = useState<'optimized' | 'naive'>('optimized');
  const [selectedLoc, setSelectedLoc] = useState<WarehouseLocation | null>(null);
  const [workerPosIndex, setWorkerPosIndex] = useState(currentStepIndex);

  useEffect(() => {
    setWorkerPosIndex(currentStepIndex);
  }, [currentStepIndex]);

  // Handle location click
  const handleLocationClick = (loc: WarehouseLocation) => {
    setSelectedLoc(loc);
    if (onSelectLocation) onSelectLocation(loc);
  };

  // Find products stored in a location
  const getProductsInLoc = (locId: string) => {
    return products.filter(p => p.locationId === locId);
  };

  // Calculate coordinates and path string
  const nodes = activeRoute?.nodes || [];
  
  // Build SVG path for optimized route
  const getOptimizedPathString = () => {
    if (!nodes || nodes.length < 2) return '';
    let path = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      // Draw Manhattan path via cross-aisle
      const midY = (prev.y + curr.y) / 2 > 350 ? 460 : 140;
      path += ` L ${prev.x} ${midY} L ${curr.x} ${midY} L ${curr.x} ${curr.y}`;
    }
    return path;
  };

  // Build SVG path for naive unoptimized route (intentionally criss-crossing)
  const getNaivePathString = () => {
    if (!nodes || nodes.length < 2) return '';
    // Reverse or scramble the nodes
    const pickNodes = nodes.filter(n => n.type === 'pick');
    const startNode = nodes[0];
    const endNode = nodes[nodes.length - 1];
    
    // Zigzag order
    const naiveOrder = [startNode, ...[...pickNodes].reverse(), endNode];
    let path = `M ${naiveOrder[0].x} ${naiveOrder[0].y}`;
    for (let i = 1; i < naiveOrder.length; i++) {
      path += ` L ${naiveOrder[i].x} ${naiveOrder[i].y}`;
    }
    return path;
  };

  // Get current active node position for worker avatar
  const activeNode = nodes[workerPosIndex] || nodes[0];

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 relative overflow-hidden shadow-xl">
      {/* Map Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              Live Warehouse Spatial Grid
              {activeRoute && (
                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/80">
                  Route Active ({activeRoute.nodes.length} Steps)
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">
              Corridor Aisles A1-C3 • 0.35m Scale • Automated Pathfinding
            </p>
          </div>
        </div>

        {/* View Controls & Toggles */}
        <div className="flex items-center space-x-2">
          {/* Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
              showHeatmap
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Heatmap</span>
          </button>

          {/* Naive vs AI Route Comparison */}
          {showComparisonToggle && activeRoute && (
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 text-xs">
              <button
                onClick={() => setViewMode('optimized')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1 ${
                  viewMode === 'optimized'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>AI Route (-{activeRoute.distanceSavedPercent}%)</span>
              </button>
              <button
                onClick={() => setViewMode('naive')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  viewMode === 'naive'
                    ? 'bg-rose-500/80 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Naive (Unsorted)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main SVG Warehouse Floor Canvas */}
      <div className="relative w-full aspect-[16/11] bg-slate-950/80 rounded-xl border border-slate-800/80 overflow-hidden flex items-center justify-center p-2">
        <svg
          viewBox="0 0 960 720"
          className="w-full h-full select-none"
        >
          {/* Definitions for Gradients, Markers, and Filters */}
          <defs>
            <linearGradient id="optRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>

            <linearGradient id="naiveRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#fda4af" />
            </linearGradient>

            {/* Glowing filter */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Arrowhead marker */}
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#f97316" />
            </marker>
          </defs>

          {/* Grid background floor lines */}
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" strokeOpacity="0.4" />
          </pattern>
          <rect width="960" height="720" fill="url(#grid)" />

          {/* Warehouse Zones Background Shading */}
          {/* Receiving Bay Zone (Top) */}
          <rect x="60" y="30" width="840" height="90" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="80" y="55" fill="#64748b" fontSize="12" fontWeight="700" letterSpacing="1">
            RECEIVING & INBOUND DOCKS (NORTH)
          </text>

          {/* Zone A Column */}
          <rect x="80" y="160" width="280" height="290" rx="10" fill="#0f172a" fillOpacity="0.6" stroke="#1e293b" strokeWidth="1.5" />
          <text x="95" y="185" fill="#f97316" fontSize="12" fontWeight="800" letterSpacing="0.5">
            ZONE A • ELECTRONICS & FAST-MOVERS
          </text>

          {/* Zone B Column */}
          <rect x="380" y="160" width="260" height="290" rx="10" fill="#0f172a" fillOpacity="0.6" stroke="#1e293b" strokeWidth="1.5" />
          <text x="395" y="185" fill="#3b82f6" fontSize="12" fontWeight="800" letterSpacing="0.5">
            ZONE B • PERIPHERALS & DISPLAYS
          </text>

          {/* Zone C Column */}
          <rect x="660" y="160" width="230" height="290" rx="10" fill="#0f172a" fillOpacity="0.6" stroke="#1e293b" strokeWidth="1.5" />
          <text x="675" y="185" fill="#a855f7" fontSize="12" fontWeight="800" letterSpacing="0.5">
            ZONE C • OVERFLOW & LOGISTICS
          </text>

          {/* Packing & Shipping Zone (Bottom) */}
          <rect x="60" y="490" width="840" height="190" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="80" y="515" fill="#10b981" fontSize="12" fontWeight="800" letterSpacing="1">
            FULFILLMENT PACKING & OUTBOUND DISPATCH DOCKS (SOUTH)
          </text>

          {/* Cross-Aisle Walkways */}
          <line x1="60" y1="140" x2="900" y2="140" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />
          <text x="820" y="135" fill="#475569" fontSize="10" fontWeight="600">Cross-Aisle (North)</text>

          <line x1="60" y1="465" x2="900" y2="465" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />
          <text x="820" y="460" fill="#475569" fontSize="10" fontWeight="600">Cross-Aisle (South)</text>

          {/* DRAW ROUTE PATH LINES */}
          {activeRoute && viewMode === 'naive' && (
            <path
              d={getNaivePathString()}
              fill="none"
              stroke="url(#naiveRouteGrad)"
              strokeWidth="3.5"
              strokeDasharray="6 6"
              className="animate-pulse"
              opacity="0.85"
            />
          )}

          {activeRoute && viewMode === 'optimized' && (
            <>
              {/* Glow backdrop line */}
              <path
                d={getOptimizedPathString()}
                fill="none"
                stroke="#f97316"
                strokeWidth="6"
                opacity="0.3"
                filter="url(#glow)"
              />
              {/* Main animated optimized trajectory */}
              <path
                d={getOptimizedPathString()}
                fill="none"
                stroke="url(#optRouteGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd="url(#arrowhead)"
              />
            </>
          )}

          {/* RENDER ALL WAREHOUSE SHELVES & BAYS */}
          {locations.map(loc => {
            const isHighlighted = highlightLocationId === loc.id;
            const isSelected = selectedLoc?.id === loc.id;
            const routeNode = nodes.find(n => n.locationId === loc.id);
            const isPickStop = !!routeNode && routeNode.type === 'pick';
            const isStartStop = !!routeNode && routeNode.type === 'start';
            const isPackingStop = !!routeNode && routeNode.type === 'packing';
            const isShippingStop = !!routeNode && routeNode.type === 'shipping';

            // Heatmap color
            let boxFill = '#1e293b';
            let boxStroke = '#334155';
            if (showHeatmap) {
              if (loc.congestionScore > 75) {
                boxFill = '#e11d48'; // Critical red
                boxStroke = '#f43f5e';
              } else if (loc.congestionScore > 50) {
                boxFill = '#d97706'; // Orange-Amber
                boxStroke = '#f59e0b';
              } else {
                boxFill = '#047857'; // Green
                boxStroke = '#10b981';
              }
            } else if (isPickStop) {
              boxFill = '#7c2d12'; // Pick stop warm
              boxStroke = '#ea580c';
            } else if (isStartStop || isPackingStop || isShippingStop) {
              boxFill = '#064e3b';
              boxStroke = '#059669';
            }

            const width = loc.zone === 'Receiving' || loc.zone === 'Packing' || loc.zone === 'Shipping' ? 100 : 75;
            const height = 48;

            return (
              <g
                key={loc.id}
                onClick={() => handleLocationClick(loc)}
                className="cursor-pointer transition-transform duration-150 hover:opacity-90"
              >
                {/* Location Box */}
                <rect
                  x={loc.x - width / 2}
                  y={loc.y - height / 2}
                  width={width}
                  height={height}
                  rx="6"
                  fill={boxFill}
                  stroke={isSelected || isHighlighted ? '#f97316' : boxStroke}
                  strokeWidth={isSelected || isHighlighted ? 2.5 : 1.5}
                  className={isHighlighted ? 'animate-pulse' : ''}
                />

                {/* Shelf Label */}
                <text
                  x={loc.x}
                  y={loc.y - 4}
                  textAnchor="middle"
                  fill={isPickStop ? '#fed7aa' : '#f8fafc'}
                  fontSize="10"
                  fontWeight="700"
                >
                  {loc.label}
                </text>

                {/* Subtext info */}
                <text
                  x={loc.x}
                  y={loc.y + 12}
                  textAnchor="middle"
                  fill={showHeatmap ? '#ffffff' : '#94a3b8'}
                  fontSize="8.5"
                  fontWeight="500"
                >
                  {showHeatmap ? `${loc.congestionScore}% Traffic` : loc.shelf}
                </text>

                {/* If this is an active pick stop, draw Step Number Badge */}
                {routeNode && (
                  <g>
                    <circle
                      cx={loc.x + width / 2 - 4}
                      cy={loc.y - height / 2 + 4}
                      r="10"
                      fill="#f97316"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={loc.x + width / 2 - 4}
                      y={loc.y - height / 2 + 7.5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="9.5"
                      fontWeight="900"
                    >
                      {routeNode.orderIndex === 0 ? 'S' : routeNode.orderIndex}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* ACTIVE WORKER CART POSITION MARKER */}
          {activeNode && (
            <g
              transform={`translate(${activeNode.x}, ${activeNode.y})`}
              className="transition-all duration-500 ease-in-out"
            >
              {/* Pulsing ring */}
              <circle r="18" fill="#f97316" fillOpacity="0.25" className="animate-ping" />
              <circle r="12" fill="#ea580c" stroke="#ffffff" strokeWidth="2.5" />
              {/* Worker Cart Icon indicator */}
              <circle r="4" fill="#ffffff" />
            </g>
          )}
        </svg>

        {/* Floating Mini Legend */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 text-[10px] text-slate-300 space-y-1 shadow-lg pointer-events-none">
          <p className="font-bold text-slate-100 text-xs mb-1">Floor Legend</p>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            <span>Target Pick Stop</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Receiving & Packing Station</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span>Zone A2 Bottleneck Bay</span>
          </div>
        </div>

        {/* Worker Position Callout */}
        {activeNode && (
          <div className="absolute top-3 right-3 bg-slate-900/95 backdrop-blur-md border border-orange-500/40 rounded-xl px-3 py-2 text-xs text-white shadow-xl flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></div>
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Active Cart Station</span>
              <span className="font-bold text-orange-400">{activeNode.label}</span>
            </div>
          </div>
        )}
      </div>

      {/* Selected Location Details Drawer Modal / Banner */}
      {selectedLoc && (
        <div className="mt-3 bg-slate-800/90 border border-slate-700 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400 font-bold text-xs">
              {selectedLoc.zone}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h4 className="text-sm font-bold text-white">{selectedLoc.label}</h4>
                <span className="text-[11px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-medium">
                  {selectedLoc.description}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Congestion: <span className={selectedLoc.congestionScore > 70 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{selectedLoc.congestionScore}%</span> • Recent Picks: {selectedLoc.recentPicksCount} units
              </p>
            </div>
          </div>

          {/* Products in this location */}
          <div className="flex items-center space-x-2">
            {getProductsInLoc(selectedLoc.id).map(prod => (
              <div key={prod.id} className="bg-slate-900 border border-slate-700/80 px-2.5 py-1 rounded-lg text-xs">
                <span className="font-semibold text-slate-200">{prod.name.split('(')[0]}</span>
                <span className="ml-1.5 text-emerald-400 font-bold">Qty: {prod.quantity}</span>
              </div>
            ))}
            <button
              onClick={() => setSelectedLoc(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
