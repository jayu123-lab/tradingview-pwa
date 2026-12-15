import React, { useState } from 'react';

function SettingsPage() {
  // La clave la introduce el usuario y se guarda solo en este navegador.
  const [userApiKey, setUserApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [draftKey, setDraftKey] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [analysisMeta, setAnalysisMeta] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const saveKey = () => {
    const key = draftKey.trim();
    if (key) {
      localStorage.setItem('gemini_api_key', key);
      setUserApiKey(key);
      setTestResult({ success: true, message: 'Clave guardada en este navegador. No se sube a GitHub.' });
    } else {
      localStorage.removeItem('gemini_api_key');
      setUserApiKey('');
      setTestResult({ success: true, message: 'Clave eliminada. La app usa modo demo.' });
    }
    setDraftKey('');
  };

  const testGeminiConnection = async () => {
    setBusy(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/test-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: userApiKey })
      });
      const result = await response.json();
      setTestResult({ success: result.success, message: result.message });
    } catch (error) {
      setTestResult({ success: false, message: 'Error al probar la API: ' + error.message });
    } finally {
      setBusy(false);
    }
  };

  const analyzeMarket = async () => {
    if (!selectedSymbol) { setAnalysisResult('Selecciona un símbolo primero'); return; }
    setBusy(true);
    setAnalysisResult('Analizando...');
    setAnalysisMeta(null);
    try {
      const response = await fetch('/api/gemini-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: selectedSymbol, apiKey: userApiKey })
      });
      const result = await response.json();
      setAnalysisResult(result.analysis || 'Sin análisis disponible');
      setAnalysisMeta({ demo: result.demo, model: result.model });
    } catch (error) {
      setAnalysisResult('Error en el análisis: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="settings-page">
      <h2>Configuración y Análisis</h2>

      <div className="settings-card">
        <h3>API Key de Gemini</h3>
        <p className="settings-hint">
          {userApiKey
            ? `Clave configurada: ${userApiKey.substring(0, 6)}...${userApiKey.slice(-4)}`
            : 'Sin clave configurada: la app funciona en modo demo.'}
        </p>
        <div className="settings-row">
          <input
            type="password"
            value={draftKey}
            onChange={e => setDraftKey(e.target.value)}
            placeholder="Pega aquí tu API key de Google AI Studio"
            className="api-key-input"
          />
          <button onClick={saveKey} className="tool-btn primary">Guardar clave</button>
          {userApiKey && <button onClick={saveKey} className="tool-btn">Eliminar</button>}
        </div>
        <div className="settings-row">
          <button onClick={testGeminiConnection} disabled={busy} className="tool-btn">Probar conexión real</button>
        </div>
        {testResult && (
          <p className={'settings-status ' + (testResult.success ? 'ok' : 'warn')}>{testResult.message}</p>
        )}
        <p className="settings-hint">
          La clave se guarda únicamente en <code>localStorage</code> de tu navegador y se envía en cada petición a la API. Nunca se escribe en el repositorio.
        </p>
      </div>

      <div className="settings-card">
        <h3>Símbolo para Análisis</h3>
        <select value={selectedSymbol} onChange={e => setSelectedSymbol(e.target.value)}>
          <option value="">Seleccionar símbolo...</option>
          <option value="EURUSD">EUR/USD</option>
          <option value="Gold">Oro (XAUUSD)</option>
          <option value="SPX">S&P 500</option>
          <option value="BTC">Bitcoin (BTCUSD)</option>
          <option value="NAS100">Nasdaq 100</option>
          <option value="DJI">Dow Jones</option>
          <option value="US10Y">Bonos 10A</option>
          <option value="WTI">Petróleo WTI</option>
        </select>
      </div>

      <div className="settings-card">
        <h3>Análisis de Mercado</h3>
        <button onClick={analyzeMarket} disabled={busy} className="tool-btn primary">
          {busy ? 'Analizando...' : 'Generar Análisis con Gemini AI'}
        </button>
        {analysisMeta && (
          <p className="settings-status">
            {analysisMeta.demo ? 'Modo demo (sin clave o error de conexión)' : `Gemini real · modelo ${analysisMeta.model}`}
          </p>
        )}
      </div>

      {analysisResult && (
        <div className="settings-result">
          <h3>Resultado del Análisis:</h3>
          <pre>{analysisResult}</pre>
        </div>
      )}
    </div>
  );
}

export default SettingsPage;
