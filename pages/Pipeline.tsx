import React, { useState, useRef, useEffect } from 'react';
import { Play, Loader, AlertTriangle, FileCheck, Terminal } from 'lucide-react';
import { getSources, saveReport } from '../services/storageService';
import { fetchFeed } from '../services/ingestionService';
import { analyzeContent, generateArticleIllustration } from '../services/geminiService';
import { LogEntry, ProcessedArticle, DailyReport } from '../types';
import { useNavigate } from 'react-router-dom';

export default function Pipeline() {
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const addLog = (message: string, level: LogEntry['level'] = 'info') => {
    setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level, message }]);
  };

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const runPipeline = async () => {
    setIsRunning(true);
    setLogs([]);
    setProgress(0);
    
    addLog("Starting AI Insider Daily Pipeline...", 'info');
    
    const sources = getSources();
    const enabledSources = sources.filter(s => s.enabled);
    
    addLog(`Loaded ${enabledSources.length} active sources.`, 'info');

    let allArticles: any[] = [];
    
    // 1. Ingestion Phase
    addLog("PHASE 1: INGESTION", 'info');
    for (const source of enabledSources) {
      addLog(`Fetching from ${source.name}...`, 'info');
      const articles = await fetchFeed(source);
      
      if (articles.length > 0) {
        addLog(`Found ${articles.length} recent items in ${source.name}.`, 'success');
        allArticles = [...allArticles, ...articles];
      } else {
        addLog(`No recent items found in ${source.name} (or fetch failed).`, 'warning');
      }
    }

    addLog(`Total raw items collected: ${allArticles.length}`, 'info');

    if (allArticles.length === 0) {
        addLog("No articles to analyze. Pipeline stopping.", 'warning');
        setIsRunning(false);
        return;
    }

    // 2. Analysis Phase
    addLog("PHASE 2: INTELLIGENCE ANALYSIS (GEMINI 2.5)", 'info');
    const processedArticles: ProcessedArticle[] = [];
    
    const total = allArticles.length;
    let processed = 0;

    // Use a concurrency limit in a real app, serial here for simplicity/rate-limits
    for (const article of allArticles) {
      addLog(`Analyzing: ${article.title.substring(0, 50)}...`, 'info');
      
      const analysis = await analyzeContent(article.title, article.content);
      
      if (analysis.isAiBusiness && analysis.score > 7) {
        addLog(`[KEEP] Score: ${analysis.score} | ${analysis.category} | ${article.title}`, 'success');
        
        // Image Generation for high value content
        addLog(`Generating illustration...`, 'info');
        const imageUrl = await generateArticleIllustration(analysis.oneSentenceSummary);

        processedArticles.push({
          ...article,
          analysis,
          processedAt: new Date().toISOString(),
          imageUrl
        });
      } else {
        addLog(`[DROP] Score: ${analysis.score} | ${article.title.substring(0, 40)}...`, 'warning');
      }

      processed++;
      setProgress(Math.round((processed / total) * 100));
    }

    // 3. Reporting Phase
    addLog("PHASE 3: REPORT GENERATION", 'info');
    
    // Sort by score
    processedArticles.sort((a, b) => (b.analysis?.score || 0) - (a.analysis?.score || 0));

    const report: DailyReport = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      articles: processedArticles,
      totalScanned: allArticles.length,
      totalKept: processedArticles.length
    };

    saveReport(report);
    addLog(`Report generated successfully with ${processedArticles.length} insights.`, 'success');
    addLog("Pipeline complete.", 'success');
    
    setIsRunning(false);
    
    // Redirect after brief delay
    setTimeout(() => {
        navigate(`/reports/${report.id}`);
    }, 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Pipeline Execution</h2>
          <p className="text-slate-400 mt-2">Manual trigger for data ingestion and LLM analysis.</p>
        </div>
        {!isRunning && (
            <button 
                onClick={runPipeline}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
            >
                <Play size={20} /> Run Pipeline Now
            </button>
        )}
      </div>

      <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col font-mono text-sm shadow-2xl">
        <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center gap-2">
            <Terminal size={16} className="text-slate-400"/>
            <span className="text-slate-400">system_log.txt</span>
        </div>
        
        <div className="flex-1 p-6 overflow-auto space-y-2 scrollbar-hide">
            {logs.length === 0 && !isRunning && (
                <div className="text-slate-600 italic text-center mt-20">Waiting for command...</div>
            )}
            {logs.map((log, i) => (
                <div key={i} className="flex gap-3">
                    <span className="text-slate-600 flex-shrink-0">[{log.timestamp}]</span>
                    <span className={`${
                        log.level === 'error' ? 'text-red-400' :
                        log.level === 'success' ? 'text-emerald-400' :
                        log.level === 'warning' ? 'text-amber-400' :
                        'text-slate-300'
                    }`}>
                        {log.level === 'success' && '✓ '}
                        {log.level === 'error' && '✗ '}
                        {log.level === 'warning' && '⚠ '}
                        {log.message}
                    </span>
                </div>
            ))}
            <div ref={logsEndRef} />
        </div>

        {isRunning && (
            <div className="p-4 bg-slate-900 border-t border-slate-800">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Processing...</span>
                    <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                    <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        )}
      </div>
    </div>
  );
}