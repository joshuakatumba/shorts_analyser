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

// Custom Dropdown Component for Sorting
const SortDropdown = ({ label, options, selected, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(opt => opt.id === selected) || options[0];

  return (
    <div className="relative inline-block text-left w-full">
      <div className="text-xs font-semibold text-gray-400 mb-1 uppercase">{label}</div>
      <button
        type="button"
        className="inline-flex justify-between w-full rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition ease-in-out duration-150"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="flex items-center">
          <selectedOption.icon className="h-4 w-4 mr-2" />
          {selectedOption.label}
        </span>
        <ChevronDown className="-mr-1 ml-2 h-5 w-5" />
      </button>

      {isOpen && (
        <div
          className="absolute z-10 mt-1 w-full rounded-md shadow-2xl bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none max-h-80 overflow-y-auto"
          role="menu"
          aria-orientation="vertical"
        >
          <div className="py-1" role="none">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  onSelect(option.id);
                  setIsOpen(false);
                }}
                className={`flex items-center w-full px-4 py-2 text-sm transition duration-150 ease-in-out 
                           ${selected === option.id 
                             ? 'bg-purple-600 text-white font-bold' 
                             : 'text-gray-200 hover:bg-gray-700'}`}
                role="menuitem"
              >
                <option.icon className="h-4 w-4 mr-3" />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


// Custom Range Slider Component
const RangeSlider = ({ label, minVal, maxVal, onChangeMin, onChangeMax, maxCap, unit }) => {
    // Note: The slider inputs now update the pending state immediately
    return (
        <div className="bg-gray-700 p-4 rounded-xl shadow-inner flex flex-col items-center h-full">
            <div className="text-sm font-semibold text-white mb-2 flex items-center">
                <Settings className="h-4 w-4 mr-2 text-purple-400" />
                {label}
            </div>
            
            {/* Displayed Range Values */}
            <div className="flex justify-between w-full text-xs font-medium text-purple-300 mb-3">
                <span className="bg-gray-800 p-1 rounded min-w-[3rem] text-center">{formatNumber(minVal)}{unit}</span>
                <span className="bg-gray-800 p-1 rounded min-w-[3rem] text-center">{formatNumber(maxVal)}{unit}</span>
            </div>

            {/* Input Sliders */}
            <div className="w-full flex flex-col space-y-3 flex-grow">
                <label className="text-xs text-gray-400">Min:</label>
                <input
                    type="range"
                    min="0"
                    max={maxCap}
                    step={maxCap / 100}
                    value={minVal}
                    onChange={(e) => onChangeMin(Number(e.target.value))}
                    // Ensure max value is always >= min value
                    onMouseUp={() => { if (minVal > maxVal) onChangeMax(minVal); }} 
                    onTouchEnd={() => { if (minVal > maxVal) onChangeMax(minVal); }}
                    className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer range-lg [&::-webkit-slider-thumb]:bg-purple-500 [&::-webkit-slider-thumb]:appearance-none"
                />
                
                <label className="text-xs text-gray-400">Max:</label>
                <input
                    type="range"
                    min="0"
                    max={maxCap}
                    step={maxCap / 100}
                    value={maxVal}
                    onChange={(e) => onChangeMax(Number(e.target.value))}
                    // Ensure min value is always <= max value
                    onMouseUp={() => { if (maxVal < minVal) onChangeMin(maxVal); }} 
                    onTouchEnd={() => { if (maxVal < minVal) onChangeMin(maxVal); }}
                    className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer range-lg [&::-webkit-slider-thumb]:bg-purple-500 [&::-webkit-slider-thumb]:appearance-none"
                />
            </div>
        </div>
    );
};


const ChannelCard = ({ channel, index }) => {
    const viewsPerSub = calculateViewsPerSubRatio(channel).toFixed(1);
    const recentAvgK = formatNumber(channel.recentAvgViews);

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-800 rounded-xl shadow-lg hover:shadow-purple-500/50 transition duration-300 transform hover:-translate-y-0.5">
            
            <div className="flex items-center space-x-4 w-full sm:w-1/3">
                <div className={`text-2xl font-extrabold ${index < 3 ? 'text-yellow-400' : 'text-purple-400'} flex-shrink-0`}>
                    #{index + 1}
                </div>
                <div>
                    <div className="text-lg font-semibold text-white truncate max-w-full">{channel.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5 flex items-center space-x-2">
                        <span className="flex items-center">
                            <Globe className="h-3 w-3 mr-1" />{channel.language}
                        </span>
                        {channel.isActiveRecently && (
                             <span className="px-2 py-0.5 bg-green-900/50 text-green-300 rounded-full text-[10px] font-medium">Active</span>
                        )}
                        {channel.isEnhanced && (
                             <span className="px-2 py-0.5 bg-yellow-900/50 text-yellow-300 rounded-full text-[10px] font-medium">Enhanced</span>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-3 gap-y-2 gap-x-4 sm:flex sm:justify-end sm:space-x-6 text-sm mt-3 sm:mt-0 w-full sm:w-2/3 text-center sm:text-right">
                <div className="p-1">
                    <div className="text-gray-300 font-bold">{formatNumber(channel.subscribers)}</div>
                    <div className="text-gray-500 text-xs">Subs</div>
                </div>
                <div className="p-1">
                    <div className="text-gray-300 font-bold">{formatNumber(channel.videoCount)}</div>
                    <div className="text-gray-500 text-xs">Videos</div>
                </div>
                <div className="p-1">
                    <div className="text-gray-300 font-bold">{recentAvgK}</div>
                    <div className="text-gray-500 text-xs">Recent Avg</div>
                </div>
                <div className="p-1 col-span-3 sm:col-span-1">
                    <div className={`font-bold ${viewsPerSub > 100 ? 'text-green-400' : 'text-red-400'}`}>
                        {viewsPerSub}
                    </div>
                    <div className="text-gray-500 text-xs">V/S Ratio</div>
                </div>
            </div>
        </div>
    );
};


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
  // Initialize pending states with applied states so they match on load
  const [pendingLanguage, setPendingLanguage] = useState(appliedLanguage);
  const [pendingQuery, setPendingQuery] = useState(appliedQuery);
  const [pendingRecentAvgRange, setPendingRecentAvgRange] = useState(appliedRecentAvgRange);
  const [pendingSubscribersRange, setPendingSubscribersRange] = useState(appliedSubscribersRange);
  const [pendingVideosRange, setPendingVideosRange] = useState(appliedVideosRange);
  const [pendingIsEnhancedOnly, setPendingIsEnhancedOnly] = useState(appliedIsEnhancedOnly);
  const [pendingIsActiveRecently, setPendingIsActiveRecently] = useState(appliedIsActiveRecently);


  // Function to apply pending filters
  const applyFilters = () => {
    // Sort controls are applied immediately on selection, but ranges/toggles/search need the button click
    setAppliedLanguage(pendingLanguage);
    setAppliedQuery(pendingQuery);
    setAppliedRecentAvgRange(pendingRecentAvgRange);
    setAppliedSubscribersRange(pendingSubscribersRange);
    setAppliedVideosRange(pendingVideosRange);
    setAppliedIsEnhancedOnly(pendingIsEnhancedOnly);
    setAppliedIsActiveRecently(pendingIsActiveRecently);
  };
  
  // Handler to toggle language filter (updates pending state immediately)
  const handleLanguageToggle = useCallback((lang) => {
    setPendingLanguage(prev => prev === lang ? 'All' : lang);
  }, []);

  // Reset all filters (updates both pending and applied states)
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

  // --- Filtering and Sorting Logic (Uses Applied State) ---
  const filteredAndSortedData = useMemo(() => {
    let result = [...MOCK_CHANNEL_DATA];

    // 1. Filtering by Language
    if (appliedLanguage !== 'All') {
      result = result.filter(channel => channel.language === appliedLanguage);
    }
    
    // 2. Range Filtering (uses applied ranges)
    result = result.filter(channel => 
        channel.recentAvgViews >= appliedRecentAvgRange.min && channel.recentAvgViews <= appliedRecentAvgRange.max &&
        channel.subscribers >= appliedSubscribersRange.min && channel.subscribers <= appliedSubscribersRange.max &&
        channel.videoCount >= appliedVideosRange.min && channel.videoCount <= appliedVideosRange.max
    );

    // 3. Toggle Filtering (uses applied toggles)
    if (appliedIsEnhancedOnly) {
        result = result.filter(channel => channel.isEnhanced);
    }
    if (appliedIsActiveRecently) {
        result = result.filter(channel => channel.isActiveRecently);
    }

    // 4. Search Query Filtering (uses applied query)
    if (appliedQuery) {
        const lowerCaseQuery = appliedQuery.toLowerCase();
        result = result.filter(channel => 
            channel.name.toLowerCase().includes(lowerCaseQuery)
        );
    }


    // 5. Dual Sorting (uses immediately updated sort state)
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

  // Check if any pending filters differ from applied filters to enable/disable apply button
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
    <div className="min-h-screen bg-gray-900 p-4 sm:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold text-white mb-2">
          Advanced YouTube Channel Filter Dashboard
        </h1>
        <p className="text-gray-400 mb-8">
          <strong className="text-yellow-400">NOTE:</strong> Filters (ranges, toggles, search, language) now require the **Apply Filters** button press. Sorts are instant.
        </p>

        {/* --- Filter and Sort Controls --- */}
        <div className="bg-gray-800 p-6 rounded-2xl shadow-xl mb-8">
          <h2 className="text-xl font-semibold text-white mb-6">Channel Sorting & Filtering</h2>
          
          {/* Primary/Secondary Sort and Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            
            {/* Primary Sort (Instant) */}
            <div className="col-span-6 lg:col-span-3">
              <SortDropdown 
                label="Primary Sort:"
                options={ALL_SORT_OPTIONS}
                selected={primarySort}
                onSelect={setPrimarySort}
              />
            </div>

            {/* Secondary Sort (Instant) */}
            <div className="col-span-6 lg:col-span-3">
              <SortDropdown 
                label="Secondary Sort:"
                options={SECONDARY_SORT_OPTIONS}
                selected={secondarySort}
                onSelect={setSecondarySort}
              />
            </div>

            {/* Toggles and Search */}
            <div className="col-span-12 lg:col-span-6 flex flex-wrap items-center gap-4 pt-5">
                <label className="flex items-center space-x-2 text-white text-sm cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={pendingIsEnhancedOnly} 
                        onChange={() => setPendingIsEnhancedOnly(!pendingIsEnhancedOnly)} 
                        className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                    />
                    <Zap className="h-4 w-4 text-yellow-400" />
                    <span>ENHANCED ONLY</span>
                </label>
                
                <label className="flex items-center space-x-2 text-white text-sm cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={pendingIsActiveRecently} 
                        onChange={() => setPendingIsActiveRecently(!pendingIsActiveRecently)} 
                        className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                    />
                    <Clock className="h-4 w-4 text-green-400" />
                    <span>ACTIVE RECENTLY</span>
                </label>
            </div>
          </div>
          
          {/* Range Filters and Apply Button */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            
            {/* Range Sliders (Update Pending State) */}
            <div className="col-span-1">
                <RangeSlider
                    label="RECENT AVG RANGE"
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
                    label="SUBSCRIBERS RANGE"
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
                    label="VIDEOS RANGE"
                    minVal={pendingVideosRange.min}
                    maxVal={pendingVideosRange.max}
                    onChangeMin={(min) => setPendingVideosRange(prev => ({ ...prev, min }))}
                    onChangeMax={(max) => setPendingVideosRange(prev => ({ ...prev, max }))}
                    maxCap={MAX_VIDEOS}
                    unit="V"
                />
            </div>

            {/* Apply and Reset Button Group */}
            <div className="col-span-1 flex flex-col justify-end space-y-3">
                
                {/* Search Input (Updates Pending State) */}
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search for channel title..."
                        value={pendingQuery}
                        onChange={(e) => setPendingQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>
                
                {/* Language Filters (Update Pending State) */}
                <div className="flex flex-wrap gap-1 p-2 rounded-lg bg-gray-700">
                    <span className="text-xs font-semibold text-gray-400 pr-2 pt-0.5">Language:</span>
                    {LANGUAGE_OPTIONS.map(lang => (
                    <button
                        key={lang}
                        onClick={() => handleLanguageToggle(lang)}
                        className={`px-2 py-0.5 text-xs rounded transition duration-150 
                        ${pendingLanguage === lang 
                            ? 'bg-purple-600 text-white font-bold' 
                            : 'bg-gray-600 text-gray-300 hover:bg-purple-700 hover:text-white'}`}
                    >
                        {lang}
                    </button>
                    ))}
                </div>

                <div className="flex space-x-2">
                    <button
                        onClick={applyFilters}
                        disabled={!filtersChanged}
                        className={`px-4 py-3 text-sm rounded-lg text-white font-bold transition duration-150 ease-in-out shadow-lg flex-grow 
                        ${filtersChanged
                            ? 'bg-purple-600 hover:bg-purple-700'
                            : 'bg-gray-600 cursor-not-allowed opacity-70'
                        }`}
                    >
                        Apply Filters
                    </button>
                    
                    <button
                        onClick={resetFilters}
                        className="px-4 py-3 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition duration-150 ease-in-out shadow-lg flex-shrink-0"
                    >
                        Reset
                    </button>
                </div>
            </div>
          </div>
        </div>

        {/* --- Results Display --- */}
        <div className="bg-gray-800 p-6 rounded-2xl shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">
              Filtered Channels ({filteredAndSortedData.length})
            </h2>
            <div className="text-sm text-purple-400 font-medium text-right">
                Sort: {currentPrimarySort.label} 
                {currentSecondarySort.id !== 'none' && ` / ${currentSecondarySort.label}`}
            </div>
          </div>
          
          <div className="space-y-4">
            {filteredAndSortedData.length > 0 ? (
              filteredAndSortedData.map((channel, index) => (
                <ChannelCard key={channel.id} channel={channel} index={index} />
              ))
            ) : (
              <div className="text-center p-8 bg-gray-700 rounded-lg text-gray-300">
                No channels found matching the complex criteria set above. Try resetting some filters!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;