
import React, { useState, useEffect, useRef } from 'react';
import { discoverLeads } from './services/geminiService';
import { DiscoveryResult, ContactCategory } from './types';
import ContactCard from './components/ContactCard';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<ContactCategory | 'All'>('All');
  
  // API Key State
  const [apiKey, setApiKey] = useState(localStorage.getItem('LEAD_SCOUT_KEY') || '');
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  
  const loadingIntervalRef = useRef<any>(null);

  const steps = [
    "Synchronizing Intelligence Matrix...",
    "Querying Multi-Platform Graphs...",
    "Extracting Decision Identity Nodes...",
    "Validating Verification Sources...",
    "Finalizing Strategic Dossier..."
  ];

  useEffect(() => {
    if (isLoading) {
      setLoadingStep(0);
      loadingIntervalRef.current = setInterval(() => {
        setLoadingStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 3500);
    } else {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
    }
    return () => clearInterval(loadingIntervalRef.current);
  }, [isLoading]);

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setApiKey(val);
    localStorage.setItem('LEAD_SCOUT_KEY', val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    if (!apiKey) {
      setError("Critical Error: Gemini API Key required. Enter key in the slot above.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);
    setActiveCategory('All');

    try {
      const data = await discoverLeads(url, apiKey);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'The intelligence scan failed to return results.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredContacts = result?.contacts.filter(c => {
    if (activeCategory === 'All') return true;
    return c.category.toLowerCase().includes(activeCategory.toLowerCase());
  });

  const categories: (ContactCategory | 'All')[] = ['All', 'Leadership', 'HR', 'Marketing', 'Sales', 'Tech', 'Support', 'Design'];

  return (
    <div className="min-h-screen relative bg-[#020202] text-slate-400 selection:bg-indigo-500/50 pb-16 overflow-x-hidden">
      <div className="fixed inset-0 bg-grid opacity-[0.03] pointer-events-none -z-10" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 h-12 flex justify-between items-center">
          <div 
            className="flex items-center space-x-2 cursor-pointer group" 
            onClick={() => window.location.reload()}
          >
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
               <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <span className="text-[11px] font-black tracking-tighter text-white uppercase">LeadScout <span className="text-indigo-500">PRO</span></span>
          </div>

          <div className="flex items-center space-x-4">
            {/* API Slot */}
            <div className="relative flex items-center space-x-2 px-2 py-1 bg-white/5 rounded-lg border border-white/5 group/key">
              <svg className="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
              <input 
                type={isKeyVisible ? "text" : "password"}
                value={apiKey}
                onChange={handleApiKeyChange}
                placeholder="Gemini API Key..."
                className="bg-transparent border-none focus:outline-none text-[8px] font-black uppercase tracking-widest text-indigo-400 w-32 placeholder:text-slate-700"
              />
              <button 
                onClick={() => setIsKeyVisible(!isKeyVisible)}
                className="text-slate-600 hover:text-slate-300 transition-colors"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              </button>
            </div>

            <div className="hidden sm:flex items-center space-x-1.5 px-2 py-0.5 bg-white/5 rounded-full border border-white/5">
              <div className={`w-1 h-1 rounded-full animate-pulse ${apiKey ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">
                {apiKey ? 'Matrix Ready' : 'Awaiting Key'}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-10">
        <div className="text-center mb-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none">
            Corporate <span className="text-indigo-500 italic">Dossier.</span>
          </h1>
          <p className="text-[10px] text-slate-500 max-w-sm mx-auto font-medium">
            Find company owners, founders, and key staff from any URL with real-time verification.
          </p>
        </div>

        {/* Input */}
        <div className="max-w-md mx-auto mb-12">
          <form onSubmit={handleSubmit} className="relative group">
            <div className="relative flex flex-col sm:flex-row p-1 bg-zinc-950 border border-white/10 rounded-xl shadow-2xl focus-within:border-indigo-500/50 transition-colors">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Target URL (e.g., netflix.com)..."
                className="flex-1 px-4 py-2.5 bg-transparent border-none focus:outline-none text-xs text-white placeholder-zinc-800 font-bold"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 bg-indigo-600 text-white font-black rounded-lg hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-50 min-w-[100px]"
              >
                {isLoading ? (
                  <svg className="animate-spin h-3.5 w-3.5 mx-auto" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <span className="uppercase tracking-widest text-[9px]">Run Scan</span>
                )}
              </button>
            </div>
            
            {isLoading && (
              <div className="mt-6 space-y-1.5 max-w-xs mx-auto text-center">
                 <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest animate-pulse">{steps[loadingStep]}</span>
                 <div className="w-full h-0.5 bg-white/5 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-indigo-500 transition-all duration-700 ease-out" 
                     style={{ width: `${((loadingStep + 1) / steps.length) * 100}%` }} 
                   />
                 </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-950/20 border border-red-500/20 rounded-lg flex items-center space-x-2 text-red-400">
                <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                <p className="text-[9px] font-bold">{error}</p>
              </div>
            )}
          </form>
        </div>

        {result && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Dossier Header */}
            <div className="bg-zinc-950/50 border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
                <div className="space-y-3 flex-1">
                  <div className="space-y-0.5">
                    <span className="text-[7px] font-black text-indigo-500 uppercase tracking-widest">Entity Dossier</span>
                    <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter italic leading-none">{result.company.name}</h2>
                    <div className="flex flex-wrap gap-1 pt-1">
                      <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-[7px] font-black text-indigo-400 uppercase tracking-widest">{result.company.industry}</span>
                      {result.company.locations?.map((loc, i) => (
                        <span key={i} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[7px] font-black text-slate-500 uppercase tracking-widest">{loc}</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs md:text-sm text-slate-400 leading-snug font-medium border-l border-indigo-600 pl-3 italic">
                    "{result.company.summary}"
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {result.company.socials?.linkedin && <a href={result.company.socials.linkedin} target="_blank" className="w-6 h-6 rounded bg-white/5 flex items-center justify-center hover:bg-indigo-600 text-slate-400 hover:text-white transition-all"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg></a>}
                    {result.company.socials?.instagram && <a href={result.company.socials.instagram} target="_blank" className="w-6 h-6 rounded bg-white/5 flex items-center justify-center hover:bg-pink-600 text-slate-400 hover:text-white transition-all"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.332 3.608 1.308.975.975 1.245 2.242 1.308 3.607.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.063 1.366-.333 2.633-1.308 3.608-.975.975-2.242 1.245-3.607 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.063-2.633-.333-3.608-1.308-.975-.975-1.245-2.242-1.308-3.607-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.332-2.633 1.308-3.608.975-.975 2.242-1.245 3.607-1.308 1.266-.058-1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-1.604.074-2.7.33-3.66.721-1.025.399-1.894.933-2.756 1.795s-1.396 1.731-1.795 2.756c-.391.96-.647 2.056-.721 3.66-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.074 1.604.33 2.7.721 3.66.399 1.025.933 1.894 1.795 2.756s1.731 1.396 2.756 1.795c.96.391 2.056.647 3.66.721 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c1.604-.074 2.7-.33 3.66-.721 1.025-.399 1.894-.933 2.756-1.795s1.396-1.731 1.795-2.756c.391-.96.647-2.056.721-3.66.058 1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.074-1.604-.33-2.7-.721-3.66-.399-1.025-.933-1.894-1.795-2.756s-1.731-1.396-2.756-1.795c-.96-.391-2.056-.647-3.66-.721-1.28-.058-1.688-.072-4.947-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg></a>}
                  </div>
                </div>
                
                <div className="bg-white/[0.03] border border-white/10 p-4 rounded-xl text-center min-w-[80px] shadow-inner">
                  <span className="text-3xl font-black text-white tabular-nums leading-none tracking-tighter">
                    {result.contacts.length}
                  </span>
                  <p className="text-[7px] font-black text-indigo-500 uppercase tracking-widest mt-1.5">Nodes Found</p>
                </div>
              </div>
            </div>

            {/* Matrix Filter */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div className="space-y-0.5">
                  <h3 className="text-[11px] font-black text-white uppercase tracking-tighter italic">Intelligence Grid</h3>
                  <p className="text-[7px] text-slate-600 font-black uppercase tracking-widest">Select Sector</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-2 py-1 rounded-md text-[7px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-indigo-600 text-white shadow shadow-indigo-600/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredContacts && filteredContacts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredContacts.map((contact, idx) => <ContactCard key={idx} contact={contact} />)}
                </div>
              ) : (
                <div className="py-12 text-center border border-dashed border-white/5 rounded-2xl">
                  <p className="text-slate-700 font-black uppercase tracking-widest text-[7px] italic">No active staff nodes identified in sector.</p>
                </div>
              )}
            </div>

            {/* Verification Sources */}
            <div className="bg-[#050505] rounded-2xl p-6 border border-white/5 shadow-lg">
               <div className="flex items-center space-x-3 mb-6">
                  <h4 className="text-[7px] font-black text-slate-600 uppercase tracking-[0.4em] italic shrink-0">Discovery Sources ({result.sources.length})</h4>
                  <div className="h-px w-full bg-white/5" />
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                 {result.sources.map((s, i) => (
                   <a 
                     key={i} 
                     href={s.uri} 
                     target="_blank" 
                     rel="noreferrer" 
                     className="flex items-center space-x-2 p-1.5 bg-white/[0.02] border border-white/5 rounded hover:bg-indigo-600/5 transition-all group overflow-hidden"
                   >
                     <div className="w-4 h-4 rounded-sm bg-indigo-600/10 flex items-center justify-center text-[6px] font-black text-indigo-500 shrink-0 group-hover:bg-indigo-600 group-hover:text-white">
                       {i + 1}
                     </div>
                     <span className="text-[7px] font-bold text-slate-500 truncate group-hover:text-slate-300">
                       {s.title}
                     </span>
                   </a>
                 ))}
               </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 py-8 border-t border-white/5 text-center">
         <p className="text-[7px] font-black text-slate-800 uppercase tracking-[1em]">LeadScout Core Unit v4.2.0</p>
      </footer>
    </div>
  );
};

export default App;
