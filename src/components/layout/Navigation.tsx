import { Link, useLocation } from 'react-router-dom';
import { NAVIGATION } from '../../utils/constants';

interface NavigationProps {
  mobile?: boolean;
  onLinkClick?: () => void;
}

const Navigation = ({ mobile = false, onLinkClick }: NavigationProps) => {
  const location = useLocation();

  const baseStyles = mobile 
    ? 'flex flex-col space-y-2'
    : 'hidden md:flex space-x-6';

  const linkStyles = mobile
    ? 'block py-2 px-3 rounded-lg transition-colors'
    : 'px-2 py-1 rounded transition-colors';

  const activeStyles = 'text-primary-500 bg-primary-50 dark:bg-slate-800';
  const inactiveStyles = 'text-gray-700 dark:text-slate-300 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-gray-50 dark:hover:bg-slate-800';

  return (
    <nav className={baseStyles}>
      {NAVIGATION.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`${linkStyles} ${
              isActive ? activeStyles : inactiveStyles
            }`}
            onClick={onLinkClick}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default Navigation; 
