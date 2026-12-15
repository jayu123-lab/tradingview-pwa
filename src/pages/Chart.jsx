import React, { useRef, useEffect, useState } from 'react';

// Componente gráfico avanzado con TradingView Lightweight Charts
// y indicadores técnicos integrados

const LightweightCharts = window.LightweightCharts || {};

function ChartPage() {
  const chartContainerRef = useRef(null);
  const [chart, setChart] = useState(null);
  const [symbolData, setSymbolData] = useState(null);
  const [indicators, setIndicators] = useState([]);
  const [drawings, setDrawings] = useState([]);
  const [layoutName, setLayoutName] = useState('');
  const [savedLayouts, setSavedLayouts] = useState([]);

  useEffect(() => {
    if (chartContainerRef.current && LightweightCharts) {
      const chart = LightweightCharts.createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 600,
        layout: {
          background: { type: 'solid', color: '#1a1a2e' },
          textColor: '#ffffff'
        },
        grid: {
          vertLines: { color: '#3e3e52' },
          horzLines: { color: '#3e3e52' },
          borderTop: false,
          borderBottom: false
        },
        rightPriceScale: {
          borderVisible: false,
          scaleMargins: { top: 0.1, bottom: 0.1 }
        },
        timeScale: {
          borderVisible: false,
          secondsVisible: false
        },
        localization: 'es-ES',
        rightPriceScale: { borderVisible: false }
      });
      setChart(chart);
      
      // Cargar datos y aplicar indicadores
      const initializeChart = async () => {
        try {
          // Obtener datos del símbolo
          const response = await fetch('/api/chart-data?symbol=EURUSD&timeframe=1D');
          const data = await response.json;
          
          if (chart && data.candles) {
            // Formato de datos de Lightweight Charts: [time, open, high, low, close, volume]
            const formattedCandles = data.candles.map(c => [
              c.time,
              c.open,
              c.high, 
              c.low,
              c.close,
              c.volume || 0
            ]);
            
            chart.set(formattedCandles);
            chart.applyOptions({
              layout: { background: { type: 'solid', color: '#1a1a2e' } }
            });
            
            setSymbolData({
              symbol: data.symbol,
              timeframe: data.timeframe,
              candles: formattedCandles
            });
            
            // Cargar layout guardado si existe
            loadSavedLayout('default');
          }
        } catch (error) {
          console.error('Error initializing chart:', error);
          // Datos por defecto
          const defaultCandles = [
            [1700000000000, 1.0800, 1.0850, 1.0790, 1.0820, 1000000],
            [1700086400000, 1.0820, 1.0870, 1.0810, 1.0850, 1200000],
            [1700172800000, 1.0850, 1.0900, 1.0840, 1.0880, 1100000]
          ];
          if (chart) {
            chart.set(defaultCandles);
          }
          setSymbolData({ symbol: 'EURUSD', timeframe: '1D', candles: defaultCandles });
        }
      };
      
      initializeChart();
    }
    
    return () => {
      if (chart) {
        chart.remove();
      }
    };
  }, []);
  
  // Cargar layout guardado desde localStorage
  const loadSavedLayout = (name) => {
    try {
      const stored = localStorage.getItem('tradingview-pwa-layouts');
      if (stored) {
        const layouts = JSON.parse(stored);
        const layout = layouts.find(l => l.name === name);
        if (layout && layout.indicators) {
          layout.indicators.forEach((indicator) => {
            addIndicator(indicator.type, indicator.params);
          });
          setSavedLayouts(layouts);
        }
      }
    } catch (e) {
      console.error('Error loading layout:', e);
    }
  };

  // Guardar layout actual en localStorage
  const saveLayout = () => {
    if (!chart) return;
    
    try {
      const stored = localStorage.getItem('tradingview-pwa-layouts');
      let layouts = [];
      
      if (stored) {
        layouts = JSON.parse(stored);
      }
      
      // Crear nombre de layout si no existe
      const layoutNameToUse = layoutName || `Layout ${Date.now()}`;
      
      // Crear representación del layout actual
      const currentLayout = {
        name: layoutNameToUse,
        indicators: indicators.map(ind => ({
          type: ind.type,
          params: ind.params
        })),
        drawings: drawings.map(d => ({
          type: d.type,
          created: d.created
        })),
        created: Date.now()
      };
      
      // Reemplazar layout existente o añadir nuevo
      const existingIndex = layouts.findIndex(l => l.name === currentLayout.name);
      if (existingIndex >= 0) {
        layouts[existingIndex] = currentLayout;
      } else {
        layouts.push(currentLayout);
      }
      
      localStorage.setItem('tradingview-pwa-layouts', JSON.stringify(layouts));
      setSavedLayouts(layouts);
      alert('Layout guardado exitosamente!');
    } catch (e) {
      console.error('Error saving layout:', e);
      alert('Error guardando el layout');
    }
  };

  // Cargar un layout existente
  const loadLayout = (layoutName) => {
    // Limpiar indicadores actuales
    if (chart) {
      // En una implementación real, limpiarías el gráfico aquí
    }
    setIndicators([]);
    setDrawings([]);
    loadSavedLayout(layoutName);
  };

  // Agregar indicador técnico
  const addIndicator = (indicatorType, params) => {
    if (!chart) return;
    
    let series = null;
    let overlay = true;
    let indicatorName = indicatorType;
    
    switch (indicatorType) {
      case 'SMA':
        // Promedio Móvil Simple - series superpuesta
        series = {
          title: 'SMA ' + (params.period || 20),
          color: '#00d4aa',
          lineWidth: 2,
          tooltip: false
        };
        break;
        
      case 'EMA':
        // Promedio Móvil Exponencial - series superpuesta
        series = {
          title: 'EMA ' + (params.period || 20),
          color: '#ff5f57',
          lineWidth: 2,
          tooltip: false
        };
        break;
        
      case 'RSI':
        // Índice de Fuerza Relativa - panel inferior
        overlay = false;
        // Crear línea de RSI en panel separado
        chart.insertTradingViewLabel('RSI-Indicator', 'RSI', {
          color: '#ffc107',
          lineWidth: 2,
          scale: {
            // RSI tiene escala 0-100
            origin: 50,
            min: 0,
            max: 100
          }
        });
        // Líneas de referencia
        chart.insertTradingViewLabel('overbought-line', 'Sobrecompra', {
          color: '#ff5f57',
          lineWidth: 1,
          axis: 'right',
          scale: { min: 0, max: 100 }
        });
        chart.insertTradingViewLabel('oversold-line', 'Sobreventa', {
          color: '#00d4aa',
          lineWidth: 1,
          axis: 'right',
          scale: { min: 0, max: 100 }
        });
        indicatorName = 'RSI';
        break;
        
      case 'MACD':
        // Convergencia/Divergencia de Médias Móviles
        series = {
          title: 'MACD',
          color: '#9b59b6',
          lineWidth: 2,
          tooltip: false
        };
        // Señal MACD
        chart.insertTradingViewLabel('macd-signal', 'Signal', {
          color: '#666666',
          lineWidth: 1,
          dashed: true
        });
        // Histograma
        chart.insertTradingViewLabel('macd-hist', 'Histogram', {
          color: '#00d4aa',
          lineWidth: 1,
          column: true
        });
        indicatorName = 'MACD';
        break;
        
      case 'BBANDS':
        // Bandas de Bollinger
        series = {
          title: 'Bandas BB ' + (params.period || 20),
          color: '#00d4aa',
          lineWidth: 2,
          tooltip: false
        };
        // Banda media
        chart.insertTradingViewLabel('bb-middle', 'Middle', {
          color: '#666666',
          lineWidth: 1,
          dashed: true
        });
        // Banda superior
        chart.insertTradingViewLabel('bb-top', 'Top', {
          color: '#00d4aa',
          lineWidth: 1
        });
        // Banda inferior
        chart.insertTradingViewLabel('bb-bottom', 'Bottom', {
          color: '#00d4aa',
          lineWidth: 1,
          dashed: true
        });
        indicatorName = 'BBANDS';
        break;
        
      case 'VWAP':
        // Volume Weighted Average Price
        series = {
          title: 'VWAP',
          color: '#ffc107',
          lineWidth: 2,
          tooltip: false
        };
        indicatorName = 'VWAP';
        break;
        
      case 'ATR':
        // Average True Range
        series = {
          title: 'ATR ' + (params.period || 14),
          color:'#e91e63',
          lineWidth: 1,
          tooltip: false
        };
        indicatorName = 'ATR';
        break;
        
      case 'PO':
        // Polarized Overlay - otro nombre para evitar conflictos
        series = {
          title: 'PO ' + (params.period || 14),
          color: '#9c27b0',
          lineWidth: 2,
          tooltip: false
        };
        break;
    }
    
    if (series) {
      // Agregar serie al gráfico
      chart.addLineSeries({
        seriesName: series.title,
        color: series.color,
        lineWidth: series.lineWidth,
        tooltip: series.tooltip
      });
    }
    
    if (!overlay && indicatorType === 'RSI') {
      // Para RSI, ya manejamos las líneas arriba
    }
    
    // Actualizar estado de indicadores
    setIndicators(prev => [...prev, { type: indicatorType, params: { ...params, name: indicatorName } }]);
    
    const newDrawings = [...drawings, { type: indicatorType, created: Date.now() }];
    setDrawings(newDrawings);
  };

  // Herramientas de dibujo
  const addDrawing = (type, params) => {
    if (!chart) return;
    
    switch (type) {
      case 'trendline':
        chart.drawTrendLine({
          points: params.points,
          color: params.color || '#00d4aa',
          lineWidth: params.lineWidth || 2
        });
        break;
        
      case 'horizontal':
        chart.drawHorizontalLine({
          price: params.price,
          color: params.color || '#ff5f57',
          lineWidth: params.lineWidth || 1,
          axis: params.axis || 'left'
        });
        break;
        
      case 'rectangle':
        chart.drawRectangle({
          top: params.top,
          bottom: params.bottom,
          left: params.left,
          right: params.right,
          color: params.color || '#00d4aa',
          lineWidth: params.lineWidth || 1,
          borderColor: params.borderColor || '#00d4aa'
        });
        break;
    }
    
    const newDrawings = [...drawings, { type, created: Date.now() }];
    setDrawings(newDrawings);
  };

  // Cambiar símbolo
  const changeSymbol = async (symbol) => {
    if (!chart) return;
    
    try {
      const response = await fetch(`/api/chart-data?symbol=${symbol}&timeframe=1D`);
      const data = await response.json;
      
      if (data.candles && chart) {
        const formattedCandles = data.candles.map(c => [
          c.time,
          c.open,
          c.high, 
          c.low,
          c.close,
          c.volume || 0
        ]);
        
        chart.set(formattedCandles);
        setSymbolData({
          symbol: data.symbol,
          timeframe: data.timeframe,
          candles: formattedCandles
        });
      }
    } catch (error) {
      console.error('Error changing symbol:', error);
    }
  };

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div style={{ padding: '20px', marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 15px 0', color: 'var(--accent)' }}>
          📊 {symbolData?.symbol} - {symbolData?.timeframe}
        </h3>
        
        // Selector de símbolo
        <select 
          onChange={(e) => changeSymbol(e.target.value)}
          style={{
            padding: '8px 16px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            marginRight: '10px',
            fontFamily: 'JetBrains Mono, monospace'
          }}
        >
          <option value="EURUSD">EUR/USD</option>
          <option value="Gold">Oro (XAUUSD)</option>
          <option value="SPX">S&P 500</option>
          <option value="BTC">Bitcoin (BTCUSD)</option>
          <option value="NAS100">Nasdaq 100</option>
          <option value="DJI">Dow Jones</option>
          <option value="US10Y">Bonos 10A</option>
          <option value="WTI">Petróleo WTI</option>
        </select>
        
        // Botón de guardado de layout
        <button
          onClick={() => setLayoutName(prompt('Nombre del layout:'))}
          style={{
            padding: '8px 16px',
            background: 'var(--accent)',
            color: 'var(--bg-primary)',
            border: 'none',
            borderRadius: '6px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Guardar Layout
        </button>
        
        // Selector de layouts guardados
        {savedLayouts.length > 0 && (
          <div style={{ marginLeft: '20px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Layouts:</span>
            {savedLayouts.map((layout) => (
              <button
                key={layout.name}
                onClick={() => loadLayout(layout.name)}
                style={{
                  margin: '2px 4px',
                  padding: '4px 8px',
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  fontSize: '11px',
                  cursor: 'pointer'
                }}
              >
                {layout.name}
              </button>
            ))}
          </div>
        )}
      </div>
      
      <div ref={chartContainerRef} style={{ height: '600px', width: '100%' }}>
        {chart ? (
          <div>
            <h3 style={{ margin: '10px', color: '#00d4aa' }}>
              {symbolData?.symbol} - {symbolData?.timeframe}
            </h3>
            <p style={{ margin: '5px', color: '#666' }}>
              Indicadores: {indicators.length} | Dibujos: {drawings.length}</p>
            <button 
              onClick={() => addIndicator('SMA', { period: 20 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              SMA 20
            </button>
            <button 
              onClick={() => addIndicator('EMA', { period: 20 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              EMA 20
            </button>
            <button 
              onClick={() => addIndicator('RSI', { period: 14 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              RSI 14
            </button>
            <button 
              onClick={() => addIndicator('MACD', { fast: 12, slow: 26, signal: 9 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              MACD
            </button>
            <button 
              onClick={() => addIndicator('BBANDS', { period: 20, stdDev: 2 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              BBands 20/2
            </button>
            <button 
              onClick={() => addIndicator('VWAP', {})}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              VWAP
            </button>
            <button 
              onClick={() => addIndicator('ATR', { period: 14 })}
              style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}
            >
              ATR 14
            </button>
            <br />
            <button onClick={() => addDrawing('trendline', { points: [[0, 1], [100, 1]], color: '#00d4aa' })} style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}>
              Tendencia
            </button>
            <button onClick={() => addDrawing('horizontal', { price: 1.09, color: '#ff5f57' })} style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}>
              Nivel
            </button>
            <button onClick={() => addDrawing('rectangle', { top: 0, bottom: 100, left: 0, right: 100 })} style={{ margin: '5px', padding: '8px 16px', background: 'var(--card-bg)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px' }}>
              Zona
            </button>
            <button onClick={saveLayout} style={{ marginTop: '10px', padding: '8px 16px', background: 'var(--accent)', color: 'var(--bg-primary)', border: 'none', borderRadius: '6px', fontWeight: '500' }}>
              💾 Guardar Layout
            </button>
          </div>
        ) : (
          <div style={{ color: '#666', padding: '20px' }}>Cargando gráfico...</div>
        )}
      </div>
    </div>
  );
}

export default ChartPage;