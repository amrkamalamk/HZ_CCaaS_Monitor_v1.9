
import React, { useMemo } from 'react';
import { ReasonBranchData, BranchData, WrapUpData } from '../types';

interface Props {
  reasonBranchData: ReasonBranchData[];
  branchData: BranchData[];
  wrapUpData: WrapUpData[];
}

const ReasonsBranchTab: React.FC<Props> = ({ reasonBranchData, branchData, wrapUpData }) => {
  const sortedReasons = useMemo(() => 
    [...wrapUpData].sort((a, b) => b.count - a.count).map(r => r.name)
  , [wrapUpData]);

  const sortedBranches = useMemo(() => 
    [...branchData].sort((a, b) => b.offered - a.offered).map(b => b.name)
  , [branchData]);

  const matrix = useMemo(() => {
    const data: Record<string, Record<string, {count: number, percent: number}>> = {};
    sortedBranches.forEach(b => {
      data[b] = {};
      const branchTotal = reasonBranchData.filter(d => d.branch === b).reduce((acc, d) => acc + d.count, 0);
      sortedReasons.forEach(r => {
        const item = reasonBranchData.find(d => d.branch === b && d.reason === r);
        const count = item ? item.count : 0;
        data[b][r] = {
          count,
          percent: branchTotal > 0 ? (count / branchTotal) * 100 : 0
        };
      });
    });
    return data;
  }, [reasonBranchData, sortedBranches, sortedReasons]);

  const totalCalls = useMemo(() => wrapUpData.reduce((acc, r) => acc + r.count, 0), [wrapUpData]);
  const topReason = wrapUpData[0];
  const highestBranch = branchData[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#1e1f24] p-5 rounded-2xl border border-white/5 shadow-2xl flex flex-col items-center text-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Conversations</p>
          <p className="text-2xl font-black text-white tracking-tight">{totalCalls.toLocaleString()}</p>
        </div>
        <div className="bg-[#1e1f24] p-5 rounded-2xl border border-white/5 shadow-2xl flex flex-col items-center text-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Top Call Reason</p>
          <p className="text-lg font-black text-rose-500 tracking-tight truncate w-full">
            {topReason ? `${topReason.name} (${((topReason.count / totalCalls) * 100).toFixed(1)}%)` : 'N/A'}
          </p>
        </div>
        <div className="bg-[#1e1f24] p-5 rounded-2xl border border-white/5 shadow-2xl flex flex-col items-center text-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Peak Branch</p>
          <p className="text-lg font-black text-white tracking-tight truncate w-full">{highestBranch?.name || 'N/A'}</p>
        </div>
      </div>

      <div className="bg-[#1e1f24] p-6 rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-black uppercase text-white tracking-tight flex items-center gap-2">
            <i className="fa-solid fa-border-all text-rose-500"></i> Operational Intensity Matrix
          </h3>
        </div>
        
        <div className="overflow-x-auto no-scrollbar pb-4">
          <table className="w-full border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="p-2 text-[10px] font-black uppercase text-slate-500 text-left bg-black/20 rounded-lg min-w-[200px]">Reason \ Branch</th>
                {sortedBranches.map(b => (
                  <th key={b} className="p-2 text-[10px] font-black uppercase text-slate-400 text-center bg-black/20 rounded-lg min-w-[100px] leading-tight">
                    {b.replace(' - Tawn Hyp.', '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedReasons.map(r => (
                <tr key={r}>
                  <td className="p-3 text-[11px] font-black text-slate-300 bg-black/20 rounded-lg border border-white/5 truncate max-w-[200px]">
                    {r}
                  </td>
                  {sortedBranches.map(b => {
                    const val = matrix[b]?.[r]?.percent || 0;
                    const count = matrix[b]?.[r]?.count || 0;
                    
                    const getBgColor = (p: number) => {
                      if (p === 0) return 'bg-black/10 text-slate-700';
                      if (p < 5) return 'bg-[#1e1f24] text-slate-400';
                      if (p < 15) return 'bg-rose-500/10 text-rose-400';
                      if (p < 30) return 'bg-rose-500/30 text-rose-300';
                      if (p < 50) return 'bg-rose-500/60 text-white';
                      return 'bg-rose-600 text-white';
                    };

                    return (
                      <td key={b} className={`p-3 text-center rounded-lg transition-all border border-transparent ${getBgColor(val)}`}>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black">{val.toFixed(1)}%</span>
                          <span className="text-[9px] font-bold opacity-40 uppercase tracking-tighter">{count}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReasonsBranchTab;
