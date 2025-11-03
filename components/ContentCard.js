function ContentCard({ item }) {
  try {
    const getImageUrl = () => {
      if (item.poster) return item.poster;
      if (item.image) return item.image;
      return 'https://via.placeholder.com/300x450/1a1a1a/9d5cff?text=No+Image';
    };

    const getBadgeColor = () => {
      const colors = {
        movie: 'bg-blue-600',
        tv: 'bg-green-600',
        anime: 'bg-purple-600',
        manga: 'bg-pink-600'
      };
      return colors[item.type] || 'bg-gray-600';
    };

    return (
      <div 
        className="card-hover cursor-pointer" 
        data-name="content-card" 
        data-file="components/ContentCard.js"
        onClick={() => window.location.href = `details.html?id=${item.id}&type=${item.type}`}
      >
        <div className="relative rounded-xl overflow-hidden bg-[var(--bg-card)]">
          <img 
            src={getImageUrl()} 
            alt={item.title}
            className="w-full h-80 object-cover"
            loading="lazy"
          />
          <div className="absolute top-2 right-2">
            <span className={`${getBadgeColor()} text-xs px-2 py-1 rounded-full uppercase`}>
              {item.type}
            </span>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-1 truncate">{item.title}</h3>
            <div className="flex items-center justify-between text-sm text-gray-400">
              <span>{item.year}</span>
              <div className="flex items-center space-x-1">
                <div className="icon-star text-base text-yellow-500"></div>
                <span>{item.rating || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ContentCard component error:', error);
    return null;
  }
}