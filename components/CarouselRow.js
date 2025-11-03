function CarouselRow({ title, items }) {
  try {
    const scrollRef = React.useRef(null);

    const scroll = (direction) => {
      if (scrollRef.current) {
        const scrollAmount = direction === 'left' ? -400 : 400;
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    };

    if (!items || items.length === 0) {
      return null;
    }

    return (
      <div className="relative" data-name="carousel-row" data-file="components/CarouselRow.js">
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        
        <div className="relative group">
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black bg-opacity-50 hover:bg-opacity-80 p-3 rounded-full opacity-0 group-hover:opacity-100 transition"
          >
            <div className="icon-chevron-left text-xl text-white"></div>
          </button>

          <div
            ref={scrollRef}
            className="flex space-x-4 overflow-x-auto scrollbar-hide"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {items.map((item, index) => (
              <div key={index} className="flex-shrink-0 w-64">
                <ContentCard item={item} />
              </div>
            ))}
          </div>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black bg-opacity-50 hover:bg-opacity-80 p-3 rounded-full opacity-0 group-hover:opacity-100 transition"
          >
            <div className="icon-chevron-right text-xl text-white"></div>
          </button>
        </div>
      </div>
    );
  } catch (error) {
    console.error('CarouselRow component error:', error);
    return null;
  }
}