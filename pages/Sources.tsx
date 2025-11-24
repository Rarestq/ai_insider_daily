import React, { useState, useEffect } from 'react';
import { getSources, saveSources } from '../services/storageService';
import { Source, SourceType } from '../types';
import { Plus, Trash2, Rss, Youtube, CheckCircle, XCircle, Upload, ChevronDown, ChevronUp } from 'lucide-react';

export default function Sources() {
  const [sources, setSources] = useState<Source[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<SourceType>(SourceType.RSS);
  const [showBatch, setShowBatch] = useState(false);
  const [batchText, setBatchText] = useState('');

  useEffect(() => {
    setSources(getSources());
  }, []);

  const handleAdd = () => {
    if (!newUrl || !newName) return;
    const newSource: Source = {
      id: Date.now().toString(),
      name: newName,
      url: newUrl,
      type: newType,
      enabled: true
    };
    const updated = [...sources, newSource];
    setSources(updated);
    saveSources(updated);
    setNewUrl('');
    setNewName('');
  };

  const handleBatchImport = () => {
    if (!batchText) return;
    
    const lines = batchText.split('\n');
    const newSources: Source[] = [];
    
    lines.forEach((line, idx) => {
        // Simple format: Name, URL
        const parts = line.split(',');
        if (parts.length >= 2) {
            const name = parts[0].trim();
            const url = parts.slice(1).join(',').trim(); // Join back in case URL has commas (rare but possible)
            
            if (name && url) {
                newSources.push({
                    id: `${Date.now()}-${idx}`,
                    name,
                    url,
                    type: url.includes('youtube.com') || url.includes('youtu.be') ? SourceType.YOUTUBE : SourceType.RSS,
                    enabled: true
                });
            }
        }
    });

    if (newSources.length > 0) {
        const updated = [...sources, ...newSources];
        setSources(updated);
        saveSources(updated);
        setBatchText('');
        setShowBatch(false);
        alert(`Imported ${newSources.length} sources successfully.`);
    } else {
        alert("No valid sources found. Use format: 'Name, URL' per line.");
    }
  };

  const handleToggle = (id: string) => {
    const updated = sources.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s);
    setSources(updated);
    saveSources(updated);
  };

  const handleDelete = (id: string) => {
    const updated = sources.filter(s => s.id !== id);
    setSources(updated);
    saveSources(updated);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Sources</h2>
        <p className="text-slate-400 mt-2">Configure RSS feeds and YouTube channels for ingestion.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">Add New Source</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="col-span-1">
            <label className="block text-xs text-slate-500 mb-1">Source Name</label>
            <input 
              type="text" 
              value={newName} 
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. OpenAI Blog"
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-slate-500 mb-1">URL (RSS Feed or Channel ID)</label>
            <input 
              type="text" 
              value={newUrl} 
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex gap-2">
             <select 
               value={newType}
               onChange={(e) => setNewType(e.target.value as SourceType)}
               className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
             >
               <option value={SourceType.RSS}>RSS</option>
               <option value={SourceType.YOUTUBE}>YouTube</option>
             </select>
             <button 
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded flex items-center gap-2 transition-colors"
             >
               <Plus size={18} /> Add
             </button>
          </div>
        </div>

        {/* Batch Import Section */}
        <div className="mt-6 border-t border-slate-800 pt-4">
            <button 
                onClick={() => setShowBatch(!showBatch)}
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
            >
                {showBatch ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                Batch Import Sources
            </button>
            
            {showBatch && (
                <div className="mt-4 p-4 bg-slate-950 rounded-lg border border-slate-800">
                    <p className="text-xs text-slate-500 mb-2">Enter sources (one per line): <code className="text-slate-400">Source Name, https://url.com/feed</code></p>
                    <textarea 
                        value={batchText}
                        onChange={(e) => setBatchText(e.target.value)}
                        placeholder="TechCrunch AI, https://techcrunch.com/category/artificial-intelligence/feed/&#10;YCombinator, https://www.youtube.com/channel/UCyLNY..."
                        className="w-full h-32 bg-slate-900 border border-slate-700 rounded p-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500 font-mono"
                    />
                    <div className="flex justify-end mt-2">
                        <button 
                            onClick={handleBatchImport}
                            className="bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded flex items-center gap-2 transition-colors"
                        >
                            <Upload size={16} /> Import
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      <div className="space-y-4">
        {sources.length === 0 && (
            <div className="text-center py-12 text-slate-500">No sources configured. Add one above.</div>
        )}
        {sources.map(source => (
          <div key={source.id} className={`flex items-center justify-between p-4 rounded-lg border ${source.enabled ? 'bg-slate-900 border-slate-800' : 'bg-slate-900/50 border-slate-800 opacity-60'}`}>
            <div className="flex items-center gap-4 overflow-hidden">
              <div className={`p-2 rounded-full flex-shrink-0 ${source.type === SourceType.RSS ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}`}>
                {source.type === SourceType.RSS ? <Rss size={20} /> : <Youtube size={20} />}
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-200 truncate">{source.name}</h4>
                <p className="text-xs text-slate-500 font-mono truncate max-w-md">{source.url}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => handleToggle(source.id)} className="p-2 text-slate-400 hover:text-white transition-colors" title={source.enabled ? "Disable" : "Enable"}>
                {source.enabled ? <CheckCircle size={20} className="text-emerald-500" /> : <XCircle size={20} />}
              </button>
              <button onClick={() => handleDelete(source.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Delete">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}