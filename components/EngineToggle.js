function EngineToggle({ selected, onChange }) {
  try {
    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3" data-name="engine-toggle" data-file="components/EngineToggle.js">
        <span className="text-sm text-gray-400 text-center sm:text-left">AI Engine:</span>
        <div className="flex bg-[var(--bg-dark)] rounded-lg p-1">
          <button
            onClick={() => onChange('cohere')}
            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm transition ${
              selected === 'cohere'
                ? 'bg-[var(--primary-color)] text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            AcePicks Engine
          </button>
          <button
            onClick={() => onChange('gemini')}
            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm transition ${
              selected === 'gemini'
                ? 'bg-[var(--primary-color)] text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            AcePicks Pro
          </button>
        </div>
      </div>
    );
  } catch (error) {
    console.error('EngineToggle component error:', error);
    return null;
  }
}