function SearchBar({ value, onChange, onSearch, selectedCategory, onCategoryChange, selectedEngine, onEngineChange }) {
  try {
    const categories = [
      { id: 'all', label: 'All' },
      { id: 'movie', label: 'Movies' },
      { id: 'tv', label: 'TV Shows' },
      { id: 'anime', label: 'Anime' },
      { id: 'manga', label: 'Manga' }
    ];

    const handleKeyPress = (e) => {
      if (e.key === 'Enter') {
        onSearch(value);
      }
    };

    return (
      <div className="max-w-4xl mx-auto" data-name="search-bar" data-file="components/SearchBar.js">
        <div className="bg-[var(--bg-card)] rounded-2xl p-4 md:p-6 shadow-lg">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
            <div className="flex-1 relative">
              <div className="icon-search text-xl absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"></div>
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search for movies, shows, anime, manga..."
                className="w-full pl-12 pr-4 py-4 bg-[var(--bg-dark)] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
              />
            </div>
            <button onClick={() => onSearch(value)} className="btn-primary whitespace-nowrap">
              Search
            </button>
          </div>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`px-3 py-2 text-sm rounded-lg transition ${
                    selectedCategory === cat.id
                      ? 'bg-[var(--primary-color)] text-white'
                      : 'bg-[var(--bg-dark)] text-gray-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <EngineToggle selected={selectedEngine} onChange={onEngineChange} />
          </div>
          
          <p className="text-xs text-gray-500 mt-3 text-center">
            💡 Try natural queries like "fantasy anime like stranger things" or "romantic movies with time travel"
          </p>
        </div>
      </div>
    );
  } catch (error) {
    console.error('SearchBar component error:', error);
    return null;
  }
}