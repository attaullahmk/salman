import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import Navigation from './Navigation';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm z-50 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-primary-500">
            Dost Muhammad
          </Link>
          
          <div className="flex items-center space-x-4">
            {/* Desktop Navigation */}
            <Navigation />
            
            {/* Admin Link for Desktop */}
            {/* <Link
              to="/admin"
              className="hidden md:inline text-sm text-gray-600 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-400"
            >
              Admin
            </Link> */}

            <ThemeToggle />

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700 dark:text-slate-300 p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-3 space-y-2 pb-3 border-t border-gray-200 dark:border-slate-700 pt-3">
            <Navigation mobile onLinkClick={() => setIsMenuOpen(false)} />
            {/* <Link
              to="/admin"
              className="block py-2 px-3 rounded-lg text-gray-700 dark:text-slate-300 hover:text-primary-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Admin
            </Link> */}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Header;