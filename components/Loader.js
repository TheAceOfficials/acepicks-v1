function Loader() {
  try {
    return (
      <div className="min-h-screen flex items-center justify-center" data-name="loader" data-file="components/Loader.js">
        <div className="text-center">
          <h1 className="text-5xl font-bold gradient-text mb-4 animate-pulse">AcePicks</h1>
          <div className="w-48 h-1 bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] glow mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading amazing content...</p>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Loader component error:', error);
    return null;
  }
}