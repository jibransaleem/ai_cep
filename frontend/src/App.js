import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import HillClimbingView from './views/HillClimbingView';
import CSPBacktrackingView from './views/CSPBacktrackingView';
import CSPEnhancedView from './views/CSPEnhancedView';
import ComparisonView from './views/ComparisonView';
import { Crown, Mountain, GitBranch, Zap, Trophy } from 'lucide-react';

const Navigation = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Hill Climbing', icon: Mountain, color: 'from-indigo-600 via-purple-600 to-pink-600' },
    { path: '/csp-backtracking', label: 'CSP Backtracking', icon: GitBranch, color: 'from-emerald-600 via-teal-600 to-cyan-600' },
    { path: '/csp-enhanced', label: 'Enhanced CSP', icon: Zap, color: 'from-violet-600 via-fuchsia-600 to-rose-600' },
    { path: '/comparison', label: 'Comparison', icon: Trophy, color: 'from-amber-600 via-orange-600 to-red-600' },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl hover:scale-105 transition-transform">
            <Crown className="w-8 h-8 text-indigo-600" />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              8-Queens Solver
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                    ${
                      isActive
                        ? `bg-gradient-to-r ${item.color} text-white shadow-md`
                        : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

function App() {
  return (
    <div className="App min-h-screen bg-gray-50">
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<HillClimbingView />} />
          <Route path="/csp-backtracking" element={<CSPBacktrackingView />} />
          <Route path="/csp-enhanced" element={<CSPEnhancedView />} />
          <Route path="/comparison" element={<ComparisonView />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;