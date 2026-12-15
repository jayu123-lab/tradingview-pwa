import React, { useState } from 'react';

function SettingsPage() {
  // El usuario introduce su propia clave en Configuración; se guarda en localStorage.
  const [userApiKey, setUserApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');

  const apiProviders = ['Gemini', 'OpenAI', 'Claude'];

  // Función para probar la conexión con Gemini
  const testGeminiConnection = async () => {
    try {
      const response = await fetch('/api/test-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: userApiKey })
      });
      const result = await response.json();
      alert(result.message || 'API probada exitosamente');
    } catch (error) {
      alert('Error al probar la API: ' + error.message);
    }
  };

  // Función para análisis de mercado con Gemini
  const analyzeMarket = async () => {
    if (!selectedSymbol) return alert('Selecciona un símbolo primero');
    
    try {
      const response = await fetch('/api/gemini-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          apiKey: userApiKey
        })
      });
      const result = await response.json();
      setAnalysisResult(result.analysis || 'Sin análisis disponible');
    } catch (error) {
      setAnalysisResult('Error en el análisis: ' + error.message);
    }
  };

  return (
    <div className="settings-page">
      <h2>Configuración y Análisis</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>API Key de Gemini</h3>
        <p>Usando tu API: {userApiKey.substring(0, 10)}...</p>
        <button onClick={testGeminiConnection} 
                style={{ padding: '10px 20px', background: 'var(--accent)', color: 'var(--bg-primary)' }}
        >
          Probar Conexión Gemini
        </button>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Símbolo para Análisis</h3>
        <select 
          value={selectedSymbol} 
          onChange={(e) => setSelectedSymbol(e.target.value)}
          style={{ padding: '8px', marginRight: '10px' }}
        >
          <option value="">Seleccionar símbolo...</option>
          <option>EURUSD</option>
          <option>Gold (XAUUSD)</option>
          <option>S&P 500</option>
          <option>Bitcoin (BTCUSD)</option>
          <option>Nasdaq 100</option>
          <option>Dow Jones</option>
          <option>Bitcoin Futures</option>
          <option>US10Y Bond</option>
        </select>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>Análisis de Mercado</h3>
        <button onClick={analyzeMarket} 
                style={{ padding: '10px 20px', background: 'var(--accent)', color: 'var(--bg-primary)' }}
        >
          Generar Análisis con Gemini AI
        </button>
      </div>

      {analysisResult && (
        <div style={{ 
          background: '#2a2a3a', 
          padding: '20px', 
          borderRadius: '8px', 
          marginTop: '20px'
        }}>
          <h3>Resultado del Análisis:</h3>
          <pre style={{ color: '#e0e0e0', fontSize: '14px', whiteSpace: 'pre-wrap' }}>{analysisResult}</pre>
        </div>
      )}
    </div>
  );
}

export default SettingsPage;