import React, { useState } from 'react';
import { AIRecommendation } from '../types.ts';
import { 
  Sparkles, 
  Bot, 
  ArrowRight, 
  CheckCircle2, 
  RefreshCw, 
  Zap, 
  TrendingUp, 
  Boxes, 
  Users, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';

interface AIRecommendationPanelProps {
  recommendations: AIRecommendation[];
  onRunLiveAudit: () => Promise<void>;
  isLoadingAudit: boolean;
  onApplyRecommendation?: (rec: AIRecommendation) => Promise<void>;
}

export const AIRecommendationPanel: React.FC<AIRecommendationPanelProps> = ({
  recommendations,
  onRunLiveAudit,
  isLoadingAudit,
  onApplyRecommendation
}) => {
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleApply = async (rec: AIRecommendation) => {
    setApplyingId(rec.id);
    if (onApplyRecommendation) {
      await onApplyRecommendation(rec);
    } else {
      await new Promise(r => setTimeout(r, 600));
    }
    setAppliedIds(prev => [...prev, rec.id]);
    setApplyingId(null);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'slotting':
        return <Boxes className="w-4 h-4 text-orange-400" />;
      case 'workforce':
        return <Users className="w-4 h-4 text-blue-400" />;
      case 'priority':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'stock':
        return <RefreshCw className="w-4 h-4 text-purple-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              🤖 AI Warehouse Recommendations Engine
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-purple-300" /> Gemini 3.7 Flash + Heuristic Optimizer
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Continuous spatial optimization, workforce balancing & predictive inventory slotting
            </p>
          </div>
        </div>

        {/* Live Gemini Trigger Button */}
        <button
          onClick={onRunLiveAudit}
          disabled={isLoadingAudit}
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAudit ? 'animate-spin' : ''}`} />
          <span>{isLoadingAudit ? 'Auditing Spatial Telemetry...' : 'Run Live Gemini AI Audit'}</span>
        </button>
      </div>

      {/* Recommendations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {recommendations.map(rec => {
          const isApplied = appliedIds.includes(rec.id);
          const isApplying = applyingId === rec.id;

          return (
            <div
              key={rec.id}
              className={`p-4 rounded-xl border transition-all space-y-3 relative overflow-hidden ${
                isApplied
                  ? 'bg-emerald-950/20 border-emerald-800/60 opacity-80'
                  : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600 hover:bg-slate-800/80'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-700">
                    {getTypeIcon(rec.type)}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    {rec.type} Optimization
                  </span>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  rec.priority === 'high'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {rec.priority.toUpperCase()} IMPACT
                </span>
              </div>

              {/* Title & Description */}
              <div>
                <h4 className="text-sm font-bold text-white leading-snug">{rec.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{rec.description}</p>
              </div>

              {/* Quantified Impact Badge */}
              <div className="bg-purple-950/40 border border-purple-800/50 p-2.5 rounded-lg text-xs space-y-1">
                <div className="flex items-center space-x-1.5 text-purple-300 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Projected Operational Gain:</span>
                </div>
                <p className="text-[11px] text-purple-200 font-medium">
                  {rec.impact}
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">
                  Engine: {rec.generatedBy === 'gemini' ? 'Gemini 3.7 Flash' : 'Spatial Heuristic'}
                </span>

                {isApplied ? (
                  <div className="flex items-center space-x-1 text-emerald-400 text-xs font-bold py-1.5 px-3 bg-emerald-950/60 rounded-lg border border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Applied</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleApply(rec)}
                    disabled={isApplying}
                    className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold py-1.5 px-3 rounded-lg shadow-md transition-all group"
                  >
                    <span>{isApplying ? 'Applying...' : rec.actionLabel}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
