
export default function Header({ siteName, logoUrl, roomUrl }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {logoUrl ? (<img src={logoUrl} alt={siteName} className="w-10 h-10 object-contain" />) : (<div className="w-10 h-10 bg-white rounded" />)}
          <div>
            <h1 className="text-xl font-bold">{siteName || 'NextArc Studio'}</h1>
            <p className="text-xs text-slate-400">Where athletes and creators connect</p>
          </div>
        </div>
        {roomUrl && (
          <a href={roomUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.3 4.4A19.8 19.8 0 0 0 16.6 3c-.2.37-.43.87-.6 1.26a18.3 18.3 0 0 0-4.94 0c-.16-.39-.39-.9-.59-1.26A19.7 19.7 0 0 0 6.15 4.37C3.46 8.05 2.7 11.59 3.01 15.08A19.9 19.9 0 0 0 7.53 17.3c.29-.4.55-.83.78-1.28-.42-.16-.83-.35-1.23-.56.1-.08.21-.16.31-.24 2.38 1.11 5.02 1.11 7.39 0 .1.08.2.16.31.24-.4.21-.82.4-1.24.56.23.45.49.88.78 1.28a19.7 19.7 0 0 0 4.52-2.22c.37-3.96-.63-7.47-2.85-10.42Z"></path>
            </svg>
            Join Room
          </a>
        )}
      </div>
    </header>
  );
}
