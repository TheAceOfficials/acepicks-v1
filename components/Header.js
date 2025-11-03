function Header() {
  try {
    return (
      <header className="py-6 px-4 border-b border-gray-800" data-name="header" data-file="components/Header.js">
        <div className="container mx-auto flex items-center justify-between">
          <a href="index.html" className="flex items-center space-x-2">
            <h1 className="text-3xl font-bold gradient-text">AcePicks</h1>
            <div className="w-12 h-1 bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] glow"></div>
          </a>
          
          <nav className="flex items-center space-x-6">
            <a href="index.html" className="text-gray-300 hover:text-white transition">Home</a>
            <a href="admin.html" className="text-gray-300 hover:text-white transition">Admin</a>
          </nav>
        </div>
      </header>
    );
  } catch (error) {
    console.error('Header component error:', error);
    return null;
  }
}