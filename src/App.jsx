import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './src/pages/Home';
import Chart from './src/pages/Chart';
import Editor from './src/pages/Editor';
import Settings from './src/pages/Settings';
import StrategySimulator from './src/pages/StrategySimulator';
import About from './src/pages/About';

function App() {
  return (
    <Router>
      <div className="app">
        <nav>
          <a href="/">Inicio</a>
          <a href="/graficos">Gráficos</a>
          <a href="/editor">Editor Pine Script</a>
          <a href="/config">Configuración</a>
          <a href="/estrategias">Simulador</a>
          <a href="/about">Acerca de</a>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/graficos" element={<Chart />} />
          <Route path="/editor" element={<Editor />} />
          <Route path="/config" element={<Settings />} />
          <Route path="/estrategias" element={<StrategySimulator />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;