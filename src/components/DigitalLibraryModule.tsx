import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Download, 
  Eye, 
  Filter, 
  Sparkles, 
  FileText, 
  Bookmark, 
  CheckCircle2,
  X,
  Printer,
  Globe,
  ExternalLink,
  Loader2,
  BookMarked,
  Library,
  Compass,
  GraduationCap,
  Share2
} from 'lucide-react';

interface BookItem {
  id: string;
  title: string;
  author: string;
  category: 'COMPUTER_SCIENCE' | 'BUSINESS' | 'HEALTH_SCIENCE' | 'TVET' | 'LAW';
  edition: string;
  pages: number;
  format: 'PDF' | 'EPUB';
  coverUrl: string;
  pdfUrl: string;
  downloadsCount: number;
  description: string;
}

interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  isbn?: string[];
  edition_count?: number;
  subject?: string[];
  has_fulltext?: boolean;
}

const mockLibraryCatalog: BookItem[] = [
  {
    id: 'b1',
    title: 'Database System Concepts & SQL Architecture (7th Edition)',
    author: 'Silberschatz, Korth & Sudarshan',
    category: 'COMPUTER_SCIENCE',
    edition: '2024 Global Edition',
    pages: 1376,
    format: 'PDF',
    coverUrl: '/logo.png',
    pdfUrl: '#',
    downloadsCount: 1420,
    description: 'Comprehensive academic textbook covering relational algebra, B+ Trees, query optimization, NoSQL, and transactions.'
  },
  {
    id: 'b2',
    title: 'Modern Software Engineering Principles & Practice',
    author: 'Dr. Martin Fowler & Ian Sommerville',
    category: 'COMPUTER_SCIENCE',
    edition: '10th Edition',
    pages: 812,
    format: 'PDF',
    coverUrl: '/logo.png',
    pdfUrl: '#',
    downloadsCount: 980,
    description: 'Agile methodologies, microservices, CI/CD pipelines, and software design patterns.'
  },
  {
    id: 'b3',
    title: 'Financial Accounting & Reporting Standards for Ethiopian Colleges',
    author: 'Ato Solomon Tadesse & ACCA Global',
    category: 'BUSINESS',
    edition: '2025 Revised Edition',
    pages: 640,
    format: 'PDF',
    coverUrl: '/logo.png',
    pdfUrl: '#',
    downloadsCount: 2150,
    description: 'Comprehensive financial reporting guidelines, inventory valuation, and Ethiopia tax compliance.'
  },
  {
    id: 'b4',
    title: 'TVET Level IV Electrical Installation & Automation Handbook',
    author: 'Ministry of Innovation & Technology (MInT)',
    category: 'TVET',
    edition: 'Official National Module',
    pages: 450,
    format: 'PDF',
    coverUrl: '/logo.png',
    pdfUrl: '#',
    downloadsCount: 1840,
    description: 'Practical guide for industrial wiring, PLC automation, and safety protocols.'
  },
  {
    id: 'b5',
    title: 'Principles of Ethiopian Commercial Code & Business Law',
    author: 'Prof. Tadesse Kebede',
    category: 'LAW',
    edition: '2023 Edition',
    pages: 520,
    format: 'PDF',
    coverUrl: '/logo.png',
    pdfUrl: '#',
    downloadsCount: 1120,
    description: 'In-depth analysis of Ethiopian commercial law, contract formation, and dispute resolution.'
  }
];

const worldClassPortals = [
  {
    name: 'Open Library & Internet Archive',
    url: 'https://openlibrary.org',
    badge: '20 Million+ Books',
    logo: '🌐',
    color: 'from-blue-900/60 to-slate-900',
    description: 'World largest open digital catalog with borrowing, full text search, and digital PDF downloads.'
  },
  {
    name: 'Directory of Open Access Books (DOAB)',
    url: 'https://www.doabooks.org',
    badge: '80,000+ Academic Books',
    logo: '🎓',
    color: 'from-emerald-900/60 to-slate-900',
    description: 'Peer-reviewed academic open access books from university presses worldwide.'
  },
  {
    name: 'Project Gutenberg',
    url: 'https://www.gutenberg.org',
    badge: '70,000+ Classic eBooks',
    logo: '📖',
    color: 'from-amber-900/60 to-slate-900',
    description: 'Free public domain e-books in EPUB and Kindle formats with zero registration.'
  },
  {
    name: 'arXiv Open Research Repository (Cornell Univ)',
    url: 'https://arxiv.org',
    badge: '2.4 Million+ Papers',
    logo: '🔬',
    color: 'from-purple-900/60 to-slate-900',
    description: 'Open-access repository for computer science, AI, physics, finance, and quantitative research.'
  },
  {
    name: 'Directory of Open Access Journals (DOAJ)',
    url: 'https://doaj.org',
    badge: '10 Million+ Articles',
    logo: '📑',
    color: 'from-sky-900/60 to-slate-900',
    description: 'Independent global index of high-quality peer-reviewed open access scientific journals.'
  },
  {
    name: 'Google Books Open Edition',
    url: 'https://books.google.com',
    badge: 'Full Preview & Free Books',
    logo: '🔍',
    color: 'from-red-900/60 to-slate-900',
    description: 'Search full-text books digitized from Harvard, Stanford, and Oxford libraries.'
  }
];

export const DigitalLibraryModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'INSTITUTIONAL' | 'GLOBAL_API' | 'WORLD_PORTALS'>('INSTITUTIONAL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [previewBook, setPreviewBook] = useState<BookItem | null>(null);

  // Global Open Library Live API State
  const [globalQuery, setGlobalQuery] = useState('computer science database');
  const [globalResults, setGlobalResults] = useState<OpenLibraryDoc[]>([]);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const fetchOpenLibraryBooks = async (queryStr: string) => {
    if (!queryStr.trim()) return;
    setGlobalLoading(true);
    setGlobalError(null);
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(queryStr)}&limit=15`);
      if (!res.ok) throw new Error('Failed to fetch from Open Library API');
      const data = await res.json();
      setGlobalResults(data.docs || []);
    } catch (e: any) {
      setGlobalError('Could not reach Open Library API. Please check your connection or try another search term.');
    } finally {
      setGlobalLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'GLOBAL_API' && globalResults.length === 0) {
      fetchOpenLibraryBooks(globalQuery);
    }
  }, [activeTab]);

  const filteredBooks = mockLibraryCatalog.filter(book => {
    const matchesCategory = selectedCategory === 'ALL' || book.category === selectedCategory;
    const matchesSearch = 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-[#0B3C4A] to-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#C59B27]/20 border border-[#C59B27]/40 rounded-2xl shadow-inner">
            <BookOpen className="w-8 h-8 text-[#FFD700]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">📖 Ol-Bright Digital E-Library</h2>
              <span className="px-2.5 py-0.5 bg-[#C59B27] text-slate-950 text-[10px] font-black rounded-full uppercase tracking-wider">
                WORLD LIBRARIES LINKED
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Direct integration with 20M+ open global books (Open Library, Internet Archive, DOAB, arXiv &amp; Gutenberg).
            </p>
          </div>
        </div>

        {/* View Switcher Tabs & Telegram Share Promo */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('INSTITUTIONAL')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'INSTITUTIONAL'
                  ? 'bg-[#C59B27] text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              🏫 Institutional Books
            </button>

            <button
              onClick={() => setActiveTab('GLOBAL_API')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'GLOBAL_API'
                  ? 'bg-[#C59B27] text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              🌐 Live Open Library API
            </button>

            <button
              onClick={() => setActiveTab('WORLD_PORTALS')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'WORLD_PORTALS'
                  ? 'bg-[#C59B27] text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              🎓 Global Open Portals
            </button>
          </div>

          <button
            onClick={() => {
              const text = encodeURIComponent('📖 Explore 20 Million+ Free Academic Books & Textbooks at Ol-Bright International College E-Library on Telegram!');
              const shareUrl = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/OlBrightBot?start=library')}&text=${text}`;
              window.open(shareUrl, '_blank');
            }}
            className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 shadow"
            title="Promote and share this free E-Library with friends on Telegram"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share on Telegram</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: INSTITUTIONAL BOOKS */}
      {activeTab === 'INSTITUTIONAL' && (
        <>
          {/* Search & Category Toolbar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search college course textbook, author, topic..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto">
              {[
                { id: 'ALL', label: 'All Catalog' },
                { id: 'COMPUTER_SCIENCE', label: '💻 Computer Science' },
                { id: 'BUSINESS', label: '📊 Business & Finance' },
                { id: 'TVET', label: '⚙️ TVET Modules' },
                { id: 'LAW', label: '⚖️ Commercial Law' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-[#C59B27] text-slate-950 shadow-md'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition shadow-xl group">
                <div className="flex items-start space-x-4">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-20 h-28 object-cover rounded-xl border border-slate-700 shadow-md flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-950 text-sky-400 border border-slate-800 rounded inline-block">
                      {book.category.replace('_', ' ')}
                    </span>
                    <h4 className="font-bold text-white text-sm line-clamp-2 group-hover:text-sky-300 transition">{book.title}</h4>
                    <p className="text-xs text-slate-400 font-medium">By {book.author}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{book.edition} • {book.pages} Pages</p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {book.description}
                </p>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono">📥 {book.downloadsCount} Downloads</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPreviewBook(book)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-bold rounded-xl transition flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => alert(`Downloading ${book.title}...`)}
                      className="px-3 py-1.5 bg-[#C59B27] hover:bg-[#b08a22] text-slate-950 text-xs font-bold rounded-xl transition flex items-center space-x-1 shadow"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* VIEW 2: LIVE OPEN LIBRARY REST API SEARCH */}
      {activeTab === 'GLOBAL_API' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center space-x-2">
                  <Globe className="w-5 h-5 text-sky-400" />
                  <span>Live Search World Open Library &amp; Internet Archive</span>
                </h3>
                <p className="text-xs text-slate-400">Search millions of public books and free e-books live from the Open Library REST API.</p>
              </div>
              <span className="px-3 py-1 bg-sky-950 text-sky-300 border border-sky-800 text-xs font-bold font-mono rounded-xl">
                API Endpoint: openlibrary.org/search.json
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchOpenLibraryBooks(globalQuery);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Enter book title, author, topic (e.g. Algorithms, Economics, Chemistry)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>
              <button
                type="submit"
                disabled={globalLoading}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
              >
                {globalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                <span>{globalLoading ? 'Searching...' : 'Search World Library'}</span>
              </button>
            </form>
          </div>

          {globalError && (
            <div className="p-4 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
              {globalError}
            </div>
          )}

          {globalLoading ? (
            <div className="py-16 text-center space-y-3 bg-slate-900 border border-slate-800 rounded-2xl">
              <Loader2 className="w-8 h-8 text-sky-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-400 font-mono">Querying Open Library Global Repository...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {globalResults.map((doc) => {
                const coverImg = doc.cover_i 
                  ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` 
                  : '/logo.png';
                
                const openLibraryUrl = `https://openlibrary.org${doc.key}`;

                return (
                  <div key={doc.key} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-sky-500/50 transition shadow-xl">
                    <div className="flex items-start space-x-4">
                      <img
                        src={coverImg}
                        alt={doc.title}
                        className="w-20 h-28 object-cover rounded-xl border border-slate-700 shadow-md flex-shrink-0 bg-slate-950"
                        onError={(e) => {
                          (e.target as any).src = '/logo.png';
                        }}
                      />
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded inline-block uppercase">
                          OPEN ACCESS
                        </span>
                        <h4 className="font-bold text-white text-sm line-clamp-2">{doc.title}</h4>
                        <p className="text-xs text-slate-400">
                          {doc.author_name ? doc.author_name.slice(0, 2).join(', ') : 'Unknown Author'}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          First Published: {doc.first_publish_year || 'N/A'} • {doc.edition_count || 1} Editions
                        </p>
                      </div>
                    </div>

                    {doc.subject && doc.subject.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {doc.subject.slice(0, 3).map((sub, idx) => (
                          <span key={idx} className="text-[9px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800 truncate max-w-[120px]">
                            {sub}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">
                        {doc.has_fulltext ? '✓ Free Full-Text Available' : '📖 Borrow / Read Online'}
                      </span>
                      <a
                        href={openLibraryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 shadow"
                      >
                        <span>Open Book</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: WORLD CLASS OPEN LIBRARY PORTALS */}
      {activeTab === 'WORLD_PORTALS' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2 shadow-xl">
            <h3 className="font-bold text-white text-base flex items-center space-x-2">
              <Library className="w-5 h-5 text-[#FFD700]" />
              <span>World-Class Open Access Academic Libraries &amp; Archives</span>
            </h3>
            <p className="text-xs text-slate-400">
              Direct official gateways to global open-access research repositories, university libraries, and digital textbook archives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {worldClassPortals.map((portal, idx) => (
              <div key={idx} className={`bg-gradient-to-br ${portal.color} border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-xl hover:border-slate-600 transition`}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{portal.logo}</span>
                    <span className="px-2.5 py-0.5 bg-slate-950 text-[#FFD700] border border-slate-800 text-[10px] font-mono font-bold rounded-full uppercase">
                      {portal.badge}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-base">{portal.name}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{portal.description}</p>
                </div>

                <a
                  href={portal.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-sky-400 border border-sky-500/30 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-2 shadow"
                >
                  <span>Access Global Portal</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Book Preview Reader Modal */}
      {previewBook && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-6 shadow-2xl relative text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base truncate pr-4">{previewBook.title}</h3>
              <button
                onClick={() => setPreviewBook(null)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 space-y-4 font-serif text-slate-300 leading-relaxed text-sm max-h-96 overflow-y-auto">
              <h4 className="font-bold text-white text-base font-sans">Chapter 1: Academic Overview &amp; Introduction</h4>
              <p>
                Welcome to the digital edition of {previewBook.title}. This academic volume is preserved under Ol-Bright International College's digital library catalog for student research and course reading.
              </p>
              <p>
                Core objectives covered in this volume include foundational principles, practical case studies, and examination review materials compliant with national academic standards.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-3">
              <span className="text-xs text-slate-400 font-mono">Format: {previewBook.format} ({previewBook.pages} Pages)</span>
              <button
                onClick={() => {
                  alert(`Starting full PDF download of ${previewBook.title}`);
                  setPreviewBook(null);
                }}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center space-x-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download Complete Book PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

