
import React, { useMemo } from 'react';
import { CustomerConversation, CustomerSummaryRow } from '../types';

interface AbandonedCustomerRow {
  businessDay: string;
  mobileNumber: string;
  abandonedTime: string;
  rawAbandonedTime: number;
  recovered: 'YES' | 'NO';
  recoveredTime: string;
  abandonedCount: number;
}

interface Props {
  conversations: CustomerConversation[];
}

const CustomersTab: React.FC<Props> = ({ conversations }) => {
  // Baghdad Formatter
  const baghdadTimeFormatter = useMemo(() => new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Baghdad',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }), []);

  // Ensure strict timestamp ordering
  const sortedConvs = useMemo(() => 
    [...conversations].sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
  , [conversations]);

  const analysis = useMemo(() => {
    const dailySummary: Record<string, CustomerSummaryRow> = {};
    const abandonedCustomerDetails: AbandonedCustomerRow[] = [];
    
    // Group by Business Day and then ANI
    const groupedByDayAndCustomer: Record<string, Record<string, CustomerConversation[]>> = {};
    
    sortedConvs.forEach(conv => {
      if (!groupedByDayAndCustomer[conv.businessDay]) groupedByDayAndCustomer[conv.businessDay] = {};
      if (!groupedByDayAndCustomer[conv.businessDay][conv.ani]) groupedByDayAndCustomer[conv.businessDay][conv.ani] = [];
      groupedByDayAndCustomer[conv.businessDay][conv.ani].push(conv);
    });

    const bizDays = Object.keys(groupedByDayAndCustomer).sort();

    bizDays.forEach(day => {
      let offered = 0, answered = 0, abandoned = 0;
      let uniqueTotal = 0, uniqueAnswered = 0, uniqueAbandoned = 0;
      let recoveredCount = 0, lostCount = 0;

      const dayCustomers = groupedByDayAndCustomer[day];
      uniqueTotal = Object.keys(dayCustomers).length;

      Object.entries(dayCustomers).forEach(([ani, convs]) => {
        offered += convs.length;
        const ansConvs = convs.filter(c => !c.abandoned);
        answered += ansConvs.length;
        const abndConvs = convs.filter(c => c.abandoned);
        abandoned += abndConvs.length;

        const firstAbandonedConv = abndConvs[0];
        
        if (firstAbandonedConv) {
          uniqueAbandoned++;
          
          let isRecovered = false;
          let recoveryTimestamp = '';

          // Look for an answered call AFTER the first abandonment in this business day
          const recoveryCall = convs.find(c => !c.abandoned && c.startTime > firstAbandonedConv.startTime);
          
          if (recoveryCall) {
            isRecovered = true;
            recoveryTimestamp = baghdadTimeFormatter.format(recoveryCall.startTime);
          }

          if (isRecovered) recoveredCount++;
          else lostCount++;

          abandonedCustomerDetails.push({
            businessDay: day,
            mobileNumber: ani,
            abandonedTime: baghdadTimeFormatter.format(firstAbandonedConv.startTime),
            rawAbandonedTime: firstAbandonedConv.startTime.getTime(),
            recovered: isRecovered ? 'YES' : 'NO',
            recoveredTime: recoveryTimestamp,
            abandonedCount: abndConvs.length
          });
        }
      });

      uniqueAnswered = uniqueTotal - uniqueAbandoned;

      dailySummary[day] = {
        businessDay: day,
        offered, answered, abandoned,
        uniqueTotal, uniqueAnswered, uniqueAbandoned,
        recovered: recoveredCount,
        lost: lostCount
      };
    });

    return { 
      summary: Object.values(dailySummary).sort((a, b) => b.businessDay.localeCompare(a.businessDay)), 
      details: abandonedCustomerDetails.sort((a, b) => b.rawAbandonedTime - a.rawAbandonedTime) 
    };
  }, [sortedConvs, baghdadTimeFormatter]);

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-10">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
            <i className="fa-solid fa-users text-rose-500"></i> Daily Customer Summary
          </h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full border border-white/5">
            Shift: 09:00 - 03:00 Baghdad Time
          </span>
        </div>

        <div className="bg-[#1e1f24] rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="bg-black/40 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 border-b border-white/5">Business Day</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Offered</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Answered</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Abandoned</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Unique Total</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Unique Answered</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Unique Abandoned</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Recovered</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Lost</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {analysis.summary.map((row) => (
                  <tr key={row.businessDay} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 border-b border-white/5 font-bold text-white">{row.businessDay}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center text-slate-400 font-medium">{row.offered}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-black text-emerald-500">{row.answered}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-black text-rose-500">{row.abandoned}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center text-slate-400 font-medium">{row.uniqueTotal}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-bold text-emerald-500">{row.uniqueAnswered}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-bold text-rose-500">{row.uniqueAbandoned}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center">
                      <span className="bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-md font-black">{row.recovered}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-white/5 text-center">
                      <span className="bg-rose-500/10 text-rose-500 px-2 py-1 rounded-md font-black">{row.lost}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
          <i className="fa-solid fa-phone-slash text-rose-500"></i> Unique Abandoned Customers List
        </h3>
        
        <div className="bg-[#1e1f24] rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="bg-black/40 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 border-b border-white/5">Business Day</th>
                  <th className="px-6 py-4 border-b border-white/5">Mobile Number</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Abandoned Count</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">First Abandoned</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Recovered</th>
                  <th className="px-6 py-4 border-b border-white/5 text-center">Recovery Time</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {analysis.details.map((row, idx) => (
                  <tr key={`${row.businessDay}-${row.mobileNumber}-${idx}`} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 border-b border-white/5 text-slate-500 font-medium">{row.businessDay}</td>
                    <td className="px-6 py-4 border-b border-white/5 font-black text-white">{row.mobileNumber}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center">
                      <span className="px-2 py-1 rounded-md bg-black/40 text-slate-300 font-black text-[10px] border border-white/5">
                        {row.abandonedCount} calls
                      </span>
                    </td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-bold text-rose-500">{row.abandonedTime}</td>
                    <td className="px-6 py-4 border-b border-white/5 text-center">
                      <span className={`px-2 py-1 rounded-md font-black ${row.recovered === 'YES' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                        {row.recovered}
                      </span>
                    </td>
                    <td className="px-6 py-4 border-b border-white/5 text-center font-bold text-emerald-500">{row.recoveredTime || '—'}</td>
                  </tr>
                ))}
                {analysis.details.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-20 text-center text-slate-600 font-bold uppercase tracking-widest opacity-40">
                      No abandoned customers to display
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomersTab;
