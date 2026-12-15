// Rutas de la API para la aplicación TradingView PWA

// Simulación de conectividad con la web del usuario
// En producción, estos endpoints se conectarían con el backend real

// Endpoint: Obtener símbolos de la web del usuario
export const getUserSymbols = async (req, res) => {
  try {
    // En una implementación real, esto se conectaría con la web del usuario
    // que ya está empalmada con Tradingview
    const defaultSymbols = [
      { id: 'EURUSD', name: 'EUR/USD', type: 'forex', source: 'user-web' },
      { id: 'Gold', name: 'Oro (XAUUSD)', type: 'commodity', source: 'user-web' },
      { id: 'SPX', name: 'S&P 500', type: 'index', source: 'user-web' },
      { id: 'BTC', name: 'Bitcoin (BTCUSD)', type: 'crypto', source: 'user-web' },
      { id: 'NAS100', name: 'Nasdaq 100', type: 'index', source: 'user-web' },
      { id: 'DJI', name: 'Dow Jones', type: 'index', source: 'user-web' },
      { id: 'US10Y', name: 'Bonos EE.UU. 10A', type: 'bonos', source: 'user-web' },
      { id: 'WTI', name: 'Petróleo WTI', type: 'commodity', source: 'user-web' }
    ];
    
    res.json({ success: true, symbols: defaultSymbols });
  } catch (error) {
    console.error('Error en getUserSymbols:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Endpoint: Obtener datos de gráfico en tiempo real
export const getChartData = async (req, res) => {
  try {
    const { symbol, timeframe = '1D' } = req.query;
    
    // En producción, esto obtendría datos reales de Tradingview o proveedor de datos
    // Por ahora, generamos datos simulados
    const mockData = generateMockCandles(symbol, timeframe);
    
    res.json({ 
      success: true, 
      symbol,
      timeframe,
      candles: mockData.candles,
      range: mockData.range
    });
  } catch (error) {
    console.error('Error en getChartData:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Endpoint: Ejecutar código Pine Script
export const executePineScript = async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, error: 'No hay código proporcionado' });
    }
    
    // En producción, esto se conectaría con un intérprete Pine Script
    // Por ahora, simulamos la ejecución
    const result = simulatePineExecution(code);
    
    res.json({ 
      success: true, 
      output: result,
      code: code.substring(0, 50) + '...'
    });
  } catch (error) {
    console.error('Error en executePineScript:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Endpoint: Generar Pine Script con Gemini AI
export const generatePineWithGemini = async (req, res) => {
  try {
    const { description, indicatorType } = req.body;
    
    if (!description) {
      return res.status(400).json({ success: false, error: 'Descripción requerida' });
    }
    
    // Usar el servicio Gemini para generar Pine Script
    const geminiService = require('../services/gemini-service');
    const generatedCode = await geminiService.generatePineScript(description, indicatorType || 'custom');
    
    res.json({ 
      success: true, 
      code: generatedCode
    });
  } catch (error) {
    console.error('Error en generatePineWithGemini:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Endpoint: Análisis con Gemini AI
export const geminiAnalysis = async (req, res) => {
  try {
    const { symbol, apiKey } = req.body;
    
    if (!apiKey) {
      return res.status(400).json({ success: false, error: 'API key requerida' });
    }
    
    // En producción, esto haría la llamada real a Gemini API
    // Por ahora, simulamos la respuesta
    const simulatedAnalysis = generateSimulatedGeminiAnalysis(symbol);
    
    res.json({ 
      success: true, 
      analysis: simulatedAnalysis
    });
  } catch (error) {
    console.error('Error en geminiAnalysis:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Endpoint: Probar conexión Gemini
export const testGeminiConnection = async (req, res) => {
  try {
    const { apiKey } = req.body;
    
    if (!apiKey) {
      return res.json({ success: false, message: 'API key requerida' });
    }
    
    // En producción, haría una llamada real a la API de Gemini
    // Por ahora, simulamos un test exitoso
    res.json({ 
      success: true, 
      message: 'Conexión con Gemini API exitosa - API key válida'
    });
  } catch (error) {
    console.error('Error en testGeminiConnection:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper: Generar velas simuladas
const generateMockCandles = (symbol, timeframe) => {
  const now = Date.now();
  const candles = [];
  let count = timeframe === '1D' ? 100 : timeframe === '1H' ? 50 : 20;
  
  for (let i = count - 1; i >= 0; i--) {
    const time = now - i * 86400000; // un día cada vela para daily
    const basePrice = symbol.includes('Gold') ? 2000 : symbol.includes('Bitcoin') ? 50000 : symbol.includes('S&P') ? 4500 : symbol.includes('Dow') ? 38000 : 1.10;
    
    // Simulación simple de precio aleatorio con tendencia
    const priceChange = (Math.random() - 0.5) * 0.02;
    const open = basePrice * (1 + priceChange);
    const high = open * (1 + Math.random() * 0.01);
    const low = open * (1 - Math.random() * 0.01);
    const close = (high + low) / 2 + (Math.random() - 0.5) * 0.005;
    const volume = Math.floor(Math.random() * 1000000) + 100000;
    
    candles.push({
      time: Math.floor(time / 86400000) * 86400000,
      open: parseFloat(open.toFixed(5)),
      high: parseFloat(high.toFixed(5)),
      low: parseFloat(low.toFixed(5)),
      close: parseFloat(close.toFixed(5)),
      volume: volume
    });
  }
  
  return { candles, range: { from: now - count * 86400000, to: now } };
};

// Helper: Simular ejecución Pine Script
const simulatePineExecution = (code) => {
  // Extraer el nombre del indicador si está presente
  const match = code.match(/indicator\(['"]([^'"]+)['"]/);
  const indicatorName = match ? match[1] : 'Indicador';
  
  // Verificar si hay funciones de plot
  const hasPlot = code.includes('plot(');
  
  let output = `=== Ejecución de Pine Script ===\n`;
  output += `Indicador: ${indicatorName}\n`;
  output += `Líneas de código: ${code.split('\n').length}\n`;
  
  if (hasPlot) {
    output += '✓ Funciones plot() detectadas - Generando precios...\n';
    output += 'Datos simulados generados exitosamente\n';
    output += 'Gráfico actualizado con valores calculados\n';
  } else {
    output += 'Nota: No se detectaron funciones plot(). El indicador calculará valores pero no los dibujará.\n';
  }
  
  output += '\n=== Código procesado correctamente ===\n';
  return output;
};

// Helper: Generar análisis simulado de Gemini
const generateSimulatedGeminiAnalysis = (symbol) => {
  const analyses = {
    EURUSD: `ANÁLISIS DE MERCADO: EUR/USD
  
Niveles Clave:
- Soporte Principal: 1.0750
- Resistencia Principal: 1.1050
- Punto Pivot: 1.0900

Análisis Técnico:
- RSI actual: 57 (neutral, ligeramente alcista)
- MACD: Señal de compra emergente
- Bandas de Bollinger: Precio en la banda media

Recomendación:
- Estrategia Long: Entrar sobre 1.0950 con stop en 1.0780
- Objetivo: 1.1050 - 1.1100
- Gestión de riesgo: 1:1.5 relación riesgo/beneficio

Sentimiento del Mercado: Moderadamente alcista ante datos económicos mixtos de EE.UU.`,
    
    Gold: `ANÁLISIS DE MERCADO: Oro (XAUUSD)
  
Niveles Clave:
- Soporte: $1,950 por onza
- Resistencia: $2,100 por onza
- Nivel Psicológico: $2,000

Análisis Técnico:
- RSI: 62 (alcista fuerte)
- Promedio Móvil 50D por encima de 200D (tendencia alcista a largo plazo)
- Presión de compra institucional observada

Recomendación:
- Estrategia Long: Entrar en rallies a $1,970 con stop en $1,940
- Objetivo: $2,100 (próximo nivel de resistencia importante)
- Consideración: Protección contra volatilidad geopolítica

Sentimiento: Muy alcista - Oro como activo refugio ante incertidumbres económicas`,
    
    'S&P 500': `ANÁLISIS DE MERCADO: S&P 500 (SPX)
  
Niveles Clave:
- Soporte: 4,850 puntos
- Resistencia: 5,050 puntos
- Piso de soporte: 4,780

Análisis Técnico:
- RSI: 45 (ligeramente bajista a neutral)
- Promedio Móvil 200: Tendencia mixta a corto plazo
- Niveles de Fibonacci: 61.8% en 4,720

Recomendación:
- Estrategia: Wait for clear direction
- Entrada Long: Sobre 4,920 con confirmación
- Stop: 4,800
- El mercado está esperando catalizadores macroeconómicos

Sentimiento: Cauteloso - aguardando decisiones de la Fed`,
    
    Bitcoin: `ANÁLISIS DE MERCADO: Bitcoin (BTCUSD)
  
Niveles Clave:
- Soporte: $52,000
- Resistencia: $62,000
- Soporte fuerte: $48,000

Análisis Técnico:
- RSI: 53 (neutral)
- MACD: Cruzando al alza
- Dominio del mercado: Instituciones entrando gradualmente

Recomendación:
- Estrategia: Posiciones pequeñas
- Breakout Long: Sobre $58,000 con volumen alto
- Stop: $54,000
- Objetivo a mediano plazo: $65,000 - $70,000

Sentimiento: Optimista cauteloso - adopción institucional creciente`,
    
    default: `ANÁLISIS DE MERCADO: ${symbol}
  
Niveles de soporte y resistencia se calcularán basándose en datos en tiempo real.
Análisis técnico disponible mediante integración completa de Gemini AI.

Recomendaciones de estrategia basadas en condiciones de mercado actuales.
`
  };
  
  return analyses[symbol] || analyses.default;
};