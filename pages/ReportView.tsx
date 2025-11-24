import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReportById } from '../services/storageService';
import { DailyReport, ProcessedArticle } from '../types';
import { ArrowLeft, ExternalLink, Quote, Lightbulb, Download } from 'lucide-react';

// Explicit type declaration for html2pdf to avoid TS errors without types
declare var html2pdf: any;

const InsightCard: React.FC<{ article: ProcessedArticle }> = ({ article }) => {
  const analysis = article.analysis!;
  
  return (
    <article className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mb-8 shadow-sm hover:shadow-md transition-shadow break-inside-avoid">
      <div className="border-b border-slate-800 p-6 bg-slate-900">
        <div className="flex justify-between items-start gap-4">
           <div>
              <div className="flex gap-2 items-center mb-3">
                 <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider
                    ${analysis.category === 'Deep Dive' ? 'bg-purple-500/20 text-purple-400' : 
                      analysis.category === 'Business' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-emerald-500/20 text-emerald-400'}`}>
                    {analysis.category}
                 </span>
                 <span className="text-slate-500 text-xs">{article.sourceName}</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-100 leading-tight">
                <a href={article.link} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">
                    {article.title}
                </a>
              </h3>
           </div>
           <div className="flex flex-col items-center justify-center bg-slate-800 rounded-lg p-3 min-w-[60px]">
              <span className="text-2xl font-bold text-white">{analysis.score}</span>
              <span className="text-slate-500 text-[10px] uppercase">Score</span>
           </div>
        </div>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Generated Illustration */}
        {article.imageUrl && (
            <div className="w-full h-48 sm:h-64 rounded-lg overflow-hidden bg-slate-950 border border-slate-800">
                <img src={article.imageUrl} alt="AI Illustration" className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity" />
            </div>
        )}

        {/* One Sentence Summary */}
        <div className="text-lg text-slate-300 italic font-medium border-l-4 border-blue-500 pl-4">
            "{analysis.oneSentenceSummary}"
        </div>

        {/* Full Summary */}
        <div>
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Summary</h4>
            <p className="text-slate-300 leading-relaxed text-base">
                {analysis.chineseSummary}
            </p>
        </div>

        {/* Key Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analysis.keyInsights.map((insight, idx) => (
                <div key={idx} className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                    <div className="flex gap-2 items-start mb-2">
                        <Lightbulb size={16} className="text-amber-400 mt-0.5" />
                        <h5 className="text-xs font-bold text-slate-500 uppercase">Insight {idx + 1}</h5>
                    </div>
                    <p className="text-sm text-slate-300">{insight}</p>
                </div>
            ))}
        </div>

        {/* Golden Quote */}
        {analysis.goldenQuote && (
            <div className="bg-slate-800/30 rounded-lg p-4 flex gap-4 items-start">
                <Quote size={24} className="text-slate-600 flex-shrink-0" />
                <p className="text-sm text-slate-400 font-mono">
                    {analysis.goldenQuote}
                </p>
            </div>
        )}
      </div>

      <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 flex justify-end">
          <a href={article.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400">
              Read Original <ExternalLink size={14} />
          </a>
      </div>
    </article>
  );
};

export default function ReportView() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<DailyReport | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    if (id) {
      const found = getReportById(id);
      if (found) setReport(found);
    }
  }, [id]);

  const handleDownloadPdf = () => {
    if (!report) return;
    setIsGeneratingPdf(true);

    const printContainer = document.createElement('div');
    // Minimalist Apple-style print layout: White bg, black text, clean San Francisco font
    printContainer.className = 'fixed top-0 left-0 w-[800px] z-[-1] bg-white p-16 font-sans text-gray-900';
    printContainer.style.visibility = 'hidden'; 
    
    // Header
    const dateStr = new Date(report.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    let htmlContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111;">
            <div style="border-bottom: 1px solid #e5e7eb; padding-bottom: 30px; margin-bottom: 50px;">
                <h1 style="font-size: 36px; font-weight: 700; margin: 0; letter-spacing: -0.03em; line-height: 1.1;">AI Insider Daily</h1>
                <p style="font-size: 16px; color: #6b7280; margin-top: 8px; font-weight: 400;">${dateStr}</p>
                <div style="display: flex; gap: 12px; margin-top: 24px;">
                    <span style="background: #f3f4f6; padding: 4px 12px; border-radius: 6px; font-weight: 600; font-size: 13px; color: #374151;">${report.totalKept} Key Insights</span>
                    <span style="padding: 4px 12px; font-weight: 500; font-size: 13px; color: #9ca3af;">${report.totalScanned} Articles Scanned</span>
                </div>
            </div>
    `;

    // Articles
    report.articles.forEach(article => {
        const analysis = article.analysis!;
        htmlContent += `
            <div style="margin-bottom: 60px; page-break-inside: avoid;">
                <div style="margin-bottom: 16px;">
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">
                        ${analysis.category} · ${article.sourceName}
                    </span>
                    <h2 style="font-size: 24px; font-weight: 600; margin: 8px 0 0 0; line-height: 1.3; letter-spacing: -0.01em;">${article.title}</h2>
                </div>

                ${article.imageUrl ? `
                <div style="margin-bottom: 24px; border-radius: 8px; overflow: hidden; height: 300px; background-color: #f3f4f6;">
                    <img src="${article.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" />
                </div>
                ` : ''}

                <div style="font-size: 17px; font-weight: 500; color: #1f2937; margin-bottom: 24px; line-height: 1.5;">
                    ${analysis.oneSentenceSummary}
                </div>

                <div style="margin-bottom: 24px;">
                    <p style="font-size: 15px; line-height: 1.7; color: #4b5563; margin: 0;">${analysis.chineseSummary}</p>
                </div>
                
                <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <ul style="list-style: none; padding: 0; margin: 0;">
                       ${analysis.keyInsights.map(k => `
                           <li style="margin-bottom: 12px; padding-left: 18px; position: relative; font-size: 14px; line-height: 1.5; color: #4b5563;">
                                <span style="position: absolute; left: 0; top: 6px; width: 6px; height: 6px; background: #3b82f6; border-radius: 50%;"></span>
                                ${k}
                           </li>
                       `).join('')}
                    </ul>
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f3f4f6; padding-top: 12px;">
                    <div style="font-size: 12px; color: #9ca3af;">
                        <a href="${article.link}" style="color: #9ca3af; text-decoration: none;">Original Source Link</a>
                    </div>
                    <div style="font-weight: 700; font-size: 14px; color: #111;">
                        Score: ${analysis.score}/10
                    </div>
                </div>
            </div>
        `;
    });

    htmlContent += `</div>`;
    printContainer.innerHTML = htmlContent;
    document.body.appendChild(printContainer);

    const opt = {
      margin: [15, 15, 15, 15],
      filename: `AI-Insider-${report.date.split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    printContainer.style.visibility = 'visible'; 
    
    html2pdf().from(printContainer).set(opt).save().then(() => {
        document.body.removeChild(printContainer);
        setIsGeneratingPdf(false);
    });
  };

  if (!report) return <div className="p-10 text-white">Loading or not found...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
          <Link to="/reports" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors">
            <ArrowLeft size={16} /> Back to Archives
          </Link>
          
          <button 
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors border border-slate-700 disabled:opacity-50 font-medium"
          >
            {isGeneratingPdf ? (
                <>Generating PDF...</>
            ) : (
                <>
                    <Download size={18} /> Download PDF
                </>
            )}
          </button>
      </div>

      <header className="mb-12 border-b border-slate-800 pb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Daily Intelligence Briefing</h1>
        <p className="text-xl text-slate-400">
            {new Date(report.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <div className="flex gap-6 mt-6">
            <div className="flex flex-col">
                <span className="text-3xl font-bold text-white">{report.totalKept}</span>
                <span className="text-xs text-slate-500 uppercase">Key Insights</span>
            </div>
            <div className="flex flex-col">
                <span className="text-3xl font-bold text-slate-600">{report.totalScanned}</span>
                <span className="text-xs text-slate-500 uppercase">Sources Scanned</span>
            </div>
        </div>
      </header>

      <div className="space-y-4" id="report-content">
        {report.articles.map((article, idx) => (
            <InsightCard key={idx} article={article} />
        ))}
      </div>
    </div>
  );
}