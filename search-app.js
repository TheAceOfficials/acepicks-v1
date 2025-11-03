function SearchApp() {
  try {
    const [results, setResults] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [query, setQuery] = React.useState('');

    React.useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q') || '';
      const category = params.get('category') || 'all';
      const engine = params.get('engine') || 'cohere';
      
      setQuery(q);
      performSearch(q, category, engine);
    }, []);

    const performSearch = async (q, category, engine) => {
      setLoading(true);
      try {
        console.log(`[Frontend] Calling API: q="${q}", category="${category}", engine="${engine}"`);
        
        const response = await handleSearchRequest(q, category, engine);
        
        console.log('[Frontend] API response:', response);
        
        const searchResults = response.results || response.aiResults || [];
        
        console.log(`[Frontend] Found ${searchResults.length} results`);
        setResults(searchResults.filter(item => item.poster));
      } catch (error) {
        console.error('[Frontend] Search error:', error);
        setResults([]);
      }
      setLoading(false);
    };

    if (loading) {
      return <Loader />;
    }

    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">Search Results</h1>
          <p className="text-gray-400 mb-8">Found {results.length} results for "{query}"</p>
          
          {results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {results.map((item, index) => (
                <ContentCard key={index} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="icon-search text-6xl text-gray-600 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold mb-2">No results found</h2>
              <p className="text-gray-400">Try searching with different keywords</p>
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('SearchApp component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<SearchApp />);
