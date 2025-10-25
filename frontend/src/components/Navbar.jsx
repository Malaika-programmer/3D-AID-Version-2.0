import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2, Home, LayoutDashboard, Info, Mail } from 'lucide-react';

export const Navbar = () => {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur-lg border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <Building2 className="w-8 h-8 text-amber-500 transition-transform group-hover:scale-110" />
            <span className="text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              3D-AID
            </span>
          </Link>
          
          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            <NavLink to="/" icon={Home} label="Home" active={isActive('/')} />
            <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" active={isActive('/dashboard')} />
            <NavLink to="/about" icon={Info} label="About" active={isActive('/about')} />
            <NavLink to="/contact" icon={Mail} label="Contact" active={isActive('/contact')} />
          </div>
          
          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, icon: Icon, label, active }) => (
  <Link
    to={to}
    data-testid={`nav-${label.toLowerCase()}`}
    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
      active
        ? 'bg-amber-500/20 text-amber-500'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <Icon className="w-4 h-4" />
    <span className="font-medium">{label}</span>
  </Link>
);