import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../services/userService';

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  // Auth
  const { user, logoutUser } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logoutUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen h-screen bg-slate-950 flex flex-col">

      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 sticky top-0">

        <div className="flex items-center">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
          >
            ☰
          </button>
          <Link to="/" className="text-xl font-bold tracking-wider text-teal-400">
            <span className="px-3 hidden min-[287px]:inline">ECOMM</span>
            <span className="px-3 min-[287px]:hidden">E</span>
          </Link>
        </div>

        <div className="hidden min-[350px]:inline flex-1 max-w-xl mx-4">
          <input 
              type="text" 
              placeholder="Search products or posts..." 
              className="w-full h-10 rounded-lg bg-slate-800 border border-slate-700 px-4 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-teal-500"
            />
        </div>

        <div className="flex items-center gap-6">
          <button className="hidden min-[217px]:inline p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors relative">
            🛒 <span className="absolute top-0 right-0 bg-teal-500 text-[10px] font-bold px-1.5 rounded-full">0</span>
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 hover:border-teal-500 flex items-center justify-center transition-colors"
              >
                {user.avatarUrl ? (
                  <img 
                    src={getAvatarUrl(user.avatarUrl)} 
                    alt=""
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span className="text-sm font-bold text-teal-400 uppercase">
                    {user.username?.charAt(0)}
                  </span>
                )}
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-slate-900 border border-slate-800 rounded-lg py-1">

                  <div className="px-4 py-2">
                    <span className="block text-sm font-semibold text-slate-200 truncate">
                      {user.username}
                    </span>
                  </div>

                  <div className="border-t border-slate-800 my-1"></div>

                  <Link 
                    to="/profile" 
                    onClick={() => setIsUserMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-teal-400 transition-colors"
                  >
                    Personal Account
                  </Link>

                  <div className="border-t border-slate-800 my-1"></div>

                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-slate-800 transition-colors"
                  >
                    Log Out
                  </button>

                </div>
              )}
            </div>
          ) : (
            <button 
              onClick={() => navigate('/login')}
              className="px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-teal-500 hover:text-slate-500 text-slate-100 transition-colors"
            >
              Login
            </button>
          )}
        </div>

      </header>

      <div className="flex flex-1 h-[calc(100vh-4rem)]">

        <aside className={`bg-slate-900 flex flex-col border-r border-slate-800 overflow-hidden ${isSidebarOpen ? 'w-50 min-w-13' : 'w-0'}`}>

          <nav className="flex-1 p-4 space-y-2">
            <Link to="/" className="flex gap-3 px-1 py-2.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-teal-400 transition-all">
              <span>🏠</span> 
              <span className="truncate">Main</span>
            </Link>
            <Link to="/wall" className="flex gap-3 px-1 py-2.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-teal-400 transition-all">
              <span>📝</span> 
              <span className="truncate">Wall</span>
            </Link>
            <Link to="/catalog" className="flex gap-3 px-1 py-2.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-teal-400 transition-all">
              <span>📦</span> 
              <span className="truncate">Catalog</span>
            </Link>
          </nav>

          <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
            © 2026 Ecomm App
          </div>

        </aside>

        <main className="overflow-y-auto p-6 mx-auto">

            <Outlet />
            
        </main>

      </div>

    </div>
  );
}