
import React, { useMemo } from 'react';
import { InteractionRecord } from '../types';

interface Props {
  recordings: InteractionRecord[];
  fromTime: string;
  toTime: string;
  setFromTime: (t: string) => void;
  setToTime: (t: string) => void;
  onRefresh: () => void;
}

const RecordingsView: React.FC<Props> = ({ recordings, fromTime, toTime, setFromTime, setToTime, onRefresh }) => {
  const REDIRECT_URL = 'https://login.mec1.pure.cloud/?rid=cVXEiT6UVtjG1NboW8cF02ruPKsizt9N7gR_m_IwiRA#/authenticate-adv/org/horizonscope-cx2';

  const baghdadTimeFormatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Baghdad',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }), []);

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s}s`;
  };

  const handlePlay = () => {
    window.open(REDIRECT_URL, '_blank');
  };

  const setTimeRange = (minutes: number) => {
     const now = new Date();
     const start = new Date(now.getTime() - minutes * 60000);
     
     const getBaghdadTimeString = (date: Date) => {
        const parts = new Intl.DateTimeFormat('en-US', {
           timeZone: 'Asia/Baghdad',
           hour: '2-digit',
           minute: '2-digit',
           hourCycle: 'h23'
        }).formatToParts(date);
        const h = parts.find(p => p.type === 'hour')?.value || '00';
        const m = parts.find(p => p.type === 'minute')?.value || '00';
        return `${h}:${m}`;
     };

     setFromTime(getBaghdadTimeString(start));
     setToTime(getBaghdadTimeString(now));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-1 w-full text-left">
          <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-microphone text-rose-500"></i> Call Recordings Terminal
          </h3>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Select 15-minute window or use quick filters
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 bg-[#1e1f24] p-4 rounded-3xl border border-white/5 shadow-2xl w-full lg:w-auto">
          <div className="flex items-center gap-2">
            <label className="text-[10px] font-black uppercase text-slate-500">From</label>
            <input 
              type="time" 
              value={fromTime} 
              onChange={e => setFromTime(e.target.value)}
              className="px-3 py-2 bg-black/40 border border-white/5 rounded-xl text-xs font-bold text-white outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] font-black uppercase text-slate-500">To</label>
            <input 
              type="time" 
              value={toTime} 
              onChange={e => setToTime(e.target.value)}
              className="px-3 py-2 bg-black/40 border border-white/5 rounded-xl text-xs font-bold text-white outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
          <button 
            onClick={onRefresh}
            className="px-4 py-2 bg-rose-500 text-white text-[10px] font-black uppercase rounded-xl hover:bg-rose-600 transition-all shadow-md shadow-rose-500/10"
          >
            Fetch
          </button>
          <div className="h-4 w-px bg-white/10 hidden sm:block"></div>
          <button 
            onClick={() => setTimeRange(15)}
            className="px-3 py-2 bg-white/5 text-slate-300 text-[9px] font-black uppercase rounded-xl hover:bg-white/10 transition-all"
          >
            Last 15m
          </button>
        </div>
      </div>

      <div className="bg-[#1e1f24] rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="bg-black/40 text-[10px] font-black uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4 border-b border-white/5">Interaction ID</th>
                <th className="px-6 py-4 border-b border-white/5 text-center">Time (Baghdad)</th>
                <th className="px-6 py-4 border-b border-white/5 text-center">Direction</th>
                <th className="px-6 py-4 border-b border-white/5 text-center">Duration</th>
                <th className="px-6 py-4 border-b border-white/5 text-center">Playback</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {recordings.map((rec) => (
                <tr key={rec.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 border-b border-white/5 font-mono text-[10px] text-slate-500">{rec.id}</td>
                  <td className="px-6 py-4 border-b border-white/5 text-center font-bold text-white">
                    {baghdadTimeFormatter.format(rec.startTime)}
                  </td>
                  <td className="px-6 py-4 border-b border-white/5 text-center">
                    <span className={`px-2 py-1 rounded-md font-black uppercase text-[9px] ${rec.direction === 'Inbound' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                      {rec.direction}
                    </span>
                  </td>
                  <td className="px-6 py-4 border-b border-white/5 text-center font-medium text-slate-400">
                    {formatDuration(rec.durationMs)}
                  </td>
                  <td className="px-6 py-4 border-b border-white/5 text-center">
                    <button 
                      onClick={handlePlay}
                      className="w-10 h-10 rounded-2xl bg-rose-500 text-white hover:bg-rose-600 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center mx-auto"
                      title="Playback in Genesys"
                    >
                      <i className="fa-solid fa-play text-[10px]"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {recordings.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-10">
                      <i className="fa-solid fa-satellite-dish text-5xl"></i>
                      <p className="text-[11px] font-black uppercase tracking-[0.3em] text-white">
                        No interactions found for this period
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="p-8 bg-black/20 rounded-[2.5rem] border border-white/5 flex items-start gap-4 text-left">
        <i className="fa-solid fa-lock text-rose-500 mt-1"></i>
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase text-rose-500 tracking-widest">Secure Sync Portal</p>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Recording media for <strong>horizonscope-cx2</strong> is protected. Playback requires an active authenticated session in the UAE (mec1) Cloud.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecordingsView;
