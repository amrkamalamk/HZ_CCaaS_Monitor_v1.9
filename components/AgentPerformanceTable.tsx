
import React from 'react';
import { AgentPerformance } from '../types';

interface Props {
  agents: AgentPerformance[];
}

const AgentPerformanceTable: React.FC<Props> = ({ agents }) => {
  const formatCoverage = (agent: AgentPerformance) => {
    if (!agent.firstActivity || !agent.lastActivity) return '0h 0m';
    const diff = agent.lastActivity.getTime() - agent.firstActivity.getTime();
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m`;
  };

  const sortedAgents = [...agents].sort((a, b) => b.answered - a.answered);
  const totalHandled = agents.reduce((acc, a) => acc + a.answered, 0);
  const totalDropped = agents.reduce((acc, a) => acc + a.missed, 0);
  const agentCount = agents.length;

  const calculateTotalCoverage = () => {
    let totalMs = 0;
    agents.forEach(agent => {
      if (agent.firstActivity && agent.lastActivity) {
        totalMs += agent.lastActivity.getTime() - agent.firstActivity.getTime();
      }
    });
    const h = Math.floor(totalMs / (1000 * 60 * 60));
    const m = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m`;
  };

  return (
    <div className="overflow-x-auto custom-scrollbar bg-[#1e1f24]">
      <table className="w-full text-left border-separate border-spacing-y-2 px-4">
        <thead>
          <tr className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500">
            <th className="px-6 py-4">Agent Name</th>
            <th className="px-6 py-4 text-center">Session Coverage</th>
            <th className="px-6 py-4 text-center">Handled</th>
            <th className="px-6 py-4 text-center">Dropped</th>
          </tr>
        </thead>
        <tbody className="text-xs">
          {sortedAgents.map((agent) => (
            <tr key={agent.userId} className="bg-black/20 hover:bg-black/40 transition-all group">
              <td className="px-6 py-4 rounded-l-2xl border-y border-l border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 font-black uppercase border border-rose-500/20 shadow-sm">
                    {agent.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <p className="font-black text-white text-sm tracking-tight">{agent.name}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-center font-bold text-slate-400 border-y border-white/5">
                {formatCoverage(agent)}
              </td>
              <td className="px-6 py-4 text-center border-y border-white/5">
                <span className="text-sm font-black text-white">{agent.answered}</span>
              </td>
              <td className="px-6 py-4 rounded-r-2xl text-center border-y border-r border-white/5">
                <span className={`text-sm font-black ${agent.missed > 0 ? 'text-rose-500 bg-rose-500/10 px-2 py-1 rounded-md' : 'text-slate-700'}`}>
                  {agent.missed}
                </span>
              </td>
            </tr>
          ))}
          {agents.length > 0 && (
            <tr className="bg-rose-500/5 border-t-2 border-rose-500">
              <td className="px-6 py-6 rounded-l-2xl border-y border-l border-rose-500/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-rose-500 flex items-center justify-center text-white font-black uppercase shadow-lg shadow-rose-500/20">
                    <i className="fa-solid fa-users"></i>
                  </div>
                  <div>
                    <p className="font-black text-white uppercase tracking-wider text-xs">Total Squad</p>
                    <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest">{agentCount} Active Agents</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-6 text-center font-black text-slate-300 border-y border-rose-500/20">
                {calculateTotalCoverage()}
              </td>
              <td className="px-6 py-6 text-center border-y border-rose-500/20">
                <span className="text-lg font-black text-white">{totalHandled}</span>
              </td>
              <td className="px-6 py-6 rounded-r-2xl text-center border-y border-r border-rose-500/20">
                <span className={`text-lg font-black ${totalDropped > 0 ? 'text-rose-500' : 'text-slate-700'}`}>
                  {totalDropped}
                </span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AgentPerformanceTable;
