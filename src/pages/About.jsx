import React from 'react';

function About() {
  return (
    <div style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ color: 'var(--accent)', textAlign: 'center', marginBottom: '30px' }}>
        Sobre TradingView PWA
      </h1>
      
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '30px' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: '0 0 20px 0' }}>¿Qué es esta plataforma?</h2>
        
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          TradingView Personal PWA es una plataforma de análisis financiero gratuita y de código abierto
          que te permite reemplazar Tradingview y openMarket sin las restricciones de pago.
        </p>
        
        <h3 style={{ color: 'var(--accent)', margin: '20px 0 10px 0' }}>Características Principales</h3>
        
        <ul style={{
          margin: '0 0 15px 0',
          padding: '0 0 0 20px',
          color: 'var(--text-secondary)',
          lineHeight: 1.8
        }}>
          <li>📊 Gráficos en tiempo real con símbolos ilimitados</li>
          <li>📈 Indicadores técnicos completos (SMA, EMA, RSI, MACD, BBANDS, VWAP, ATR)</li>
          <li>🎨 Herramientas de dibujo profesionales</li>
          <li>🤖 Integración con Gemini AI gratuita</li>
          <li>💾 Guardado de layouts y configuraciones</li>
          <li>📱 PWA instalable en dispositivos móviles y desktop</li>
          <li>📝 Editor Pine Script v5 completo</li>
          <li>🧪 Simulador de estrategias con backtesting</li>
        </ul>
        
        <h3 style={{ color: 'var(--accent)', margin: '20px 0 10px 0' }}>Tecnologías Utilizadas</h3>
        
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          - <strong>Frontend:</strong> React 18 + Vite + TypeScript
        </p>
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          - <strong>Gráficos:</strong> TradingView Lightweight Charts
        </p>
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          - <strong>IA:</strong> Google Gemini API (gratuita)
        </p>
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          - <strong>Estilos:</strong> CSS personalizado + Tailwind CDN
        </p>
        <p style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)' }}>
          - <strong>Almacenamiento:</strong> localStorage para layouts
        </p>
        
        <h3 style={{ color: 'var(--accent)', margin: '20px 0 10px 0' }}>API Key de Gemini</h3>
        
        <p style={{ margin: '0 0 10px 0', color: 'var(--text-secondary)' }}>
          El proyecto usa la API gratuita de Google Gemini. Para usar la IA:
        </p>
        <ul style={{
          margin: '0 0 15px 0',
          padding: '0 0 0 20px',
          color: 'var(--text-secondary)',
          lineHeight: 1.8
        }}>
          <li>Obtén tu clave gratuita en <a href="https://makersuite.google.com/app" target="_blank" style={{ color: 'var(--accent)' }}>Google AI Studio</a></li>
          <li>Introduce tu clave en la sección de Configuración</li>
          <li>La API es ilimitada para este caso de uso personal</li>
        </ul>
        
        <div style={{ background: 'var(--bg-tertiary)', borderRadius: '8px', padding: '15px', marginTop: '20px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--accent)' }}>Versión</h4>
          <p style={{ margin: '0', color: 'var(--text-secondary)' }}>Versión 1.0.0 - Projeto Jayu Capital Labs</p>
        </div>
      </div>
    </div>
  );
}

export default About;