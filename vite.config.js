import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* ------------------------------------------------------------------ */
/* API integrada en Vite: datos de mercado reales + Gemini real         */
/* Si un proveedor falla, se usa datos simulados para no romper la app. */
/* La clave de Gemini viaja en cada petición desde localStorage;         */
/* nunca se guarda en el servidor ni en el repositorio.                 */
/* ------------------------------------------------------------------ */

const SYMBOLS = [
  { id: 'EURUSD', name: 'EUR/USD', type: 'forex', yahoo: 'EURUSD=X' },
  { id: 'Gold', name: 'Oro (XAUUSD)', type: 'commodity', yahoo: 'GC=F' },
  { id: 'SPX', name: 'S&P 500', type: 'index', yahoo: '^GSPC' },
  { id: 'BTC', name: 'Bitcoin (BTCUSD)', type: 'crypto', binance: 'BTCUSDT', yahoo: 'BTC-USD' },
  { id: 'NAS100', name: 'Nasdaq 100', type: 'index', yahoo: '^IXIC' },
  { id: 'DJI', name: 'Dow Jones', type: 'index', yahoo: '^DJI' },
  { id: 'US10Y', name: 'Bonos EE.UU. 10A', type: 'bond', yahoo: '^TNX' },
  { id: 'WTI', name: 'Petróleo WTI', type: 'commodity', yahoo: 'CL=F' }
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function timeout(ms = 7000) {
  return typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(ms) : undefined;
}

function basePriceFor(symbol) {
  const s = String(symbol).toLowerCase();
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
  const decimals = base < 10 ? 5 : base < 1000 ? 2 : 1;
  const now = Math.floor(Date.now() / step) * step;
  const candles = [];
  let prev = base;
  for (let i = count - 1; i >= 0; i--) {
    const time = Math.floor((now - i * step) / 1000);
    const drift = (Math.random() - 0.48) * 0.012;
    const open = prev;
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
    prev = close;
  }
  return candles;
}

function normalizeCandles(rows) {
  const seen = new Set();
  return rows
    .filter(c => c && [c.time, c.open, c.high, c.low, c.close].every(v => Number.isFinite(v)))
    .sort((a, b) => a.time - b.time)
    .filter(c => {
      if (seen.has(c.time)) return false;
      seen.add(c.time);
      return true;
    })
    .map(c => ({
      time: Math.floor(c.time),
      open: Number(c.open), high: Number(c.high), low: Number(c.low), close: Number(c.close),
      volume: Math.round(Number(c.volume) || 0)
    }));
}

async function fetchBinance(symbol, interval) {
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=${interval}&limit=150`;
  const res = await fetch(url, { signal: timeout(), headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Binance ${res.status}`);
  const arr = await res.json();
  if (!Array.isArray(arr) || arr.length < 10) throw new Error('Binance sin datos');
  return normalizeCandles(arr.map(k => ({
    time: Math.floor(k[0] / 1000), open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5]
  })));
}

async function fetchYahoo(symbol, interval, range) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
  const res = await fetch(url, { signal: timeout(), headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Yahoo ${res.status}`);
  const json = await res.json();
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error('Yahoo sin datos');
  const q = r.indicators?.quote?.[0] || {};
  const ts = r.timestamp || [];
  const rows = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open?.[i], h = q.high?.[i], l = q.low?.[i], c = q.close?.[i];
    if ([o, h, l, c].some(v => v == null || !Number.isFinite(v))) continue;
    rows.push({ time: ts[i], open: o, high: h, low: l, close: c, volume: q.volume?.[i] || 0 });
  }
  if (rows.length < 10) throw new Error('Yahoo sin velas válidas');
  return normalizeCandles(rows);
}

async function getRealCandles(symbol, timeframe) {
  const meta = SYMBOLS.find(s => s.id === symbol) || SYMBOLS[0];
  const intervalMap = { '1D': '1d', '4H': '60m', '1H': '60m', '1W': '1wk' };
  const rangeMap = { '1D': '6mo', '4H': '1mo', '1H': '5d', '1W': '2y' };
  const binanceInterval = { '1D': '1d', '4H': '4h', '1H': '1h', '1W': '1w' }[timeframe] || '1d';

  // Crypto: Binance es público y no necesita clave
  if (meta.binance) {
    try { return { candles: await fetchBinance(meta.binance, binanceInterval), source: 'Binance' }; }
    catch { /* probamos Yahoo */ }
  }
  // Resto de símbolos: Yahoo Finance
  if (meta.yahoo) {
    try { return { candles: await fetchYahoo(meta.yahoo, intervalMap[timeframe] || '1d', rangeMap[timeframe] || '6mo'), source: 'Yahoo Finance' }; }
    catch { /* fallback simulado */ }
  }
  return null;
}

async function callGemini(apiKey, prompt) {
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 2048 }
        }),
        signal: timeout(20000)
      });
      if (!res.ok) continue;
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('')?.trim();
      if (text) return { text, model };
    } catch { /* siguiente modelo */ }
  }
  throw new Error('No se pudo conectar con Gemini. Revisa tu API key y que tenga cuota disponible.');
}

function simulatedAnalysis(symbol) {
  return `ANÁLISIS DE MERCADO: ${symbol}\n\nNiveles clave:\n- Soporte: en mínimos recientes\n- Resistencia: en máximos recientes\n\nIndicadores:\n- RSI: zona neutral\n- MACD: señal lateral\n- Medias móviles: sin tendencia clara\n\nRecomendación: espera una confirmación de dirección antes de operar.\nGestiona el riesgo con un stop definido y relación riesgo/beneficio >= 1:1.5.\n\n(MODO DEMO · Introduce tu API key de Gemini en Configuración para análisis real.)`;
}

function pineSample(description) {
  const title = (description || 'Indicador Personal').replace(/['"]/g, '').slice(0, 40);
  return `//@version=5\nindicator('${title}', overlay=true)\nlength = input.int(14, 'Período')\nsrc = input.source(close, 'Fuente')\nma = ta.sma(src, length)\nplot(ma, title='Media Móvil', color=color.new(color.aqua, 0), linewidth=2)\nrsi = ta.rsi(src, length)\nplot(rsi, title='RSI', color=color.new(color.yellow, 0), linewidth=1, display=display.data_window)`;
}

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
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

  if (path === '/api/user-symbols') {
    return json(res, 200, { success: true, symbols: SYMBOLS.map(({ id, name, type }) => ({ id, name, type })) });
  }

  if (path === '/api/chart-data') {
    const symbol = url.searchParams.get('symbol') || 'EURUSD';
    const timeframe = url.searchParams.get('timeframe') || '1D';
    return getRealCandles(symbol, timeframe).then(real => {
      const result = real || { candles: generateCandles(symbol, timeframe), source: 'Simulado' };
      json(res, 200, { success: true, symbol, timeframe, source: result.source, candles: result.candles });
    }).catch(() => {
      json(res, 200, { success: true, symbol, timeframe, source: 'Simulado', candles: generateCandles(symbol, timeframe) });
    });
  }

  if (path === '/api/test-gemini') {
    return readBody(req, async body => {
      if (!body.apiKey) return json(res, 200, { success: false, message: 'Introduce tu API key de Gemini en Configuración', demo: true });
      try {
        const r = await callGemini(body.apiKey, 'Responde únicamente con la palabra: OK');
        json(res, 200, { success: true, message: `Conexión real con Gemini exitosa (${r.model})`, demo: false });
      } catch (e) {
        json(res, 200, { success: false, message: e.message, demo: false });
      }
    });
  }

  if (path === '/api/gemini-analysis') {
    return readBody(req, async body => {
      const symbol = body.symbol || 'Mercado';
      if (!body.apiKey) return json(res, 200, { success: true, analysis: simulatedAnalysis(symbol), demo: true });
      try {
        const prompt = `Eres un analista técnico profesional. Da un análisis conciso en español para ${symbol}: niveles clave de soporte/resistencia, lectura de RSI/MACD/medias móviles, recomendación y gestión de riesgo. Responde en texto plano, sin markdown.`;
        const r = await callGemini(body.apiKey, prompt);
        json(res, 200, { success: true, analysis: r.text, demo: false, model: r.model });
      } catch (e) {
        json(res, 200, { success: true, analysis: simulatedAnalysis(symbol) + `\n\nError con Gemini: ${e.message}`, demo: true });
      }
    });
  }

  if (path === '/api/gemini-pine') {
    return readBody(req, async body => {
      if (!body.apiKey) return json(res, 200, { success: true, code: pineSample(body.description), demo: true });
      try {
        const prompt = `Escribe un indicador Pine Script v5 válido que cumpla: ${body.description || 'indicador técnico personalizado'}. Devuelve SOLO el código, sin explicaciones ni bloques markdown.`;
        const r = await callGemini(body.apiKey, prompt);
        const code = r.text.replace(/^```(?:pine)?\s*|\s*```$/g, '').trim();
        json(res, 200, { success: true, code, demo: false, model: r.model });
      } catch (e) {
        json(res, 200, { success: true, code: pineSample(body.description), demo: true, error: e.message });
      }
    });
  }

  if (path === '/api/pine-execute' || path === '/api/execute-pine') {
    return readBody(req, body => {
      const code = String(body.code || '');
      const lines = code.split('\n').length;
      const hasPlot = code.includes('plot(');
      json(res, 200, {
        success: true,
        output: `=== Ejecución simulada de Pine Script ===\nLíneas de código: ${lines}\n${hasPlot ? '✓ Función plot() detectada\n✓ Valores calculados sobre datos simulados' : '⚠ No se detectaron funciones plot()'}\n\nNota: el intérprete real de Pine Script está pendiente.`,
        generatedCode: ''
      });
    });
  }

  json(res, 404, { success: false, error: 'Endpoint no encontrado' });
}

function apiPlugin() {
  return {
    name: 'api-plugin',
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); }
  };
}

export default defineConfig({
  plugins: [react(), apiPlugin()],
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
