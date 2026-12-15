import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// API mock integrada: funciona en `vite dev` y `vite preview` sin servidor externo.
// Los datos son simulados (no hay backend real). En producción estático, las
// páginas tienen fallbacks locales para que la app siga funcionando.
function mockApiPlugin() {
  const symbols = [
    { id: 'EURUSD', name: 'EUR/USD', type: 'forex' },
    { id: 'Gold', name: 'Oro (XAUUSD)', type: 'commodity' },
    { id: 'SPX', name: 'S&P 500', type: 'index' },
    { id: 'BTC', name: 'Bitcoin (BTCUSD)', type: 'crypto' },
    { id: 'NAS100', name: 'Nasdaq 100', type: 'index' },
    { id: 'DJI', name: 'Dow Jones', type: 'index' },
    { id: 'US10Y', name: 'Bonos EE.UU. 10A', type: 'bond' },
    { id: 'WTI', name: 'Petróleo WTI', type: 'commodity' }
  ];

  function basePriceFor(symbol) {
    const s = (symbol || '').toLowerCase();
    if (s.includes('gold') || s.includes('oro')) return 2000;
    if (s.includes('btc') || s.includes('bitcoin')) return 50000;
    if (s.includes('spx') || s.includes('s&p')) return 4500;
    if (s.includes('nas')) return 16000;
    if (s.includes('dji') || s.includes('dow')) return 38000;
    if (s.includes('10y') || s.includes('bono')) return 4.2;
    if (s.includes('wti') || s.includes('petrol')) return 80;
    return 1.1;
  }

  function generateCandles(symbol, timeframe) {
    const stepMap = { '1D': 86400000, '1H': 3600000, '4H': 14400000, '1W': 604800000 };
    const step = stepMap[timeframe] || 86400000;
    const count = timeframe === '1D' ? 120 : timeframe === '1H' ? 90 : 60;
    const base = basePriceFor(symbol);
    const now = Math.floor(Date.now() / step) * step;
    const decimals = base < 10 ? 5 : base < 1000 ? 2 : 1;
    const candles = [];
    let prevClose = base;
    for (let i = count - 1; i >= 0; i--) {
      const time = Math.floor((now - i * step) / 1000); // segundos para lightweight-charts
      const drift = (Math.random() - 0.48) * 0.012;
      const open = prevClose;
      const close = open * (1 + drift);
      const high = Math.max(open, close) * (1 + Math.random() * 0.006);
      const low = Math.min(open, close) * (1 - Math.random() * 0.006);
      const volume = Math.floor(Math.random() * 900000) + 100000;
      candles.push({
        time,
        open: Number(open.toFixed(decimals)),
        high: Number(high.toFixed(decimals)),
        low: Number(low.toFixed(decimals)),
        close: Number(close.toFixed(decimals)),
        volume
      });
      prevClose = close;
    }
    return candles;
  }

  function simulatedAnalysis(symbol) {
    return `ANÁLISIS DE MERCADO: ${symbol}\n\nNiveles clave:\n- Soporte: en mínimos recientes\n- Resistencia: en máximos recientes\n\nIndicadores:\n- RSI: zona neutral\n- MACD: señal lateral\n- Medias móviles: sin tendencia clara\n\nRecomendación: espera una confirmación de dirección antes de operar.\nGestiona el riesgo con un stop definido y relación riesgo/beneficio >= 1:1.5.\n\n(Análisis simulado. Configura tu API key de Gemini para análisis real.)`;
  }

  function pineSample(description) {
    const title = (description || 'Indicador Personal').replace(/['"]/g, '').slice(0, 40);
    return `//@version=5
indicator('${title}', overlay=true)
length = input.int(14, 'Período')
src = input.source(close, 'Fuente')
ma = ta.sma(src, length)
plot(ma, title='Media Móvil', color=color.new(color.aqua, 0), linewidth=2)
rsi = ta.rsi(src, length)
plot(rsi, title='RSI', color=color.new(color.yellow, 0), linewidth=1, display=display.data_window)`;
  }

  function json(res, status, payload) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(payload));
  }

  function readBody(req, callback) {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { callback(body ? JSON.parse(body) : {}); }
      catch { callback({}); }
    });
  }

  function handler(req, res, next) {
    if (!req.url || !req.url.startsWith('/api/')) return next();
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;

    if (path === '/api/user-symbols') return json(res, 200, { success: true, symbols });

    if (path === '/api/chart-data') {
      const symbol = url.searchParams.get('symbol') || 'EURUSD';
      const timeframe = url.searchParams.get('timeframe') || '1D';
      return json(res, 200, { success: true, symbol, timeframe, candles: generateCandles(symbol, timeframe) });
    }

    if (path === '/api/test-gemini') {
      return readBody(req, body => json(res, 200, {
        success: true,
        message: body.apiKey ? 'Conexión simulada exitosa (modo demo)' : 'Ingresa una API key para continuar'
      }));
    }

    if (path === '/api/gemini-analysis') {
      return readBody(req, body => json(res, 200, { success: true, analysis: simulatedAnalysis(body.symbol || 'Mercado') }));
    }

    if (path === '/api/gemini-pine') {
      return readBody(req, body => json(res, 200, { success: true, code: pineSample(body.description) }));
    }

    if (path === '/api/pine-execute' || path === '/api/execute-pine') {
      return readBody(req, body => {
        const code = String(body.code || '');
        const lines = code.split('\n').length;
        const hasPlot = code.includes('plot(');
        json(res, 200, {
          success: true,
          output: `=== Ejecución simulada de Pine Script ===\nIndicador detectado\nLíneas de código: ${lines}\n${hasPlot ? '✓ Función plot() detectada\n✓ Valores calculados sobre datos simulados' : '⚠ No se detectaron funciones plot()'}\n\nProcesamiento completado.`,
          generatedCode: ''
        });
      });
    }

    json(res, 404, { success: false, error: 'Endpoint no encontrado' });
  }

  return {
    name: 'mock-api-plugin',
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); }
  };
}

export default defineConfig({
  plugins: [react(), mockApiPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: { index: 'src/main.jsx' },
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js'
      }
    }
  },
  server: { port: 3000, strictPort: false, host: true },
  preview: { port: 3000, strictPort: false, host: true }
})
