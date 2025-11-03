function AdminApp() {
  try {
    const [apiKeys, setApiKeys] = React.useState({
      tmdb: '47568030a3b2a2199c6506353dce636e',
      cohere: 'HDMKsnTOvSuboy53CH5ZNhspJxIdX0J34PvWOcj0',
      gemini: 'AIzaSyA7lcRE3rwzOeqzDIc0qz20NrkO7lS-oPc',
      anilistClientId: '31861',
      anilistSecret: 'AxbcoGRMcHjRTDE8GFIqpuQUehmxve39S0Qpmnph'
    });

    const handleUpdate = (key, value) => {
      setApiKeys({ ...apiKeys, [key]: value });
    };

    const handleSave = () => {
      alert('API keys updated successfully! (Note: This is a demo - keys are stored in utils/api.js)');
    };

    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
          
          <div className="grid gap-6 max-w-4xl">
            <div className="bg-[var(--bg-card)] rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <div className="icon-key text-xl text-[var(--secondary-color)] mr-2"></div>
                API Configuration
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">TMDb API Key</label>
                  <input
                    type="text"
                    value={apiKeys.tmdb}
                    onChange={(e) => handleUpdate('tmdb', e.target.value)}
                    className="w-full px-4 py-2 bg-[var(--bg-dark)] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Cohere API Key</label>
                  <input
                    type="text"
                    value={apiKeys.cohere}
                    onChange={(e) => handleUpdate('cohere', e.target.value)}
                    className="w-full px-4 py-2 bg-[var(--bg-dark)] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Gemini API Key</label>
                  <input
                    type="text"
                    value={apiKeys.gemini}
                    onChange={(e) => handleUpdate('gemini', e.target.value)}
                    className="w-full px-4 py-2 bg-[var(--bg-dark)] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">AniList Client ID</label>
                    <input
                      type="text"
                      value={apiKeys.anilistClientId}
                      onChange={(e) => handleUpdate('anilistClientId', e.target.value)}
                      className="w-full px-4 py-2 bg-[var(--bg-dark)] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">AniList Secret</label>
                    <input
                      type="text"
                      value={apiKeys.anilistSecret}
                      onChange={(e) => handleUpdate('anilistSecret', e.target.value)}
                      className="w-full px-4 py-2 bg-[var(--bg-dark)] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                    />
                  </div>
                </div>
              </div>
              
              <button onClick={handleSave} className="btn-primary mt-6">
                Save Changes
              </button>
            </div>
            
            <div className="bg-[var(--bg-card)] rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <div className="icon-activity text-xl text-green-500 mr-2"></div>
                API Status
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span>TMDb API</span>
                  <span className="text-green-500">● Active</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>AniList GraphQL</span>
                  <span className="text-green-500">● Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('AdminApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AdminApp />);