import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Building as BuildingIcon, Users, Briefcase, DoorOpen, Sparkles } from 'lucide-react';
import type { SearchableItem } from '../types/campus';
import { SEARCH_INDEX } from '../data/campusData';

interface SearchBarProps {
  onSelectResult: (item: SearchableItem) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectResult,
  selectedCategory,
  onSelectCategory,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'section', label: 'Sections', icon: Users },
    { id: 'office', label: 'Offices', icon: Briefcase },
    { id: 'room', label: 'Rooms', icon: DoorOpen },
    { id: 'facility', label: 'Facilities', icon: BuildingIcon },
  ];

  // Filter items based on query and category
  const filteredResults = SEARCH_INDEX.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;
    const matchesQuery =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'section':
        return <Users className="w-4 h-4 text-[#277A5B]" />;
      case 'office':
        return <Briefcase className="w-4 h-4 text-[#17324D]" />;
      case 'room':
        return <DoorOpen className="w-4 h-4 text-[#2878D0]" />;
      case 'facility':
      default:
        return <BuildingIcon className="w-4 h-4 text-[#F2B544]" />;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full z-20">
      {/* Search Input Box */}
      <div className="bg-white rounded-xl shadow-lg border border-[#DCE3E7] flex items-center px-3.5 h-12 transition-all focus-within:ring-2 focus-within:ring-[#17324D]/20 focus-within:border-[#17324D]">
        <Search className="w-4 h-4 text-[#617184] mr-2.5 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search student, section, classroom, or office"
          className="w-full bg-transparent text-sm text-[#17324D] placeholder-[#617184] outline-none"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="p-1 text-[#617184] hover:text-[#17324D]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Chips Bar */}
      <div className="flex gap-1.5 overflow-x-auto py-2 no-scrollbar">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                setIsOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-[#17324D] text-white border-[#17324D] shadow-sm'
                  : 'bg-white/95 text-[#617184] border-[#DCE3E7] hover:border-[#617184]'
              }`}
            >
              {Icon && <Icon className="w-3 h-3" />}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute top-[88px] left-0 right-0 bg-white rounded-2xl shadow-2xl border border-[#DCE3E7] max-h-96 overflow-y-auto p-2">
          {filteredResults.length > 0 ? (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#617184]">
                Results ({filteredResults.length})
              </div>
              {filteredResults.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectResult(item);
                    setIsOpen(false);
                    setQuery(item.title);
                  }}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F6F8F7] cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#F6F8F7] border border-[#DCE3E7] flex items-center justify-center shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#17324D] truncate">
                        {item.title}
                      </span>
                      {item.title === 'Yakan' && (
                        <span className="bg-[#F2B544]/20 text-[#966304] text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> Example
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#617184] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-[#C84B4B]/10 text-[#C84B4B] flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#17324D] mb-1">
                No matching destinations found
              </h4>
              <p className="text-xs text-[#617184] max-w-xs mx-auto mb-4">
                We couldn't find anything matching "{query}". Try checking spelling or search by room number.
              </p>
              <div className="text-left bg-[#F6F8F7] rounded-xl p-3 border border-[#DCE3E7]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#617184] mb-2">
                  Popular Searches
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Yakan', 'Badjao', "Principal's Office", 'ICT Lab 1', 'Library'].map(
                    (tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setQuery(tag);
                        }}
                        className="text-xs bg-white border border-[#DCE3E7] px-2.5 py-1 rounded-lg text-[#17324D] font-medium hover:border-[#277A5B]"
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
