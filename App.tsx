import React, { useState } from 'react';
import { searchBusinessOwner } from './services/geminiService';
import { BusinessSearchResult, SearchStatus } from './types';
import SearchResultCard from './components/SearchResultCard';
import { BuildingIcon, SearchIcon } from './components/Icons';

type SearchType = 'name' | 'abn';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('name');
  const [status, setStatus] = useState<SearchStatus>(SearchStatus.IDLE);
  const [result, setResult] = useState<BusinessSearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setStatus(SearchStatus.SEARCHING);
    setResult(null);
    setErrorMsg('');

    try {
      const data = await searchBusinessOwner(query, searchType);
      setResult(data);
      setStatus(SearchStatus.SUCCESS);
    } catch (err) {
      setStatus(SearchStatus.ERROR);
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("An unexpected error occurred.");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* Header / Hero Section */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="bg-blue-600 p-1.5 rounded-lg">
                    <BuildingIcon className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">AusBiz<span className="text-blue-600">Lookup</span></h1>
            </div>
            <div className="text-sm text-slate-500 font-medium hidden sm:block">
                Powered by Gemini & Google Search
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Search Input Area */}
        <div className="max-w-3xl mx-auto mb-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Find Australian business owners & contacts.
            </h2>
            <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
                Search via ABN or Trading Name to uncover decision-makers, legal entities, and contact details for commercial opportunities.
            </p>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                {/* Search Type Toggle */}
                <div className="flex justify-center mb-4">
                    <div className="bg-slate-200 p-1 rounded-lg inline-flex">
                        <button
                            type="button"
                            onClick={() => setSearchType('name')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                searchType === 'name' 
                                ? 'bg-white text-blue-700 shadow-sm' 
                                : 'text-slate-600 hover:text-slate-800'
                            }`}
                        >
                            Trading Name
                        </button>
                        <button
                            type="button"
                            onClick={() => setSearchType('abn')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                searchType === 'abn' 
                                ? 'bg-white text-blue-700 shadow-sm' 
                                : 'text-slate-600 hover:text-slate-800'
                            }`}
                        >
                            ABN Number
                        </button>
                    </div>
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-lg"
                        placeholder={searchType === 'name' ? "Enter business trading name (e.g. 'Woolworths')" : "Enter 11-digit ABN (e.g. '51 824 753 556')"}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={status === SearchStatus.SEARCHING}
                    />
                    <button
                        type="submit"
                        disabled={status === SearchStatus.SEARCHING || !query.trim()}
                        className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl px-6 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                    >
                        {status === SearchStatus.SEARCHING ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>
        </div>

        {/* Loading State */}
        {status === SearchStatus.SEARCHING && (
            <div className="max-w-4xl mx-auto mt-12 text-center">
                <div className="inline-flex flex-col items-center justify-center p-8">
                    <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-600 font-medium animate-pulse">
                        {searchType === 'abn' ? "Querying ABN Registry & finding contacts..." : "Analyzing company website & registers..."}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                        Locating decision makers for commercial outreach.
                    </p>
                </div>
            </div>
        )}

        {/* Error State */}
        {status === SearchStatus.ERROR && (
            <div className="max-w-2xl mx-auto mt-8 p-4 bg-red-50 border border-red-200 rounded-xl text-center">
                <p className="text-red-600 font-medium">{errorMsg}</p>
                <button 
                    onClick={() => setStatus(SearchStatus.IDLE)} 
                    className="mt-2 text-sm text-red-700 underline hover:text-red-800"
                >
                    Try again
                </button>
            </div>
        )}

        {/* Results */}
        {status === SearchStatus.SUCCESS && result && (
            <div className="animate-fade-in-up">
                <SearchResultCard data={result} />
            </div>
        )}
        
        {/* Empty State / Suggestions (Only show when idle) */}
        {status === SearchStatus.IDLE && (
            <div className="max-w-4xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 hover:opacity-100 transition-opacity duration-500">
                {[
                    { title: "Public Companies", desc: "Lookup ASX listed entities and their board members." },
                    { title: "ABN Lookup", desc: "Find the legal entity behind a business number." },
                    { title: "Contact Details", desc: "Identify key personnel for commercial outreach." }
                ].map((item, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 text-center">
                        <h3 className="font-semibold text-slate-800 mb-2">{item.title}</h3>
                        <p className="text-sm text-slate-500">{item.desc}</p>
                    </div>
                ))}
            </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-400 text-sm">
                Information provided is based on public internet search results. Verify with official ASIC documents for legal purposes.
            </p>
        </div>
      </footer>

      <style>{`
        @keyframes fade-in-up {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;