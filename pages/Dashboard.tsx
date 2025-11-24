import React, { useEffect, useState } from 'react';
import { getReports, getSources } from '../services/storageService';
import { DailyReport } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FileText, TrendingUp, Filter, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | number, color: string }) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-lg bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <span className="text-slate-500 text-xs uppercase font-semibold tracking-wider">Last 30 Days</span>
    </div>
    <div className="text-3xl font-bold text-white mb-1">{value}</div>
    <div className="text-slate-400 text-sm">{label}</div>
  </div>
);

export default function Dashboard() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [sourceCount, setSourceCount] = useState(0);

  useEffect(() => {
    setReports(getReports());
    setSourceCount(getSources().length);
  }, []);

  const totalScanned = reports.reduce((acc, r) => acc + r.totalScanned, 0);
  const totalInsights = reports.reduce((acc, r) => acc + r.totalKept, 0);
  const efficiency = totalScanned > 0 ? ((totalInsights / totalScanned) * 100).toFixed(1) : '0.0';

  const chartData = reports.slice(0, 7).reverse().map(r => ({
    date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    scanned: r.totalScanned,
    kept: r.totalKept
  }));

  const latestReport = reports[0];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Dashboard</h2>
        <p className="text-slate-400 mt-2">Overview of content ingestion and AI analysis performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Database} label="Articles Scanned" value={totalScanned} color="text-blue-500" />
        <StatCard icon={TrendingUp} label="High-Value Insights" value={totalInsights} color="text-emerald-500" />
        <StatCard icon={Filter} label="Noise Filtration Rate" value={`${100 - Number(efficiency)}%`} color="text-purple-500" />
        <StatCard icon={FileText} label="Active Sources" value={sourceCount} color="text-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Ingestion History</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="scanned" name="Scanned" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="kept" name="Insights" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4">Latest Report</h3>
          {latestReport ? (
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-4">
                  Generated on {new Date(latestReport.date).toLocaleDateString()}
                </p>
                <div className="space-y-3">
                  {latestReport.articles.slice(0, 3).map((article, idx) => (
                    <div key={idx} className="bg-slate-800/50 p-3 rounded border border-slate-700/50">
                      <p className="text-sm font-medium text-slate-200 line-clamp-2">{article.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded">
                          {article.analysis?.score.toFixed(1)}/10
                        </span>
                        <span className="text-xs text-slate-500">{article.sourceName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Link 
                to={`/reports/${latestReport.id}`}
                className="mt-6 w-full text-center bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-medium transition-colors"
              >
                View Full Report
              </Link>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <p>No reports generated yet.</p>
              <Link to="/run" className="text-blue-500 hover:underline mt-2">Run pipeline now</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}