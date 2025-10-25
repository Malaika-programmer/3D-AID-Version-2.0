import React from 'react';
import { Building2, Github, Twitter, Linkedin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Building2 className="w-8 h-8 text-amber-500" />
              <span className="text-xl font-bold text-white">3D-AID</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              AI-Powered Building Design & Customization Platform. Transform your architectural vision into reality with intelligent 3D modeling and automated floor planning.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-slate-400 hover:text-amber-500 transition-colors">Home</a></li>
              <li><a href="/dashboard" className="text-slate-400 hover:text-amber-500 transition-colors">Dashboard</a></li>
              <li><a href="/about" className="text-slate-400 hover:text-amber-500 transition-colors">About</a></li>
              <li><a href="/contact" className="text-slate-400 hover:text-amber-500 transition-colors">Contact</a></li>
            </ul>
          </div>
          
          {/* Connect */}
          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <div className="flex space-x-3">
              <SocialIcon icon={Github} />
              <SocialIcon icon={Twitter} />
              <SocialIcon icon={Linkedin} />
            </div>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-slate-800 text-center text-slate-400 text-sm">
          <p>&copy; {new Date().getFullYear()} 3D-AID. All rights reserved. Built with AI & Innovation.</p>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon = ({ icon: Icon }) => (
  <a
    href="#"
    className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:bg-amber-500 hover:text-white transition-all"
  >
    <Icon className="w-5 h-5" />
  </a>
);