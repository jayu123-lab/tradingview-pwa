// Servicio para integración con Gemini AI
// Usando la API key proporcionada por el usuario
// Tu clave se guarda en localStorage desde la página de Configuración.
// Nunca la incluyas en el código fuente: GitHub bloquea pushes con secretos.
const GEMINI_API_KEY = '';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Analizar mercado con Gemini
export const analyzeMarket = async (symbol, timeframe = '1D', analysisType = 'Análisis técnico') => {
  try {
    const response = await fetch(
      `${GEMINI_API_BASE}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{
              text: `Analiza ${symbol} en el timeframe ${timeframe}. ${analysisType}. Proporciona niveles de soporte, resistencia, puntos de entrada y salida, y cualquier señal de compra/venta. Sé conciso pero completo.`
            }]
          }]
        })
      }
    );
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Error ${response.status}: ${errorData}`);
    }
    
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      return data.candidates[0].content;
    }
    return 'No se pudo obtener el análisis';
  } catch (error) {
    console.error('Error en análisis Gemini:', error.message);
    return `Error en el análisis: ${error.message}`;
  }
};

// Generar código Pine Script con Gemini
export const generatePineScript = async (description, indicatorType = 'custom') => {
  try {
    const prompt = `Genera código Pine Script v5 para: "${description}".
    
    Requisitos estrictos:
    - Usa @version=5
    - Debe ser un indicador funcional superpuesto al precio (overlay=true)
    - Incluye comentarios explicando cada parte del código
    - Devuelve SOLO el código Pine Script, sin explicaciones adicionales
    - El código debe ser listo para usar en TradingView
    - Incluye una función indicator() completa
    - Debe tener al menos una función plot() para visualizar los resultados
    - Usa variables y estructuras de Pine Script v5
    
    Tipo de indicador: ${indicatorType}
    
    Ejemplo de estructura esperada:
    //@version=5
    indicator('Mi Indicador', overlay=true)
    // Cálculos aquí
    plot(close, title='Precio', color=color.green)
    
    Genera el código ahora:`;
    
    const response = await fetch(
      `${GEMINI_API_BASE}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{
              text: prompt
            }]
          }]
        })
      }
    );
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Error ${response.status}: ${errorData}`);
    }
    
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      return data.candidates[0].content;
    }
    return '// No se pudo generar el código Pine Script';
  } catch (error) {
    console.error('Error generando Pine Script:', error.message);
    return `// Error: ${error.message}`;
  }
};

// Obtener símbolos de la web del usuario (empalmada con Tradingview)
export const getUserSymbols = async () => {
  try {
    const response = await fetch('/api/user-symbols');
    if (response.ok) {
      const symbols = await response.json();
      return symbols.symbols || [];
    }
    // Fallback a símbolos por defecto
    return ['EURUSD', 'Gold', 'S&P 500', 'Bitcoin', 'Nasdaq 100', 'Dow Jones', 'US10Y', 'WTI'];
  } catch (error) {
    console.error('Error obteniendo símbolos de la web:', error);
    return ['EURUSD', 'Gold', 'S&P 500', 'Bitcoin', 'Nasdaq 100'];
  }
};

// Generar señal de trading con Gemini
export const generateTradingSignal = async (symbol, timeframe, marketAnalysis) => {
  try {
    const response = await fetch(
      `${GEMINI_API_BASE}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{
              text: `Basado en este análisis de mercado: "${marketAnalysis}". 
              Para el símbolo ${symbol} en el timeframe ${timeframe}, genera:
              1. Señal de compra o venta
              2. Nivel de entrada exacto
              3. Stop loss recomendado
              4. Take profit objetivo
              5. Razón del señal (contexto técnico)
              Sé conciso y profesional.`
            }]
          }]
        })
      }
    );
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Error ${response.status}: ${errorData}`);
    }
    
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      return data.candidates[0].content;
    }
    return 'No se pudo generar la señal';
  } catch (error) {
    console.error('Error generando señal de trading:', error.message);
    return `Error: ${error.message}`;
  }
};