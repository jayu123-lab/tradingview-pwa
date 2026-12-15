import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Chart from './pages/Chart';
import Editor from './pages/Editor';
import Settings from './pages/Settings';
import StrategySimulator from './pages/StrategySimulator';
import About from './pages/About';

const navItems = [
  { path: '/', label: 'Inicio' },
  { path: '/graficos', label: 'Gráficos' },
  { path: '/editor', label: 'Editor Pine Script' },
  { path: '/estrategias', label: 'Simulador' },
  { path: '/config', label: 'Configuración' },
  { path: '/about', label: 'Acerca de' },
];

function Navigation() {
  const location = useLocation();
  return (
    <nav className="app-nav">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">TradingView PWA</Link>
        <div className="nav-links">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={'nav-link' + (location.pathname === item.path ? ' active' : '')}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <Link to="/graficos" className="btn-primary nav-cta">Iniciar</Link>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="app-footer">
      <p>TradingView Personal PWA - Versión 1.0.0 - Jayu Capital Labs</p>
      <div className="footer-links">
        <a href="https://github.com/jayu123-lab/tradingview-pwa" target="_blank" rel="noopener noreferrer">GitHub</a>
        <span>|</span>
        <Link to="/about">Documentación</Link>
      </div>
    </footer>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="app">
        <Navigation />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/graficos" element={<Chart />} />
            <Route path="/editor" element={<Editor />} />
            <Route path="/config" element={<Settings />} />
            <Route path="/estrategias" element={<StrategySimulator />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;