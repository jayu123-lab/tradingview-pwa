import React, { useRef, useEffect, useState, useCallback } from 'react';
import { createChart, ColorType, CrosshairMode, LineStyle } from 'lightweight-charts';

/* ------------------------------------------------------------------ */
/* Utilidades de datos y cálculo de indicadores                        */
/* ------------------------------------------------------------------ */

const SYMBOLS = [
  { value: 'EURUSD', label: 'EUR/USD' },
  { value: 'Gold', label: 'Oro (XAUUSD)' },
  { value: 'SPX', label: 'S&P 500' },
  { value: 'BTC', label: 'Bitcoin (BTCUSD)' },
  { value: 'NAS100', label: 'Nasdaq 100' },
  { value: 'DJI', label: 'Dow Jones' },
  { value: 'US10Y', label: 'Bonos 10A' },
  { value: 'WTI', label: 'Petróleo WTI' }
];

const TIMEFRAMES = [
  { value: '1D', label: '1D', step: 86400000, count: 140 },
  { value: '4H', label: '4H', step: 14400000, count: 100 },
  { value: '1H', label: '1H', step: 3600000, count: 90 },
  { value: '1W', label: '1W', step: 604800000, count: 60 }
];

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

// PRNG determinista para que los datos no cambien en cada render
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function generateCandles(symbol, timeframe) {
  const tf = TIMEFRAMES.find(t => t.value === timeframe) || TIMEFRAMES[0];
  const rand = seededRandom(hashString(symbol + timeframe));
  const base = basePriceFor(symbol);
  const decimals = base < 10 ? 5 : base < 1000 ? 2 : 1;
  const now = Math.floor(Date.now() / tf.step) * tf.step;
  const candles = [];
  let prev = base;
  for (let i = tf.count - 1; i >= 0; i--) {
    const time = Math.floor((now - i * tf.step) / 1000);
    const drift = (rand() - 0.485) * 0.014;
    const open = prev;
    const close = open * (1 + drift);
    const high = Math.max(open, close) * (1 + rand() * 0.007);
    const low = Math.min(open, close) * (1 - rand() * 0.007);
    const volume = Math.floor(rand() * 900000) + 100000;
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

function sma(candles, period) {
  const out = [];
  let sum = 0;
  candles.forEach((c, i) => {
    sum += c.close;
    if (i >= period) sum -= candles[i - period].close;
    if (i >= period - 1) out.push({ time: c.time, value: sum / period });
  });
  return out;
}

function ema(candles, period) {
  const k = 2 / (period + 1);
  const out = [];
  let prev = candles.slice(0, period).reduce((a, c) => a + c.close, 0) / period;
  out.push({ time: candles[period - 1].time, value: prev });
  for (let i = period; i < candles.length; i++) {
    prev = candles[i].close * k + prev * (1 - k);
    out.push({ time: candles[i].time, value: prev });
  }
  return out;
}

function rsi(candles, period = 14) {
  const out = [];
  let gain = 0, loss = 0;
  for (let i = 1; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    const g = Math.max(diff, 0), l = Math.max(-diff, 0);
    if (i <= period) {
      gain += g; loss += l;
      if (i === period) {
        gain /= period; loss /= period;
        out.push({ time: candles[i].time, value: loss === 0 ? 100 : 100 - 100 / (1 + gain / loss) });
      }
    } else {
      gain = (gain * (period - 1) + g) / period;
      loss = (loss * (period - 1) + l) / period;
      out.push({ time: candles[i].time, value: loss === 0 ? 100 : 100 - 100 / (1 + gain / loss) });
    }
  }
  return out;
}

function macd(candles, fast = 12, slow = 26, signal = 9) {
  if (candles.length < slow) return { macd: [], signal: [], hist: [] };
  const fastE = ema(candles, fast);
  const slowE = ema(candles, slow);
  const slowMap = new Map(slowE.map(p => [p.time, p.value]));
  const macdLine = fastE.filter(p => slowMap.has(p.time)).map(p => ({ time: p.time, value: p.value - slowMap.get(p.time) }));
  const sigE = ema(macdLine, signal);
  const sigMap = new Map(sigE.map(p => [p.time, p.value]));
  const hist = macdLine.filter(p => sigMap.has(p.time)).map(p => ({
    time: p.time,
    value: p.value - sigMap.get(p.time),
    color: p.value - sigMap.get(p.time) >= 0 ? 'rgba(0,212,170,0.6)' : 'rgba(255,95,87,0.6)'
  }));
  return { macd: macdLine, signal: sigE, hist };
}

function bollinger(candles, period = 20, mult = 2) {
  const middle = sma(candles, period);
  const upper = [], lower = [];
  middle.forEach((m, idx) => {
    const start = idx;
    const end = idx + period;
    const slice = candles.slice(start, end).map(c => c.close);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const sd = Math.sqrt(slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period);
    upper.push({ time: m.time, value: mean + mult * sd });
    lower.push({ time: m.time, value: mean - mult * sd });
  });
  return { middle, upper, lower };
}

function vwap(candles) {
  let pv = 0, vol = 0;
  return candles.map(c => {
    const typical = (c.high + c.low + c.close) / 3;
    pv += typical * c.volume; vol += c.volume;
    return { time: c.time, value: pv / vol };
  });
}

function atr(candles, period = 14) {
  const out = [];
  const trs = candles.map((c, i) => {
    if (i === 0) return c.high - c.low;
    const prev = candles[i - 1].close;
    return Math.max(c.high - c.low, Math.abs(c.high - prev), Math.abs(c.low - prev));
  });
  let sum = 0;
  for (let i = 0; i < trs.length; i++) {
    sum += trs[i];
    if (i >= period) sum -= trs[i - period];
    if (i >= period - 1) out.push({ time: candles[i].time, value: sum / period });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Componente principal                                                */
/* ------------------------------------------------------------------ */

const baseChartOptions = {
  layout: {
    background: { type: ColorType.Solid, color: '#12121a' },
    textColor: '#9ca3af',
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: 11
  },
  grid: {
    vertLines: { color: '#232333' },
    horzLines: { color: '#232333' }
  },
  rightPriceScale: { borderColor: '#2a2a3a' },
  timeScale: { borderColor: '#2a2a3a', timeVisible: true, secondsVisible: false },
  crosshair: {
    mode: CrosshairMode.Normal,
    vertLine: { color: '#00d4aa88', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#00d4aa' },
    horzLine: { color: '#00d4aa88', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#00d4aa' }
  },
  handleScroll: { mouseWheel: true, pressedMouseMove: true },
  handleScale: { mouseWheel: true, pinch: true, axisPressedMouseMove: true }
};

function ChartPage() {
  const mainRef = useRef(null);
  const volumeRef = useRef(null);
  const rsiRef = useRef(null);
  const macdRef = useRef(null);
  const atrRef = useRef(null);

  const chartsRef = useRef({});
  const seriesRef = useRef({});
  const overlaysRef = useRef([]);
  const priceLinesRef = useRef([]);
  const dataRef = useRef([]);

  const [symbol, setSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('1D');
  const [activeIndicators, setActiveIndicators] = useState([]);
  const [drawings, setDrawings] = useState([]);
  const [legend, setLegend] = useState(null);
  const [layoutName, setLayoutName] = useState('');
  const [savedLayouts, setSavedLayouts] = useState([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [dataSource, setDataSource] = useState('Cargando...');

  const rebuildIndicators = useCallback((inds) => {
    const overlays = seriesRef.current.overlays || [];
    overlays.forEach(s => { try { mainRef.current && s.remove && s.remove(); } catch {} });
    seriesRef.current.overlays = [];

    const candles = dataRef.current;
    const chart = chartsRef.current.main;
    if (!chart || !candles.length) return;

    inds.forEach(ind => {
      const type = typeof ind === 'string' ? ind : ind.type;
      const params = typeof ind === 'string' ? {} : (ind.params || {});
      let lines = [];
      if (type === 'SMA') lines = [{ data: sma(candles, params.period || 20), color: '#00d4aa' }];
      if (type === 'EMA') lines = [{ data: ema(candles, params.period || 20), color: '#ff5f57' }];
      if (type === 'BBANDS') {
        const bb = bollinger(candles, params.period || 20, params.stdDev || 2);
        lines = [
          { data: bb.upper, color: '#00d4aa' },
          { data: bb.middle, color: '#888899' },
          { data: bb.lower, color: '#00d4aa' }
        ];
      }
      if (type === 'VWAP') lines = [{ data: vwap(candles), color: '#ffc107' }];
      lines.forEach(line => {
        const s = chart.addLineSeries({
          color: line.color,
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false
        });
        s.setData(line.data);
        seriesRef.current.overlays.push(s);
      });
    });

    // Paneles inferiores
    const oscillatorConfigs = [
      { key: 'rsi', ref: rsiRef, types: ['RSI'] },
      { key: 'macd', ref: macdRef, types: ['MACD'] },
      { key: 'atr', ref: atrRef, types: ['ATR'] }
    ];
    oscillatorConfigs.forEach(cfg => {
      const host = cfg.ref.current;
      const chart = chartsRef.current[cfg.key];
      if (!host || !chart) return;
      const needed = inds.some(i => cfg.types.includes(typeof i === 'string' ? i : i.type));
      host.style.display = needed ? 'block' : 'none';
      if (!needed) return;
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, candles.length - 100), to: candles.length });
    });
  }, []);

  const renderOscillators = useCallback((inds, candles) => {
    // RSI
    const rsiChart = chartsRef.current.rsi;
    if (rsiChart && inds.includes('RSI')) {
      if (!seriesRef.current.rsi) {
        seriesRef.current.rsi = rsiChart.addLineSeries({ color: '#ffc107', lineWidth: 2 });
        seriesRef.current.rsi.createPriceLine({ price: 70, color: '#ff5f57', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: 'Sobrecompra' });
        seriesRef.current.rsi.createPriceLine({ price: 30, color: '#00d4aa', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: 'Sobreventa' });
      }
      seriesRef.current.rsi.setData(rsi(candles, 14));
    }
    // MACD
    const macdChart = chartsRef.current.macd;
    if (macdChart && inds.includes('MACD')) {
      if (!seriesRef.current.macdHist) {
        seriesRef.current.macdHist = macdChart.addHistogramSeries({ priceFormat: { type: 'price', precision: 5, minMove: 0.00001 } });
        seriesRef.current.macdLine = macdChart.addLineSeries({ color: '#9b59b6', lineWidth: 2, priceLineVisible: false });
        seriesRef.current.macdSignal = macdChart.addLineSeries({ color: '#ff5f57', lineWidth: 1, priceLineVisible: false });
      }
      const m = macd(candles, 12, 26, 9);
      seriesRef.current.macdHist.setData(m.hist);
      seriesRef.current.macdLine.setData(m.macd);
      seriesRef.current.macdSignal.setData(m.signal);
    }
    // ATR
    const atrChart = chartsRef.current.atr;
    if (atrChart && inds.includes('ATR')) {
      if (!seriesRef.current.atr) {
        seriesRef.current.atr = atrChart.addLineSeries({ color: '#e91e63', lineWidth: 2 });
      }
      seriesRef.current.atr.setData(atr(candles, 14));
    }
  }, []);

  // Crear gráficos una sola vez
  useEffect(() => {
    if (!mainRef.current) return;

    const main = createChart(mainRef.current, { ...baseChartOptions, width: mainRef.current.clientWidth, height: 460 });
    const candleSeries = main.addCandlestickSeries({
      upColor: '#00d4aa', downColor: '#ff5f57',
      borderUpColor: '#00d4aa', borderDownColor: '#ff5f57',
      wickUpColor: '#00d4aa88', wickDownColor: '#ff5f5788'
    });
    const volumeSeries = main.addHistogramSeries({
      color: '#2a4a5a', priceFormat: { type: 'volume' }, priceScaleId: ''
    });
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });

    chartsRef.current = { main };
    seriesRef.current = { candles: candleSeries, volume: volumeSeries, overlays: [] };

    const oscillators = [
      ['rsi', rsiRef, 130], ['macd', macdRef, 140], ['atr', atrRef, 120]
    ];
    oscillators.forEach(([key, ref, height]) => {
      if (!ref.current) return;
      const c = createChart(ref.current, { ...baseChartOptions, width: ref.current.clientWidth, height });
      chartsRef.current[key] = c;
      ref.current.style.display = 'none';
    });

    main.subscribeCrosshairMove(param => {
      if (!param.time || !param.point) return setLegend(null);
      const c = dataRef.current.find(x => x.time === param.time);
      if (c) setLegend(c);
    });

    const resize = () => {
      ['main', 'rsi', 'macd', 'atr'].forEach(key => {
        const chart = chartsRef.current[key];
        const map = { main: mainRef, rsi: rsiRef, macd: macdRef, atr: atrRef };
        const ref = map[key];
        if (chart && ref.current) chart.applyOptions({ width: ref.current.clientWidth });
      });
    };
    const observer = new ResizeObserver(resize);
    [mainRef, rsiRef, macdRef, atrRef].forEach(r => { if (r.current) observer.observe(r.current); });

    setReady(true);

    return () => {
      observer.disconnect();
      Object.values(chartsRef.current).forEach(c => { try { c.remove(); } catch {} });
      chartsRef.current = {};
      seriesRef.current = {};
    };
  }, []);

  // Cargar datos cuando cambia símbolo o timeframe (real, con fallback simulado)
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    const applyCandles = (candles, source) => {
      if (cancelled || !candles || candles.length < 2) return;
      dataRef.current = candles;
      seriesRef.current.candles?.setData(candles);
      seriesRef.current.volume?.setData(candles.map(c => ({ time: c.time, value: c.volume, color: c.close >= c.open ? '#0e3a33' : '#3a1518' })));
      chartsRef.current.main?.timeScale().fitContent();
      renderOscillators(activeIndicators, candles);
      rebuildIndicators(activeIndicators);
      redrawDrawings(drawings);
      setLegend(candles[candles.length - 1]);
      setDataSource(source);
    };

    setDataSource('Cargando datos reales...');
    fetch(`/api/chart-data?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`)
      .then(r => r.json())
      .then(data => {
        if (data?.candles?.length >= 2) applyCandles(data.candles, data.source || 'API');
        else throw new Error('respuesta vacía');
      })
      .catch(() => applyCandles(generateCandles(symbol, timeframe), 'Simulado (sin conexión)'));

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, timeframe, ready]);

  const redrawDrawings = useCallback((items) => {
    priceLinesRef.current.forEach(l => { try { l.series.removePriceLine(l.line); } catch {} });
    priceLinesRef.current = [];
    const series = seriesRef.current.candles;
    const candles = dataRef.current;
    if (!series || !candles.length) return;
    items.forEach(d => {
      const p = d.params || {};
      if (d.type === 'horizontal') {
        const price = p.price || candles[candles.length - 1].close;
        const line = series.createPriceLine({ price, color: '#ff5f57', lineWidth: 1, lineStyle: LineStyle.Solid, axisLabelVisible: true, title: 'Nivel' });
        priceLinesRef.current.push({ series, line });
      }
      if (d.type === 'rectangle') {
        const last = candles[candles.length - 1].close;
        [p.top || last * 1.02, p.bottom || last * 0.98].forEach(price => {
          const line = series.createPriceLine({ price, color: '#00d4aa', lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: true, title: 'Zona' });
          priceLinesRef.current.push({ series, line });
        });
      }
      if (d.type === 'trendline') {
        const t1 = candles[Math.max(0, candles.length - 30)].time;
        const t2 = candles[candles.length - 1].time;
        series.setMarkers([
          { time: t1, position: 'belowBar', color: '#00d4aa', shape: 'arrowUp', text: 'Inicio' },
          { time: t2, position: 'aboveBar', color: '#00d4aa', shape: 'arrowUp', text: 'Fin' }
        ]);
      }
    });
  }, []);

  const toggleIndicator = (type) => {
    setActiveIndicators(prev => {
      const next = prev.includes(type) ? prev.filter(x => x !== type) : [...prev, type];
      rebuildIndicators(next);
      renderOscillators(next, dataRef.current);
      return next;
    });
  };

  const addDrawing = (type) => {
    const last = dataRef.current[dataRef.current.length - 1];
    const params = type === 'horizontal' ? { price: last.close }
      : type === 'rectangle' ? { top: last.high * 1.005, bottom: last.low * 0.995 }
      : {};
    setDrawings(prev => {
      const next = [...prev, { type, params, created: Date.now() }];
      redrawDrawings(next);
      return next;
    });
    setMessage(`Herramienta "${type}" añadida`);
  };

  const clearDrawings = () => {
    redrawDrawings([]);
    setDrawings([]);
    seriesRef.current.candles?.setMarkers([]);
    setMessage('Dibujos eliminados');
  };

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('tv-pwa-layouts') || '[]');
      setSavedLayouts(stored);
    } catch { setSavedLayouts([]); }
  }, []);

  const saveLayout = () => {
    const name = layoutName.trim() || `Layout ${new Date().toLocaleString('es-ES')}`;
    const layout = { name, symbol, timeframe, indicators: activeIndicators, drawings, created: Date.now() };
    const stored = JSON.parse(localStorage.getItem('tv-pwa-layouts') || '[]');
    const next = [...stored.filter(l => l.name !== name), layout];
    localStorage.setItem('tv-pwa-layouts', JSON.stringify(next));
    setSavedLayouts(next);
    setMessage(`Layout "${name}" guardado`);
  };

  const loadLayout = (name) => {
    const layout = savedLayouts.find(l => l.name === name);
    if (!layout) return;
    setSymbol(layout.symbol || 'EURUSD');
    setTimeframe(layout.timeframe || '1D');
    setActiveIndicators(layout.indicators || []);
    setDrawings(layout.drawings || []);
    setLayoutName(name);
    setMessage(`Layout "${name}" cargado`);
  };

  const deleteLayout = (name) => {
    const next = savedLayouts.filter(l => l.name !== name);
    localStorage.setItem('tv-pwa-layouts', JSON.stringify(next));
    setSavedLayouts(next);
    setMessage(`Layout "${name}" eliminado`);
  };

  const indicatorButtons = ['SMA', 'EMA', 'RSI', 'MACD', 'BBANDS', 'VWAP', 'ATR'];

  return (
    <div className="chart-page">
      <div className="chart-toolbar">
        <div className="chart-toolbar-row">
          <label>
            Símbolo
            <select value={symbol} onChange={e => setSymbol(e.target.value)}>
              {SYMBOLS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <label>
            Temporalidad
            <select value={timeframe} onChange={e => setTimeframe(e.target.value)}>
              {TIMEFRAMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
          <span className="data-source" title="Origen de los datos">● {dataSource}</span>
          <div className="chart-legend">
            {legend ? (
              <>
                <span>O <b style={{ color: '#00d4aa' }}>{legend.open}</b></span>
                <span>H <b style={{ color: '#00d4aa' }}>{legend.high}</b></span>
                <span>L <b style={{ color: '#ff5f57' }}>{legend.low}</b></span>
                <span>C <b style={{ color: legend.close >= legend.open ? '#00d4aa' : '#ff5f57' }}>{legend.close}</b></span>
                <span>Vol <b>{legend.volume.toLocaleString()}</b></span>
              </>
            ) : <span>Pasa el cursor sobre el gráfico</span>}
          </div>
        </div>
        <div className="chart-toolbar-row">
          <span className="toolbar-label">Indicadores:</span>
          {indicatorButtons.map(type => (
            <button
              key={type}
              className={'tool-btn' + (activeIndicators.includes(type) ? ' active' : '')}
              onClick={() => toggleIndicator(type)}
            >{type}</button>
          ))}
        </div>
        <div className="chart-toolbar-row">
          <span className="toolbar-label">Dibujo:</span>
          <button className="tool-btn" onClick={() => addDrawing('trendline')}>📈 Tendencia</button>
          <button className="tool-btn" onClick={() => addDrawing('horizontal')}>➖ Nivel</button>
          <button className="tool-btn" onClick={() => addDrawing('rectangle')}>▭ Zona</button>
          <button className="tool-btn" onClick={clearDrawings}>🗑 Limpiar</button>
          <span className="toolbar-spacer" />
          <input
            value={layoutName}
            onChange={e => setLayoutName(e.target.value)}
            placeholder="Nombre del layout"
            className="layout-input"
          />
          <button className="tool-btn primary" onClick={saveLayout}>💾 Guardar</button>
          {savedLayouts.map(l => (
            <span key={l.name} className="layout-chip">
              <button onClick={() => loadLayout(l.name)}>{l.name}</button>
              <button onClick={() => deleteLayout(l.name)} title="Eliminar">✕</button>
            </span>
          ))}
        </div>
        {message && <div className="chart-message">{message}</div>}
      </div>

      <div className="chart-wrapper">
        <div ref={mainRef} style={{ width: '100%', height: 460 }} />
        <div ref={rsiRef} style={{ width: '100%', height: 130, borderTop: '1px solid #2a2a3a' }} />
        <div ref={macdRef} style={{ width: '100%', height: 140, borderTop: '1px solid #2a2a3a' }} />
        <div ref={atrRef} style={{ width: '100%', height: 120, borderTop: '1px solid #2a2a3a' }} />
      </div>
    </div>
  );
}

export default ChartPage;
