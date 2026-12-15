import React, { useState } from 'react';

// Editor avanzado de Pine Script v5 con integración Gemini AI
function EditorPage() {
  // Código Pine Script por defecto - RSI básico
  const defaultCode = `//@version=5
indicator('RSI Personal', overlay=false)
rsi = ta.rsi(close, 14)
plot(rsi, title='RSI', color=color.green, linewidth=2)
hline(70, 'Sobrecompra', color=color.red, linewidth=2)
hline(30, 'Sobreventa', color=color.green, linewidth=2)`;

  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  // Ejecutar/compilar código Pine Script
  const handleRun = async () => {
    try {
      const response = await fetch('/api/pine-execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const result = await response.json();
      setOutput(result.output || 'Error en ejecución');
      setGeneratedCode(result.generatedCode || '');
    } catch (error) {
      setOutput('Error de conexión con el servidor');
    }
  };

  // Generar código nuevo con Gemini AI
  const generateNewCode = async () => {
    try {
      // Extraer descripción del código actual o usar una genérica
      const description = `Indicador técnico para análisis de ${code.substring(0, 50)}...`;
      
      const response = await fetch('/api/gemini-pine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          indicatorType: 'custom',
          apiKey: localStorage.getItem('gemini_api_key') || ''
        })
      });
      
      const result = await response.json();
      if (result.code) {
        setGeneratedCode(result.code);
        setCode(result.code); // Reemplazar código actual
        setOutput(result.demo
          ? 'Código de ejemplo generado (modo demo). Configura tu API key en Configuración para usar Gemini real.'
          : `Código generado con Gemini real${result.model ? ' (' + result.model + ')' : ''}.`);
      } else {
        setOutput(result.error || 'Error desconocido');
      }
    } catch (error) {
      setOutput('Error al conectar con Gemini AI');
    }
  };

  // Resetear a código por defecto
  const resetCode = () => {
    setCode(defaultCode);
    setGeneratedCode('');
    setOutput('');
  };

  return (
    <div className="editor-page" style={{
      padding: '20px',
      maxWidth: '100%',
      background: 'var(--bg-primary)',
    }}>
      <h2 style={{
        color: 'var(--accent)', 
        marginBottom: '20px',
        fontSize: '18px',
        fontWeight: '600'
      }}>Editor Pine Script v5</h2>
      
      <textarea 
        value={code} 
        onChange={(e) => setCode(e.target.value)} 
        rows={15} 
        cols={100}
        style={{
          width: '100%', 
          height: '400px', 
          fontFamily: 'JetBrains Mono, monospace', 
          fontSize: '13px',
          background: 'var(--bg-tertiary)', 
          color: 'var(--text-primary)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '15px',
          resize: 'vertical',
          marginBottom: '15px'
        }}
        placeholder="// Escribe tu código Pine Script v5 aquí...
//@version=5
// indicator('Mi Indicador', overlay=true)
// plot(close, title='Precio', color=color.green)"
      />
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        <button 
          onClick={handleRun}
          style={{
            flex: 1,
            padding: '10px',
            background: 'var(--accent)', 
            color: 'var(--bg-primary)',
            border: 'none',
            borderRadius: '4px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Ejecutar/Compilar
        </button>
        <button 
          onClick={generateNewCode}
          style={{
            flex: 1,
            padding: '10px',
            background: 'var(--bg-tertiary)', 
            color: 'var(--accent)',
            border: '1px solid var(--accent)',
            borderRadius: '4px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Gemini Generar
        </button>
        <button 
          onClick={resetCode}
          style={{
            flex: 1,
            padding: '10px',
            background: 'var(--bg-tertiary)', 
            color: '#666',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Restablecer
        </button>
      </div>
      
      {generatedCode && (
        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          background: 'var(--bg-tertiary)', 
          borderRadius: '8px', 
          border: '1px solid var(--accent)',
          marginBottom: '15px'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--accent)', fontSize: '14px' }}>
            Código Generado por Gemini AI:
          </h4>
          <pre style={{ 
            color: '#0f0', 
            fontSize: '12px', 
            whiteSpace: 'pre-wrap',
            fontFamily: 'JetBrains Mono, monospace'
          }}>{generatedCode}</pre>
        </div>
      )}
      
      <div style={{ marginTop: '20px', padding: '10px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#666', fontSize: '13px' }}>Resultado de Ejecución:</h4>
        <pre style={{ 
          color: '#0f0', 
          fontSize: '12px', 
          whiteSpace: 'pre-wrap'
        }}>{output}</pre>
      </div>
    </div>
  );
}

export default EditorPage;