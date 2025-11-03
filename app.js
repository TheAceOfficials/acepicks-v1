class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-gray-400 mb-4">We're sorry, but something unexpected happened.</p>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  try {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedCategory, setSelectedCategory] = React.useState('all');
    const [selectedEngine, setSelectedEngine] = React.useState('cohere');
    const [featuredPicks, setFeaturedPicks] = React.useState([]);
    const [trendingMovies, setTrendingMovies] = React.useState([]);
    const [popularShows, setPopularShows] = React.useState([]);
    const [topAnime, setTopAnime] = React.useState([]);
    const [bestManga, setBestManga] = React.useState([]);
    const [surpriseMe, setSurpriseMe] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
      loadContent();
    }, []);

    const loadContent = async () => {
      setLoading(true);
      try {
        const [featured, movies, shows, anime, manga, random] = await Promise.all([
          fetchFeaturedPicks(),
          fetchTrending('movie'),
          fetchTrending('tv'),
          fetchTrending('anime'),
          fetchTrending('manga'),
          fetchRandom()
        ]);
        
        setFeaturedPicks(featured);
        setTrendingMovies(movies);
        setPopularShows(shows);
        setTopAnime(anime);
        setBestManga(manga);
        setSurpriseMe(random);
      } catch (error) {
        console.error('Error loading content:', error);
      }
      setLoading(false);
    };

    const handleSearch = (query) => {
      if (query.trim()) {
        window.location.href = `search.html?q=${encodeURIComponent(query)}&category=${selectedCategory}&engine=${selectedEngine}`;
      }
    };

    if (loading) {
      return <Loader />;
    }

    return (
      <div className="min-h-screen" data-name="app" data-file="app.js">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <SearchBar 
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedEngine={selectedEngine}
            onEngineChange={setSelectedEngine}
          />

          <div className="mt-12 space-y-12">
            <CarouselRow title="🎬 Featured Picks" items={featuredPicks} />
            <CarouselRow title="🔥 Trending Movies" items={trendingMovies} />
            <CarouselRow title="📺 Popular TV Shows" items={popularShows} />
            <CarouselRow title="🍜 Top Anime" items={topAnime} />
            <CarouselRow title="📚 Best Manga" items={bestManga} />
            <CarouselRow title="🎲 Surprise Me" items={surpriseMe} />
          </div>

          <footer className="text-center py-8 mt-16 text-gray-400">
            <p>Made with ❤️ by Ace © 2025</p>
          </footer>
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);