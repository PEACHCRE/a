import React, { useState } from 'react';
import { Search, Sparkles, MessageCircle, Globe, Filter, X, Check, Star } from 'lucide-react';
import BenefitCard from './components/BenefitCard';
import CategoryFilter from './components/CategoryFilter';
import ChatAssistant from './components/ChatAssistant';
import FilterPanel from './components/FilterPanel';
import { MOCK_BENEFITS, UI_TEXT } from './constants';
import { Benefit, BenefitCategory, Language, FilterState } from './types';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [selectedCategory, setSelectedCategory] = useState<BenefitCategory>(BenefitCategory.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<Benefit | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    age: '',
    gender: 'All',
    incomeQuintile: '',
    region: '',
  });

  const ui = UI_TEXT[language];

  // Filtering Logic
  const filteredBenefits = MOCK_BENEFITS.filter((benefit) => {
    // 1. Category Match
    const matchesCategory = selectedCategory === BenefitCategory.ALL || benefit.category === selectedCategory;
    
    // 2. Search Match
    const title = language === 'ko' ? (benefit.titleKo || benefit.title) : benefit.title;
    const desc = language === 'ko' ? (benefit.descriptionKo || benefit.description) : benefit.description;
    const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          benefit.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    // 3. Detailed Filters
    let matchesConditions = true;

    // Region Filter (Shows benefit if it matches Region OR is Nationwide)
    if (filters.region && filters.region !== 'Nationwide') {
      const benefitRegion = benefit.region || 'Nationwide';
      if (benefitRegion !== 'Nationwide' && benefitRegion !== filters.region) {
        matchesConditions = false;
      }
    } else if (filters.region === 'Nationwide') {
       const benefitRegion = benefit.region || 'Nationwide';
       if (benefitRegion !== 'Nationwide') {
         matchesConditions = false;
       }
    }

    // Age Filter
    if (filters.age) {
      const userAge = parseInt(filters.age, 10);
      if (!isNaN(userAge) && benefit.conditions) {
        if (benefit.conditions.minAge && userAge < benefit.conditions.minAge) matchesConditions = false;
        if (benefit.conditions.maxAge && userAge > benefit.conditions.maxAge) matchesConditions = false;
      }
    }

    // Gender Filter
    if (filters.gender !== 'All' && benefit.conditions?.gender) {
      if (benefit.conditions.gender !== 'All' && benefit.conditions.gender !== filters.gender) {
        matchesConditions = false;
      }
    }

    // Income Filter
    if (filters.incomeQuintile && benefit.conditions?.incomeQuintile) {
      const userQuintile = parseInt(filters.incomeQuintile, 10);
      if (!isNaN(userQuintile) && userQuintile > benefit.conditions.incomeQuintile) {
        matchesConditions = false;
      }
    }

    return matchesCategory && matchesSearch && matchesConditions;
  });

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ko' : 'en');
  };

  const handleApply = (url?: string) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              Y
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">YouthKR Connect</span>
          </div>
          
          <div className="hidden md:flex items-center gap-4">
             <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors font-medium text-sm border border-transparent hover:border-primary-100"
            >
              <Globe size={18} />
              {language === 'en' ? '한국어' : 'English'}
            </button>
            <button 
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-full text-sm font-semibold hover:bg-primary-100 transition-colors"
            >
              <Sparkles size={16} />
              {ui.askAi}
            </button>
          </div>
          
          {/* Mobile Language Toggle */}
          <div className="md:hidden flex items-center gap-2">
             <button 
              onClick={toggleLanguage}
              className="p-2 text-slate-600 hover:text-primary-600"
            >
              <Globe size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 py-8 md:py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-4 md:mb-6 tracking-tight break-keep">
            {ui.heroTitle} <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">
              {ui.heroSubtitle}
            </span>
          </h1>
          <p className="text-base md:text-lg text-slate-600 mb-8 md:mb-10 max-w-2xl mx-auto break-keep">
            {ui.heroDesc}
          </p>

          <div className="relative max-w-xl mx-auto flex gap-2 md:gap-3">
            <div className="relative flex-1">
              <input 
                type="text" 
                placeholder={ui.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 md:pl-12 pr-4 py-3 md:py-4 rounded-xl md:rounded-2xl border border-slate-200 shadow-sm focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all text-base md:text-lg"
              />
              <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 md:px-5 rounded-xl md:rounded-2xl border transition-all flex items-center justify-center ${showFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              <Filter size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        
        {/* Filters */}
        <div className="mb-8 md:mb-10 space-y-6">
          <CategoryFilter 
            selectedCategory={selectedCategory} 
            onSelectCategory={setSelectedCategory}
            language={language}
          />
          
          {showFilters && (
            <FilterPanel 
              filters={filters}
              onChange={setFilters}
              language={language}
              onClear={() => setFilters({ age: '', gender: 'All', incomeQuintile: '', region: '' })}
            />
          )}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredBenefits.length > 0 ? (
            filteredBenefits.map((benefit) => (
              <BenefitCard 
                key={benefit.id} 
                benefit={benefit} 
                onClick={() => setSelectedBenefit(benefit)}
                language={language}
              />
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                <Search size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">{ui.noResults}</h3>
              <p className="text-slate-500">{ui.noResultsDesc}</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4">&copy; 2024 YouthKR Connect. {ui.footerDisclaimer}</p>
          <p className="text-sm text-slate-600">{ui.aiPowered}</p>
        </div>
      </footer>

      {/* Floating Chat Button (Mobile) */}
      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 md:hidden w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg shadow-primary-600/30 flex items-center justify-center z-40 hover:scale-105 transition-transform"
      >
        <MessageCircle size={24} />
      </button>

      {/* Chat Component */}
      {isChatOpen && (
        <ChatAssistant 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
          language={language}
        />
      )}

      {/* Detail Modal */}
      {selectedBenefit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className={`bg-white rounded-t-3xl sm:rounded-3xl w-full max-h-[90vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-200 flex flex-col md:flex-row overflow-hidden relative ${
              selectedBenefit.comparisonData ? 'max-w-6xl' : 'max-w-2xl'
            }`}
          >
            {/* Close Button (Absolute for both layouts) */}
            <button 
              onClick={() => setSelectedBenefit(null)}
              className="absolute top-4 right-4 p-2 bg-black/10 hover:bg-black/20 text-slate-700 rounded-full backdrop-blur-md transition-colors z-20"
            >
              <X size={20} />
            </button>

            {/* CONDITIONAL LAYOUT: Comparison View vs Standard View */}
            {selectedBenefit.comparisonData ? (
              // --- COMPARISON VIEW ---
              <div className="w-full flex flex-col h-full">
                <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-200">
                  <div className="max-w-3xl">
                     <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-bold rounded-full mb-3 inline-block">
                        {selectedBenefit.category}
                      </span>
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
                       {language === 'ko' ? (selectedBenefit.titleKo || selectedBenefit.title) : selectedBenefit.title}
                    </h2>
                    <p className="text-slate-600">
                       {language === 'ko' ? (selectedBenefit.descriptionKo || selectedBenefit.description) : selectedBenefit.description}
                    </p>
                  </div>
                </div>
                
                <div className="p-6 md:p-8 overflow-y-auto bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {selectedBenefit.comparisonData.map((item, idx) => (
                      <div key={idx} className={`rounded-2xl border-2 p-6 flex flex-col relative overflow-hidden transition-all hover:shadow-lg ${item.themeColor.replace('text', 'border').replace('bg', 'bg-opacity-10')}`}>
                        {/* Special Bonus Badge */}
                        <div className="absolute top-0 left-0 w-full bg-gradient-to-r from-transparent via-white/50 to-transparent h-1"></div>
                        
                        <div className="mb-6">
                          <h3 className={`text-lg font-bold mb-1 ${item.themeColor.split(' ')[2]}`}>
                            {language === 'ko' ? item.providerKo : item.provider}
                          </h3>
                          <p className="text-sm font-medium opacity-80">
                            {language === 'ko' ? item.summaryKo : item.summary}
                          </p>
                        </div>

                        {/* Special Bonus Appeal */}
                        <div className={`mb-6 p-4 rounded-xl ${item.themeColor.split(' ')[0]} bg-opacity-30`}>
                           <div className="flex items-center gap-2 mb-2 font-bold text-sm uppercase tracking-wide opacity-70">
                             <Star size={14} fill="currentColor" /> Special Bonus
                           </div>
                           <p className="text-sm font-semibold leading-relaxed">
                             "{language === 'ko' ? item.specialBonusKo : item.specialBonus}"
                           </p>
                        </div>

                        <ul className="space-y-3 mb-6 flex-1">
                          {(language === 'ko' ? item.benefitsKo : item.benefits).map((benefit, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2 text-sm text-slate-700">
                              <Check size={16} className={`mt-0.5 flex-shrink-0 ${item.themeColor.split(' ')[2]}`} />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>

                        <button 
                          onClick={() => handleApply(selectedBenefit.link)}
                          className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${item.themeColor.split(' ')[0]} ${item.themeColor.split(' ')[2]} hover:brightness-95`}
                        >
                          {ui.applyNow}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // --- STANDARD VIEW ---
              <>
                {/* Image Side (Desktop) / Top (Mobile) */}
                <div className="relative h-48 md:h-auto md:w-2/5 flex-shrink-0">
                  <img 
                    src={selectedBenefit.imageUrl} 
                    alt={language === 'ko' ? (selectedBenefit.titleKo || selectedBenefit.title) : selectedBenefit.title} 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:hidden"></div>
                </div>
                
                {/* Content Side */}
                <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-white">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">
                      {selectedBenefit.category}
                    </span>
                    {/* Region Tag */}
                    {selectedBenefit.region && selectedBenefit.region !== 'Nationwide' && (
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100">
                        {selectedBenefit.region}
                      </span>
                    )}
                    {selectedBenefit.isOfficial && (
                      <span className="text-green-600 text-xs font-semibold flex items-center gap-1">
                        <Check size={14} />
                        {ui.official}
                      </span>
                    )}
                  </div>
                  
                  <h2 className="text-2xl font-bold text-slate-900 mb-3 leading-tight">
                    {language === 'ko' ? (selectedBenefit.titleKo || selectedBenefit.title) : selectedBenefit.title}
                  </h2>
                  
                  {/* Main Description */}
                  <div className="prose prose-sm text-slate-600 mb-6 leading-relaxed">
                    <p>
                      {language === 'ko' ? (selectedBenefit.descriptionKo || selectedBenefit.description) : selectedBenefit.description}
                    </p>
                  </div>

                  {/* Explicit Conditions Box */}
                  {selectedBenefit.conditions && (
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-6">
                      <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                        {ui.eligibilityNotice}
                      </h3>
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                        {selectedBenefit.conditions.incomeQuintile && (
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-slate-400 text-xs block">{ui.filters.income}</span>
                            <span className="font-medium text-slate-700">
                              {language === 'ko' ? `${selectedBenefit.conditions.incomeQuintile}분위 이하` : `Quintile ${selectedBenefit.conditions.incomeQuintile} or below`}
                            </span>
                          </div>
                        )}
                        {(selectedBenefit.conditions.minAge || selectedBenefit.conditions.maxAge) && (
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-slate-400 text-xs block">{ui.filters.age}</span>
                            <span className="font-medium text-slate-700">
                              {selectedBenefit.conditions.minAge ? `${selectedBenefit.conditions.minAge}` : '0'} 
                              ~ 
                              {selectedBenefit.conditions.maxAge ? `${selectedBenefit.conditions.maxAge}` : ''}
                            </span>
                          </div>
                        )}
                        {selectedBenefit.conditions.gender && selectedBenefit.conditions.gender !== 'All' && (
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-slate-400 text-xs block">{ui.filters.gender}</span>
                            <span className="font-medium text-slate-700">
                              {selectedBenefit.conditions.gender === 'Male' ? (language === 'ko' ? '남성' : 'Male') : (language === 'ko' ? '여성' : 'Female')} Only
                            </span>
                          </div>
                        )}
                        {selectedBenefit.conditions.gpa && (
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-slate-400 text-xs block">Min GPA</span>
                            <span className="font-medium text-slate-700">
                              {selectedBenefit.conditions.gpa} / 4.5
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 mb-8">
                    <h3 className="font-bold text-slate-900 text-sm">{ui.eligibilityTags}</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBenefit.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-medium shadow-sm">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => handleApply(selectedBenefit.link)}
                    className="w-full py-3.5 bg-primary-600 text-white rounded-xl font-bold text-base hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200 flex items-center justify-center gap-2 mt-auto"
                  >
                    {ui.applyNow} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;