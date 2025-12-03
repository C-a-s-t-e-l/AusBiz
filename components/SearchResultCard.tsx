import React, { useState, useEffect } from 'react';
import { BusinessSearchResult, WebSource } from '../types';
import { LinkIcon, CheckBadgeIcon, ClipboardIcon } from './Icons';

interface SearchResultCardProps {
  data: BusinessSearchResult;
}

const SearchResultCard: React.FC<SearchResultCardProps> = ({ data }) => {
  const [contactInfo, setContactInfo] = useState<string | null>(null);
  const [contactType, setContactType] = useState<'Email' | 'Phone'>('Email');
  const [copied, setCopied] = useState(false);

  // Extract contact info when data changes
  useEffect(() => {
    // Basic regex for email
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    // Basic regex for Australian phone (mobile/landline) formats like 04xx, (02), +61
    const phoneRegex = /(?:\+?61|0)[2-478](?:[ -]?[0-9]){8}|\(0[2-478]\)\s?[0-9]{4}\s?[0-9]{4}/;

    const emailMatch = data.rawText.match(emailRegex);
    if (emailMatch) {
      setContactInfo(emailMatch[0]);
      setContactType('Email');
      return;
    }

    const phoneMatch = data.rawText.match(phoneRegex);
    if (phoneMatch) {
      setContactInfo(phoneMatch[0]);
      setContactType('Phone');
      return;
    }

    setContactInfo(null);
  }, [data.rawText]);

  const handleCopy = () => {
    if (contactInfo) {
      navigator.clipboard.writeText(contactInfo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Simple function to process markdown-like bold syntax for display
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, index) => {
      // Check if it's a header (starts with #)
      if (line.startsWith('## ')) {
        return <h3 key={index} className="text-xl font-semibold text-slate-800 mt-6 mb-3">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('### ')) {
        return <h4 key={index} className="text-lg font-medium text-slate-800 mt-4 mb-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('* ') || line.startsWith('- ')) {
        const content = line.substring(2);
        const parts = content.split(/(\*\*.*?\*\*)/g);
        return (
          <li key={index} className="ml-4 list-disc text-slate-700 mb-1 pl-1">
             {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
                }
                return <span key={i}>{part}</span>;
             })}
          </li>
        );
      }
      
      // Paragraph text
      if (line.trim() === '') return <div key={index} className="h-2" />;
      
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={index} className="text-slate-700 leading-relaxed mb-2">
           {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
                }
                return <span key={i}>{part}</span>;
             })}
        </p>
      );
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Main Content Card */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center gap-2">
          <CheckBadgeIcon className="w-5 h-5 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Analysis Result</h2>
        </div>
        <div className="p-6 md:p-8">
          <div className="prose prose-slate max-w-none">
            {renderFormattedText(data.rawText)}
          </div>
        </div>
      </div>

      {/* Sources Card */}
      {data.sources.length > 0 && (
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Verified Sources
            </h3>
            {contactInfo && (
              <button 
                onClick={handleCopy} 
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 border ${
                  copied 
                    ? 'bg-green-50 border-green-200 text-green-700' 
                    : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300'
                }`}
              >
                {copied ? (
                    <>
                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                        Copied!
                    </>
                ) : (
                    <>
                        <ClipboardIcon className="w-3.5 h-3.5" />
                        Copy {contactType}
                    </>
                )}
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.sources.map((source: WebSource, idx: number) => (
              <a
                key={idx}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col p-3 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all duration-200 group"
              >
                <span className="text-sm font-medium text-blue-700 group-hover:underline truncate w-full block">
                  {source.title}
                </span>
                <span className="text-xs text-slate-500 truncate w-full block mt-1">
                  {source.uri}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResultCard;