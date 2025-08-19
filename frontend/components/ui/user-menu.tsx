'use client';

import { useState, useRef, useEffect } from 'react';
import { User } from '@/hooks/use-auth';
import { 
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';

interface UserMenuProps {
  user: User | null;
  onLogout: () => Promise<void>;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await onLogout();
      setIsOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-secondary-100 transition-colors duration-200"
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <UserCircleIcon className="w-8 h-8 text-secondary-600" />
        )}
        <span className="text-sm font-medium text-secondary-900 hidden sm:block">
          {user.name}
        </span>
        <ChevronDownIcon className="w-4 h-4 text-secondary-600" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-large border border-secondary-200 py-1 z-50">
          <div className="px-4 py-3 border-b border-secondary-200">
            <p className="text-sm font-medium text-secondary-900">{user.name}</p>
            <p className="text-xs text-secondary-600">{user.email}</p>
            {user.organization && (
              <p className="text-xs text-secondary-500 mt-1">
                {user.organization.name} • {user.organization.plan}
              </p>
            )}
          </div>
          
          <div className="py-1">
            <a
              href="/settings"
              className="flex items-center px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50 transition-colors duration-200"
              onClick={() => setIsOpen(false)}
            >
              <Cog6ToothIcon className="w-4 h-4 mr-3" />
              Settings
            </a>
            
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50 transition-colors duration-200"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 