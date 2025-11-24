import React, { useState, useEffect } from 'react';
import { getReports, deleteReport } from '../services/storageService';
import { DailyReport } from '../types';
import { Link } from 'react-router-dom';
import { FileText, ChevronRight, Calendar, Trash2 } from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState<DailyReport[]>([]);

  const loadReports = () => {
    const data = getReports();
    // Sort by date descending
    data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setReports(data);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault(); // Prevent navigation
    if (window.confirm("Are you sure you want to delete this report? This action cannot be undone.")) {
      deleteReport(id);
      loadReports();
    }
  };

  // Group reports by date string (YYYY-MM-DD)
  const groupedReports: { [key: string]: DailyReport[] } = {};
  reports.forEach(report => {
    const dateKey = new Date(report.date).toLocaleDateString(undefined, {
       year: 'numeric', month: 'long', day: 'numeric'
    });
    if (!groupedReports[dateKey]) {
        groupedReports[dateKey] = [];
    }
    groupedReports[dateKey].push(report);
  });

  const dates = Object.keys(groupedReports);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-white">Archive</h2>
        <p className="text-slate-400 mt-2">Chronological timeline of intelligence briefings.</p>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 text-slate-500 bg-slate-900/50 rounded-xl border border-dashed border-slate-800">
            <FileText size={48} className="mx-auto mb-4 opacity-50" />
            <p>No reports found.</p>
        </div>
      ) : (
        <div className="relative pl-8 space-y-12 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-800">
            {dates.map((date, dateIdx) => (
                <div key={date} className="relative">
                    {/* Date Header */}
                    <div className="absolute -left-[42px] top-0 flex items-center">
                         <div className={`w-4 h-4 rounded-full border-2 z-10 bg-slate-900 
                            ${dateIdx === 0 ? 'border-blue-500 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'border-slate-600'}`} 
                         />
                         <span className="ml-6 text-sm font-bold text-slate-500 uppercase tracking-wider bg-slate-950 px-2 py-1">
                             {date}
                         </span>
                    </div>
                    
                    <div className="mt-8 space-y-6">
                        {groupedReports[date].map((report) => (
                            <div key={report.id} className="relative group">
                                <Link 
                                    to={`/reports/${report.id}`}
                                    className="block bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500/50 hover:bg-slate-800 transition-all relative overflow-hidden ml-4"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                        <button 
                                            onClick={(e) => handleDelete(e, report.id)}
                                            className="p-2 bg-slate-950 rounded-full text-slate-400 hover:text-red-500 hover:bg-slate-900 border border-slate-800 shadow-lg transition-colors"
                                            title="Delete Report"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="p-4 rounded-lg bg-slate-800 text-blue-400 group-hover:bg-blue-500/10 group-hover:text-blue-500 transition-colors">
                                                <Calendar size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-200 group-hover:text-white transition-colors">
                                                    Daily Briefing
                                                </h3>
                                                <div className="flex gap-4 mt-2 text-sm text-slate-500 group-hover:text-slate-400">
                                                    <span className="flex items-center gap-1">
                                                        Time: {new Date(report.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <span className="font-semibold text-emerald-400">{report.totalKept}</span> Insights
                                                    </span>
                                                    <span>•</span>
                                                    <span>{report.totalScanned} Scanned</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="pr-12">
                                            <ChevronRight className="text-slate-600 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
}