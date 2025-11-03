function DetailsApp() {
  try {
    const [content, setContent] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id');
      const type = params.get('type');
      
      if (id && type) {
        loadDetails(id, type);
      }
    }, []);

    const loadDetails = async (id, type) => {
      setLoading(true);
      try {
        if (type === 'movie' || type === 'tv') {
          const data = await fetchTMDb(`/${type}/${id}`);
          setContent({
            title: data.title || data.name,
            poster: `https://image.tmdb.org/t/p/w500${data.poster_path}`,
            backdrop: `https://image.tmdb.org/t/p/original${data.backdrop_path}`,
            year: (data.release_date || data.first_air_date || '').split('-')[0],
            rating: data.vote_average?.toFixed(1),
            overview: data.overview,
            genres: data.genres?.map(g => g.name).join(', '),
            runtime: data.runtime || data.episode_run_time?.[0],
            type: type
          });
        }
      } catch (error) {
        console.error('Error loading details:', error);
      }
      setLoading(false);
    };

    if (loading) {
      return <Loader />;
    }

    if (!content) {
      return (
        <div className="min-h-screen">
          <Header />
          <div className="container mx-auto px-4 py-16 text-center">
            <h1 className="text-2xl font-bold">Content not found</h1>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen">
        <Header />
        <div className="relative h-96 overflow-hidden">
          <img src={content.backdrop} alt={content.title} className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-dark)] to-transparent"></div>
        </div>
        
        <div className="container mx-auto px-4 -mt-32 relative z-10">
          <div className="flex flex-col md:flex-row gap-8">
            <img src={content.poster} alt={content.title} className="w-64 rounded-xl shadow-2xl" />
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2">{content.title}</h1>
              <div className="flex items-center space-x-4 text-gray-400 mb-4">
                <span>{content.year}</span>
                <span>•</span>
                <div className="flex items-center space-x-1">
                  <div className="icon-star text-base text-yellow-500"></div>
                  <span>{content.rating}</span>
                </div>
                {content.runtime && <><span>•</span><span>{content.runtime} min</span></>}
              </div>
              <div className="mb-4">
                <span className="text-gray-400">Genres: </span>
                <span>{content.genres}</span>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">{content.overview}</p>
              <button className="btn-primary">Watch Trailer</button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('DetailsApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<DetailsApp />);