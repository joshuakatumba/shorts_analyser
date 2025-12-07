import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ChevronDown, BarChart, Users, Zap, Heart, Clock, Calendar, Tv,
  Settings, TrendingUp, Search, MessageSquare, Globe
} from 'lucide-react';

// --- MOCK DATA (Channel Focus with Short-Form Metrics) ---
const MOCK_CHANNEL_DATA = [
  // ratio = (Total Views / Subscribers) * 100
  { id: 1, name: "EpicReactTutorials", language: "English", subscribers: 3500000, videoCount: 850, recentAvgViews: 1200000, totalViews: 420000000, ratio: 120.0, dateCreated: "2018-01-15", isEnhanced: true, isActiveRecently: true, totalLikes: 25000000, totalComments: 500000 },
  { id: 2, name: "CocinaConMaria", language: "Spanish", subscribers: 900000, videoCount: 150, recentAvgViews: 450000, totalViews: 75000000, ratio: 83.3, dateCreated: "2020-05-20", isEnhanced: true, isActiveRecently: true, totalLikes: 8000000, totalComments: 150000 },
  { id: 3, name: "JapanVibes", language: "Japanese", subscribers: 700000, videoCount: 300, recentAvgViews: 80000, totalViews: 35000000, ratio: 50.0, dateCreated: "2022-11-01", isEnhanced: false, isActiveRecently: false, totalLikes: 1500000, totalComments: 40000 },
  { id: 4, name: "HindiNewsToday", language: "Hindi", subscribers: 6000000, videoCount: 1500, recentAvgViews: 300000, totalViews: 900000000, ratio: 150.0, dateCreated: "2017-03-01", isEnhanced: true, isActiveRecently: true, totalLikes: 50000000, totalComments: 1000000 },
  { id: 5, name: "TheGamingVault", language: "English", subscribers: 400000, videoCount: 40, recentAvgViews: 8000, totalViews: 12000000, ratio: 30.0, dateCreated: "2023-08-10", isEnhanced: true, isActiveRecently: false, totalLikes: 900000, totalComments: 10000 },
  { id: 6, name: "FotografiaPT", language: "Portuguese", subscribers: 50000, videoCount: 20, recentAvgViews: 1500, totalViews: 2000000, ratio: 40.0, dateCreated: "2024-01-25", isEnhanced: false, isActiveRecently: true, totalLikes: 150000, totalComments: 5000 },
  { id: 7, name: "CookingFrenchStyle", language: "French", subscribers: 250000, videoCount: 450, recentAvgViews: 100000, totalViews: 50000000, ratio: 200.0, dateCreated: "2021-06-05", isEnhanced: true, isActiveRecently: true, totalLikes: 4000000, totalComments: 80000 },
];

const LANGUAGE_OPTIONS = ["English", "Spanish", "Portuguese", "French", "Japanese", "Hindi"];

// Helper functions for sorting
const calculateEngagementRatio = (channel) => channel.totalViews > 0 ? (channel.totalLikes + channel.totalComments) / channel.totalViews : 0;
const calculateViewsPerSubRatio = (channel) => channel.subscribers > 0 ? channel.totalViews / channel.subscribers : 0;

const ALL_SORT_OPTIONS = [
  { id: 'best_ratio', label: 'Best Ratio (V/S)', icon: Zap, sorter: (a, b) => calculateViewsPerSubRatio(b) - calculateViewsPerSubRatio(a) },
  { id: 'worst_ratio', label: 'Worst Ratio (V/S)', icon: Zap, sorter: (a, b) => calculateViewsPerSubRatio(a) - calculateViewsPerSubRatio(b) },
  { id: 'most_views', label: 'Most Views (Total)', icon: BarChart, sorter: (a, b) => b.totalViews - a.totalViews },
  { id: 'least_views', label: 'Least Views (Total)', icon: BarChart, sorter: (a, b) => a.totalViews - b.totalViews },
  { id: 'best_recent_avg', label: 'Best Recent Avg', icon: TrendingUp, sorter: (a, b) => b.recentAvgViews - a.recentAvgViews },
  { id: 'worst_recent_avg', label: 'Worst Recent Avg', icon: TrendingUp, sorter: (a, b) => a.recentAvgViews - b.recentAvgViews },
  { id: 'most_subs', label: 'Most Subscribers', icon: Users, sorter: (a, b) => b.subscribers - a.subscribers },
  { id: 'least_subs', label: 'Least Subscribers', icon: Users, sorter: (a, b) => a.subscribers - b.subscribers },
  { id: 'most_videos', label: 'Most Videos', icon: Tv, sorter: (a, b) => b.videoCount - a.videoCount },
  { id: 'least_videos', label: 'Least Videos', icon: Tv, sorter: (a, b) => a.videoCount - b.videoCount },
  { id: 'newest_first', label: 'Newest First', icon: Calendar, sorter: (a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime() },
  { id: 'oldest_first', label: 'Oldest First', icon: Clock, sorter: (a, b) => new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime() },
];

const SECONDARY_SORT_OPTIONS = [{ id: 'none', label: 'No Secondary Sort', icon: Settings, sorter: () => 0 }, ...ALL_SORT_OPTIONS];

const MAX_RECENT_AVG = 1500000;
const MAX_SUBSCRIBERS = 6000000;
const MAX_VIDEOS = 1500;

// Utility function to format numbers (e.g., 1200000 -> 1.2M)
const formatNumber = (num) => {
  if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num;
};

// --- Sub-Components ---
// (Sub-components are defined at the end of the file)


const App = () => {
  // --- STATE FOR APPLIED FILTERS (Controls data output) ---
  const [primarySort, setPrimarySort] = useState('best_recent_avg');
  const [secondarySort, setSecondarySort] = useState('most_views');
  const [appliedLanguage, setAppliedLanguage] = useState('All');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [appliedRecentAvgRange, setAppliedRecentAvgRange] = useState({ min: 0, max: MAX_RECENT_AVG });
  const [appliedSubscribersRange, setAppliedSubscribersRange] = useState({ min: 0, max: MAX_SUBSCRIBERS });
  const [appliedVideosRange, setAppliedVideosRange] = useState({ min: 0, max: MAX_VIDEOS });
  const [appliedIsEnhancedOnly, setAppliedIsEnhancedOnly] = useState(false);
  const [appliedIsActiveRecently, setAppliedIsActiveRecently] = useState(false);

  // --- STATE FOR PENDING FILTERS (Controls UI inputs) ---
  const [pendingLanguage, setPendingLanguage] = useState(appliedLanguage);
  const [pendingQuery, setPendingQuery] = useState(appliedQuery);
  const [pendingRecentAvgRange, setPendingRecentAvgRange] = useState(appliedRecentAvgRange);
  const [pendingSubscribersRange, setPendingSubscribersRange] = useState(appliedSubscribersRange);
  const [pendingVideosRange, setPendingVideosRange] = useState(appliedVideosRange);
  const [pendingIsEnhancedOnly, setPendingIsEnhancedOnly] = useState(appliedIsEnhancedOnly);
  const [pendingIsActiveRecently, setPendingIsActiveRecently] = useState(appliedIsActiveRecently);


  // Function to apply pending filters
  const applyFilters = () => {
    setAppliedLanguage(pendingLanguage);
    setAppliedQuery(pendingQuery);
    setAppliedRecentAvgRange(pendingRecentAvgRange);
    setAppliedSubscribersRange(pendingSubscribersRange);
    setAppliedVideosRange(pendingVideosRange);
    setAppliedIsEnhancedOnly(pendingIsEnhancedOnly);
    setAppliedIsActiveRecently(pendingIsActiveRecently);
  };

  // Handler to toggle language filter
  const handleLanguageToggle = useCallback((lang) => {
    setPendingLanguage(prev => prev === lang ? 'All' : lang);
  }, []);

  // Reset all filters
  const resetFilters = () => {
    const defaultRange = { min: 0, max: MAX_RECENT_AVG };
    setPrimarySort('best_recent_avg');
    setSecondarySort('most_views');

    // Reset applied states
    setAppliedLanguage('All');
    setAppliedQuery('');
    setAppliedRecentAvgRange(defaultRange);
    setAppliedSubscribersRange({ min: 0, max: MAX_SUBSCRIBERS });
    setAppliedVideosRange({ min: 0, max: MAX_VIDEOS });
    setAppliedIsEnhancedOnly(false);
    setAppliedIsActiveRecently(false);

    // Reset pending states
    setPendingLanguage('All');
    setPendingQuery('');
    setPendingRecentAvgRange(defaultRange);
    setPendingSubscribersRange({ min: 0, max: MAX_SUBSCRIBERS });
    setPendingVideosRange({ min: 0, max: MAX_VIDEOS });
    setPendingIsEnhancedOnly(false);
    setPendingIsActiveRecently(false);
  };

  // --- Filtering and Sorting Logic ---
  const filteredAndSortedData = useMemo(() => {
    let result = [...MOCK_CHANNEL_DATA];

    if (appliedLanguage !== 'All') {
      result = result.filter(channel => channel.language === appliedLanguage);
    }

    result = result.filter(channel =>
      channel.recentAvgViews >= appliedRecentAvgRange.min && channel.recentAvgViews <= appliedRecentAvgRange.max &&
      channel.subscribers >= appliedSubscribersRange.min && channel.subscribers <= appliedSubscribersRange.max &&
      channel.videoCount >= appliedVideosRange.min && channel.videoCount <= appliedVideosRange.max
    );

    if (appliedIsEnhancedOnly) {
      result = result.filter(channel => channel.isEnhanced);
    }
    if (appliedIsActiveRecently) {
      result = result.filter(channel => channel.isActiveRecently);
    }

    if (appliedQuery) {
      const lowerCaseQuery = appliedQuery.toLowerCase();
      result = result.filter(channel =>
        channel.name.toLowerCase().includes(lowerCaseQuery)
      );
    }

    const primarySorter = ALL_SORT_OPTIONS.find(opt => opt.id === primarySort)?.sorter;
    const secondarySorter = SECONDARY_SORT_OPTIONS.find(opt => opt.id === secondarySort)?.sorter;

    if (primarySorter) {
      result.sort((a, b) => {
        const primaryResult = primarySorter(a, b);
        if (primaryResult === 0 && secondarySort !== 'none' && secondarySorter) {
          return secondarySorter(a, b);
        }
        return primaryResult;
      });
    }

    return result;
  }, [
    primarySort, secondarySort, appliedLanguage, appliedQuery,
    appliedRecentAvgRange, appliedSubscribersRange, appliedVideosRange,
    appliedIsEnhancedOnly, appliedIsActiveRecently
  ]);

  const currentPrimarySort = ALL_SORT_OPTIONS.find(opt => opt.id === primarySort);
  const currentSecondarySort = SECONDARY_SORT_OPTIONS.find(opt => opt.id === secondarySort);

  const filtersChanged = useMemo(() => {
    return (
      pendingLanguage !== appliedLanguage ||
      pendingQuery !== appliedQuery ||
      pendingIsEnhancedOnly !== appliedIsEnhancedOnly ||
      pendingIsActiveRecently !== appliedIsActiveRecently ||
      pendingRecentAvgRange.min !== appliedRecentAvgRange.min ||
      pendingRecentAvgRange.max !== appliedRecentAvgRange.max ||
      pendingSubscribersRange.min !== appliedSubscribersRange.min ||
      pendingSubscribersRange.max !== appliedSubscribersRange.max ||
      pendingVideosRange.min !== appliedVideosRange.min ||
      pendingVideosRange.max !== appliedVideosRange.max
    );
  }, [
    pendingLanguage, appliedLanguage, pendingQuery, appliedQuery, pendingIsEnhancedOnly, appliedIsEnhancedOnly, pendingIsActiveRecently, appliedIsActiveRecently,
    pendingRecentAvgRange, appliedRecentAvgRange, pendingSubscribersRange, appliedSubscribersRange, pendingVideosRange, appliedVideosRange
  ]);


  return (
    <div className="min-h-screen bg-transparent font-sans text-gray-200 p-4 sm:p-8 selection:bg-purple-500/30">
      {/* Background Gradient */}
      <div className="fixed inset-0 z-[-1] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#0B0C15] to-black" />

      <div className="max-w-7xl mx-auto">

        {/* Header Section */}
        <div className="text-center mb-12 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] -z-10"></div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-gray-400 mb-4 tracking-tight drop-shadow-sm">
            Channel Intelligence
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
            Advanced analytics needed adjustments? Hit <span className="text-purple-400 font-semibold">Apply Filters</span> to update your view.
          </p>
        </div>

        {/* --- Controls Container --- */}
        <div className="bg-gray-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl mb-12 ring-1 ring-white/10">
          <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <Settings className="w-6 h-6 mr-3 text-purple-500" />
              Configuration
            </h2>
            <div className="flex gap-2">
              {/* Status Badges or Info could go here */}
            </div>
          </div>


          {/* Top Row: Sorts & Toggles */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

            {/* Sort Dropdowns */}
            <div className="col-span-12 lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <SortDropdown
                label="Primary Sort"
                options={ALL_SORT_OPTIONS}
                selected={primarySort}
                onSelect={setPrimarySort}
              />
              <SortDropdown
                label="Secondary Sort"
                options={SECONDARY_SORT_OPTIONS}
                selected={secondarySort}
                onSelect={setSecondarySort}
              />
            </div>

            {/* Toggles */}
            <div className="col-span-12 lg:col-span-6 flex flex-wrap items-end gap-3 pb-1">
              <button
                onClick={() => setPendingIsEnhancedOnly(!pendingIsEnhancedOnly)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border transition-all duration-200 ${pendingIsEnhancedOnly
                  ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-200 shadow-[0_0_15px_rgba(234,179,8,0.2)]'
                  : 'bg-gray-800/50 border-white/5 text-gray-400 hover:bg-gray-800'
                  }`}
              >
                <Zap className={`h-4 w-4 ${pendingIsEnhancedOnly ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                <span className="text-sm font-medium">Enhanced Only</span>
              </button>

              <button
                onClick={() => setPendingIsActiveRecently(!pendingIsActiveRecently)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border transition-all duration-200 ${pendingIsActiveRecently
                  ? 'bg-green-500/10 border-green-500/50 text-green-200 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
                  : 'bg-gray-800/50 border-white/5 text-gray-400 hover:bg-gray-800'
                  }`}
              >
                <Clock className={`h-4 w-4 ${pendingIsActiveRecently ? 'text-green-500' : ''}`} />
                <span className="text-sm font-medium">Active Recently</span>
              </button>
            </div>
          </div>

          {/* Middle Row: Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="col-span-1">
              <RangeSlider
                label="Recent Avg Views"
                minVal={pendingRecentAvgRange.min}
                maxVal={pendingRecentAvgRange.max}
                onChangeMin={(min) => setPendingRecentAvgRange(prev => ({ ...prev, min }))}
                onChangeMax={(max) => setPendingRecentAvgRange(prev => ({ ...prev, max }))}
                maxCap={MAX_RECENT_AVG}
                unit="V"
              />
            </div>
            <div className="col-span-1">
              <RangeSlider
                label="Subscribers"
                minVal={pendingSubscribersRange.min}
                maxVal={pendingSubscribersRange.max}
                onChangeMin={(min) => setPendingSubscribersRange(prev => ({ ...prev, min }))}
                onChangeMax={(max) => setPendingSubscribersRange(prev => ({ ...prev, max }))}
                maxCap={MAX_SUBSCRIBERS}
                unit="S"
              />
            </div>
            <div className="col-span-1">
              <RangeSlider
                label="Total Videos"
                minVal={pendingVideosRange.min}
                maxVal={pendingVideosRange.max}
                onChangeMin={(min) => setPendingVideosRange(prev => ({ ...prev, min }))}
                onChangeMax={(max) => setPendingVideosRange(prev => ({ ...prev, max }))}
                maxCap={MAX_VIDEOS}
                unit="V"
              />
            </div>
          </div>

          {/* Bottom Row: Search & Actions */}
          <div className="flex flex-col lg:flex-row gap-6 border-t border-white/5 pt-6">

            {/* Search */}
            <div className="flex-grow relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
              <div className="relative flex items-center bg-gray-900 rounded-xl overflow-hidden">
                <Search className="absolute left-4 h-5 w-5 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Search channels..."
                  value={pendingQuery}
                  onChange={(e) => setPendingQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-gray-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Language & Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between lg:justify-end">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">Lang</span>
                {LANGUAGE_OPTIONS.map(lang => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageToggle(lang)}
                    className={`px-3 py-1 text-xs rounded-full transition-all duration-200 border ${pendingLanguage === lang
                      ? 'bg-white text-gray-900 border-white font-bold shadow-[0_0_10px_rgba(255,255,255,0.3)]'
                      : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 min-w-[200px]">
                <button
                  onClick={resetFilters}
                  className="px-6 py-3 rounded-xl font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Reset
                </button>
                <button
                  onClick={applyFilters}
                  disabled={!filtersChanged}
                  className={`flex-grow px-6 py-3 rounded-xl font-bold shadow-lg transition-all duration-300 transform active:scale-95 ${filtersChanged
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-500/25 ring-2 ring-purple-500/20'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* --- Results --- */}
        <div>
          <div className="flex justify-between items-end mb-6 px-2">
            <h2 className="text-2xl font-bold text-white">
              Results <span className="text-gray-500 font-normal text-lg ml-2">({filteredAndSortedData.length})</span>
            </h2>
            <div className="text-xs text-indigo-300/80 uppercase tracking-widest font-semibold bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
              Sorted by: <span className="text-white">{currentPrimarySort.label}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredAndSortedData.length > 0 ? (
              filteredAndSortedData.map((channel, index) => (
                <ChannelCard key={channel.id} channel={channel} index={index} />
              ))
            ) : (
              <div className="text-center py-20 bg-gray-800/30 rounded-3xl border border-white/5 dashed border-2">
                <div className="inline-block p-4 rounded-full bg-gray-800 mb-4">
                  <Search className="h-8 w-8 text-gray-600" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">No channels found</h3>
                <p className="text-gray-500">Try adjusting your filters or search query.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Updated Sub-Components ---

const SortDropdown = ({ label, options, selected, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(opt => opt.id === selected) || options[0];

  return (
    <div className="relative w-full group">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">{label}</label>
      <button
        className="w-full flex items-center justify-between bg-gray-800/50 hover:bg-gray-800 border border-white/10 hover:border-purple-500/50 rounded-xl px-4 py-3 text-sm font-medium text-white transition-all duration-200 outline-none ring-2 ring-transparent focus:ring-purple-500/30"
        onClick={() => setIsOpen(!isOpen)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
      >
        <span className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-gray-700/50 text-purple-400">
            <selectedOption.icon className="h-4 w-4" />
          </div>
          {selectedOption.label}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-20 mt-2 w-full rounded-xl shadow-2xl bg-[#1A1B26] border border-white/10 overflow-hidden ring-1 ring-black/50 p-1">
          <div className="max-h-64 overflow-y-auto custom-scrollbar">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  onSelect(option.id);
                  setIsOpen(false);
                }}
                className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors mb-0.5 ${selected === option.id
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
              >
                <option.icon className={`h-4 w-4 mr-3 ${selected === option.id ? 'text-white' : 'text-gray-500'}`} />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const RangeSlider = ({ label, minVal, maxVal, onChangeMin, onChangeMax, maxCap, unit }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
        <div className="text-xs font-mono text-purple-300 bg-purple-500/10 px-2 py-1 rounded-md border border-purple-500/20">
          {formatNumber(minVal)}{unit} - {formatNumber(maxVal)}{unit}
        </div>
      </div>

      <div className="relative h-12 bg-gray-800/50 rounded-xl border border-white/5 flex items-center px-4">
        {/* Track Background */}
        <div className="absolute left-4 right-4 h-1.5 bg-gray-700 rounded-full overflow-hidden">
          {/* Active Track */}
          <div
            className="absolute h-full bg-gradient-to-r from-purple-600 to-indigo-500 opacity-80"
            style={{
              left: `${(minVal / maxCap) * 100}%`,
              right: `${100 - (maxVal / maxCap) * 100}%`
            }}
          ></div>
        </div>

        {/* Inputs */}
        <input
          type="range"
          min="0"
          max={maxCap}
          step={maxCap / 100}
          value={minVal}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (val <= maxVal) onChangeMin(val);
          }}
          className="absolute left-4 right-4 w-auto h-full opacity-0 z-10 cursor-pointer pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto"
        />
        <input
          type="range"
          min="0"
          max={maxCap}
          step={maxCap / 100}
          value={maxVal}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (val >= minVal) onChangeMax(val);
          }}
          className="absolute left-4 right-4 w-auto h-full opacity-0 z-10 cursor-pointer pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto"
        />

        {/* Custom Thumbs (Visual Only - aligned via calc) 
              Note: Using standard inputs with custom CSS in index.css is more reliable for interaction, 
              but here we use the CSS-only approach applied to the inputs above. 
          */}
      </div>
    </div>
  );
};

const ChannelCard = ({ channel, index }) => {
  const viewsPerSub = calculateViewsPerSubRatio(channel).toFixed(1);

  return (
    <div className="relative group bg-gray-800/40 hover:bg-gray-800/60 backdrop-blur-sm border border-white/5 hover:border-purple-500/30 rounded-2xl p-5 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/10 hover:-translate-y-1">
      <div className="flex flex-col sm:flex-row items-center gap-6">

        {/* Rank & Info */}
        <div className="flex items-center gap-5 w-full sm:w-2/5">
          <div className={`
                flex items-center justify-center w-12 h-12 rounded-2xl font-black text-xl shadow-inner
                ${index < 3
              ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-orange-500/20'
              : 'bg-gray-700/50 text-gray-400 border border-white/5'}
             `}>
            {index + 1}
          </div>

          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white truncate group-hover:text-purple-300 transition-colors">
              {channel.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="flex items-center text-xs text-gray-400 bg-black/20 px-2 py-0.5 rounded-full border border-white/5">
                <Globe className="h-3 w-3 mr-1" /> {channel.language}
              </span>
              {channel.isEnhanced && (
                <Zap className="h-3 w-3 text-yellow-500 fill-yellow-500" />
              )}
              {channel.isActiveRecently && (
                <Clock className="h-3 w-3 text-green-500" />
              )}
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="w-full sm:w-3/5 grid grid-cols-4 gap-4 items-center justify-items-center sm:justify-items-end text-sm">
          <div className="text-center sm:text-right">
            <div className="font-bold text-white">{formatNumber(channel.subscribers)}</div>
            <div className="text-[10px] uppercase font-bold text-gray-500">Subs</div>
          </div>
          <div className="text-center sm:text-right">
            <div className="font-bold text-white">{formatNumber(channel.videoCount)}</div>
            <div className="text-[10px] uppercase font-bold text-gray-500">Vids</div>
          </div>
          <div className="text-center sm:text-right">
            <div className="font-bold text-gray-200">{formatNumber(channel.recentAvgViews)}</div>
            <div className="text-[10px] uppercase font-bold text-gray-500">Recent Avg</div>
          </div>
          <div className="text-center sm:text-right">
            <div className={`font-bold px-2 py-1 rounded-lg ${viewsPerSub > 100 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
              {viewsPerSub}%
            </div>
            <div className="text-[10px] uppercase font-bold text-gray-500 mt-1">Efficiency</div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default App;
