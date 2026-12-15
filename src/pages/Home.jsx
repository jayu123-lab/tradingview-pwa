import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  const features = [
    { icon: '📊', title: 'Gráficos en tiempo real', desc: 'Forex, futuros, índices, bonos y cripto con datos en vivo.', path: '/graficos' },
    { icon: '📈', title: 'Indicadores técnicos', desc: 'SMA, EMA, RSI, MACD, Bandas de Bollinger, VWAP y ATR.', path: '/graficos' },
    { icon: '✏️', title: 'Editor Pine Script v5', desc: 'Crea y compila tus propios indicadores con ayuda de IA.', path: '/editor' },
    { icon: '🧪', title: 'Simulador de estrategias', desc: 'Haz backtesting de RSI, MACD y cruce de medias móviles.', path: '/estrategias' },
    { icon: '🤖', title: 'Gemini AI', desc: 'Análisis de mercado y generación automática de código.', path: '/config' },
    { icon: '💾', title: 'Layouts guardados', desc: 'Guarda tus configuraciones en el navegador y reutilízalas.', path: '/graficos' },
  ];

  return (
    <div className="home">
      <header className="hero">
        <h1 className="hero-title">Tu TradingView personal,<br /><span>sin límites ni pagos</span></h1>
        <p className="hero-subtitle">
          Una plataforma de análisis financiero gratuita y de código abierto.
          Todos los indicadores, dibujos, simulador e IA que necesitas.
        </p>
        <div className="hero-actions">
          <Link to="/graficos" className="btn-primary">Abrir Gráficos</Link>
          <Link to="/editor" className="btn-secondary">Editor Pine Script</Link>
        </div>
      </header>

      <div className="features-grid">
        {features.map((f) => (
          <Link key={f.title} to={f.path} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </Link>
        ))}
      </div>

      <section className="info-banner">
        <h2>¿Por qué esta plataforma?</h2>
        <p>
          TradingView y openMarket han vuelto de pago casi todo. Aquí tienes una alternativa
          propia: sin suscripciones, con tus símbolos, tus indicadores y tu IA. Código abierto en GitHub.
        </p>
      </section>
    </div>
  );
}

export default Home;
