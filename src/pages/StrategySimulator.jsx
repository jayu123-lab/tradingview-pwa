import React, { useState, useEffect } from 'react';

// Simulador de estrategias con backtesting visual
function StrategySimulator() {
  const [strategies, setStrategies] = useState([]);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [backtestResults, setBacktestResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Estrategias por defecto
  const defaultStrategies = [
    {
      id: '1',
      name: 'RSI Overbought/Oversold',
      description: 'Compra cuando RSI < 30, vende cuando RSI > 70',
      indicator: 'RSI',
      parameters: { period: 14, oversold: 30, overbought: 70 },
      signals: [],
      performance: { totalTrades: 0, winRate: 0, profit: 0 }
    },
    {
      id: '2',
      name: 'MACD Crossover',
      description: 'Compra cuando MACD cruza por encima de signal, vende cuando cruza abajo',
      indicator: 'MACD',
      parameters: { fast: 12, slow: 26, signal: 9 },
      signals: [],
      performance: { totalTrades: 0, winRate: 0, profit: 0 }
    },
    {
      id: '3',
      name: 'Moving Average Crossover',
      description: 'Compra cuando MA rápido cruza MA lento al alza',
      indicator: 'SMA',
      parameters: { fastPeriod: 10, slowPeriod: 20 },
      signals: [],
      performance: { totalTrades: 0, winRate: 0, profit: 0 }
    }
  ];

  useEffect(() => {
    setStrategies(defaultStrategies);
  }, []);

  // Ejecutar backtest de una estrategia
  const runBacktest = async (strategy) => {
    setIsRunning(true);
    setCurrentStep(0);
    
    try {
      // Simular obtención de datos históricos
      const candles = generateHistoricalCandles(strategy.parameters);
      setCurrentStep(1);
      
      // Simular señales de trading
      const signals = generateSignals(candles, strategy);
      setCurrentStep(2);
      
      // Calcular rendimiento
      const results = calculatePerformance(signals);
      setCurrentStep(3);
      setBacktestResults({ ...results, strategy });
      
    } catch (error) {
      console.error('Error en backtest:', error);
      setBacktestResults({ error: 'Error en el backtest' });
    } finally {
      setIsRunning(false);
    }
  };

  // Generar velas históricas simuladas
  const generateHistoricalCandles = (params) => {
    const now = Date.now();
    const count = 100;
    const candles = [];
    const { period = 14 } = params;
    
    for (let i = count - 1; i >= 0; i--) {
      const time = now - i * 86400000; // Daily candles
      let basePrice = 100 + (Math.random() - 0.5) * 20;
      
      // Añadir algo de tendencia
      const trend = (count - i) * 0.01;
      basePrice += trend;
      
      const open = basePrice;
      const high = open * (1 + Math.random() * 0.02);
      const low = open * (1 - Math.random() * 0.02);
      const close = (high + low) / 2 + (Math.random() - 0.5) * 0.01;
      const volume = Math.floor(Math.random() * 100000) + 1000;
      
      candles.push({
        time,
        open: parseFloat(open.toFixed(5)),
        high: parseFloat(high.toFixed(5)),
        low: parseFloat(low.toFixed(5)),
        close: parseFloat(close.toFixed(5)),
        volume
      });
    }
    
    return candles;
  };

  // Generar señales basadas en la estrategia
  const generateSignals = (candles, strategy) => {
    const { indicator, parameters } = strategy;
    const newSignals = [];

    switch (indicator) {
      case 'RSI': {
        const { period: rsiPeriod = 14, oversold = 30, overbought = 70 } = parameters;
        // RSI simulado con media móvil suavizada para evitar ruido extremo
        let prevRsi = 50;
        for (let i = 1; i < candles.length; i++) {
          const change = (candles[i].close - candles[i - 1].close) / candles[i - 1].close;
          const rsi = Math.max(2, Math.min(98, prevRsi + change * 900));
          if (prevRsi < oversold && rsi >= oversold) {
            newSignals.push({ index: i, type: 'buy', price: candles[i].close, time: candles[i].time, reason: 'RSI salió de sobreventa' });
          } else if (prevRsi > overbought && rsi <= overbought) {
            newSignals.push({ index: i, type: 'sell', price: candles[i].close, time: candles[i].time, reason: 'RSI salió de sobrecompra' });
          }
          prevRsi = rsi;
        }
        break;
      }

      case 'MACD': {
        let prevDiff = 0;
        for (let i = 1; i < candles.length; i++) {
          const fast = emaSimple(candles.slice(0, i + 1).map(c => c.close), 12);
          const slow = emaSimple(candles.slice(0, i + 1).map(c => c.close), 26);
          const diff = fast - slow;
          if (prevDiff <= 0 && diff > 0) {
            newSignals.push({ index: i, type: 'buy', price: candles[i].close, time: candles[i].time, reason: 'MACD cruzó al alza' });
          } else if (prevDiff >= 0 && diff < 0) {
            newSignals.push({ index: i, type: 'sell', price: candles[i].close, time: candles[i].time, reason: 'MACD cruzó a la baja' });
          }
          prevDiff = diff;
        }
        break;
      }

      case 'SMA': {
        const { fastPeriod: fastMa = 10, slowPeriod: slowMa = 20 } = parameters;
        let prevDiff = 0;
        for (let i = slowMa; i < candles.length; i++) {
          const fastSum = candles.slice(i - fastMa, i).reduce((sum, c) => sum + c.close, 0);
          const slowSum = candles.slice(i - slowMa, i).reduce((sum, c) => sum + c.close, 0);
          const diff = fastSum / fastMa - slowSum / slowMa;
          if (prevDiff <= 0 && diff > 0) {
            newSignals.push({ index: i, type: 'buy', price: candles[i].close, time: candles[i].time, reason: 'Media rápida cruzó al alza' });
          } else if (prevDiff >= 0 && diff < 0) {
            newSignals.push({ index: i, type: 'sell', price: candles[i].close, time: candles[i].time, reason: 'Media rápida cruzó a la baja' });
          }
          prevDiff = diff;
        }
        break;
      }
    }

    return newSignals;
  };

  const emaSimple = (values, period) => {
    const k = 2 / (period + 1);
    let prev = values.slice(0, Math.min(period, values.length)).reduce((a, b) => a + b, 0) / Math.min(period, values.length);
    for (let i = period; i < values.length; i++) prev = values[i] * k + prev * (1 - k);
    return prev;
  };

  // Calcular rendimiento del backtest usando los precios de entrada/salida
  const calculatePerformance = (signals) => {
    const initialCapital = 10000;
    if (!signals || signals.length === 0) {
      return { totalTrades: 0, winRate: 0, profit: 0, finalBalance: initialCapital };
    }

    let balance = initialCapital;
    let entry = null;
    let totalTrades = 0;
    let winningTrades = 0;

    for (const signal of signals) {
      if (signal.type === 'buy' && entry === null) {
        entry = signal.price;
      } else if (signal.type === 'sell' && entry !== null) {
        const pnl = balance * ((signal.price - entry) / entry);
        balance += pnl;
        totalTrades++;
        if (pnl > 0) winningTrades++;
        entry = null;
      }
    }

    const profit = balance - initialCapital;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    return {
      totalTrades,
      winRate: Math.round(winRate * 100) / 100,
      profit: Math.round(profit * 100) / 100,
      finalBalance: Math.round(balance * 100) / 100
    };
  };

  // Comprar señal
  const handleBuy = (signal) => {
    // En una implementación real, esto abriría una posición
    console.log('Compra ejecutada:', signal);
    setSelectedStrategy(prev => prev ? null : selectedStrategy);
  };

  // Vender señal
  const handleSell = (signal) => {
    console.log('Venta ejecutada:', signal);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '100%' }}>
      <h2 style={{ color: 'var(--accent)', marginBottom: '20px' }}>
        📈 Simulador de Estrategias
      </h2>
      
      <div style={{ 
        background: 'var(--card-bg)', 
        border: '1px solid var(--border)', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
          Estrategias Disponibles
        </h3>
        <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
          {strategies.map((strategy) => (
            <div 
              key={strategy.id} 
              style={{
                padding: '15px',
                borderRadius: '8px',
                border: '1px solid ' + (selectedStrategy?.id === strategy.id ? 'var(--accent)' : 'var(--border)'),
                background: selectedStrategy?.id === strategy.id ? 'rgba(0, 212, 170, 0.1)' : 'var(--bg-tertiary)',
                transition: 'all 0.3s ease'
              }}
              onClick={() => setSelectedStrategy(strategy)}
            >
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--accent)', fontSize: '14px' }}>{strategy.name}</h4>
              <p style={{ margin: '0', color: 'var(--text-secondary)', fontSize: '12px' }}>{strategy.description}</p>
              <p style={{ margin: '4px 0 0 0', color: 'var(--muted)', fontSize: '12px' }}>
                Parámetros: {JSON.stringify(strategy.parameters).replace(',', ', ')}
              </p>
            </div>
          ))}
        </div>
      </div>
      
      {selectedStrategy && (
        <div style={{ 
          background: 'var(--card-bg)', 
          border: '1px solid var(--border)', 
          borderRadius: '12px', 
          padding: '20px', 
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: 'var(--accent)', fontSize: '14px' }}>
            {selectedStrategy.name} - Backtest
          </h3>
          
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={() => runBacktest(selectedStrategy)}
              style={{
                padding: '10px 20px',
                background: isRunning ? 'var(--bg-tertiary)' : 'var(--accent)',
                color: isRunning ? 'var(--text-secondary)' : 'var(--bg-primary)',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: isRunning ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease'
              }}
              disabled={isRunning}
            >
              {isRunning ? 'Ejecutando...' : 'Ejecutar Backtest'}
            </button>
          </div>
          
          {backtestResults && !isRunning && (
            <div style={{ 
              background: 'var(--bg-tertiary)', 
              borderRadius: '8px', 
              padding: '15px', 
              marginTop: '15px'
            }}>
              <h4 style={{ margin: '0 0 10px 0', color: 'var(--accent)' }}>Resultados del Backtest</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <p style={{ margin: '5px 0', color: 'var(--text-primary)' }}>Total de Operaciones</p>
                  <h3 style={{ margin: '0', color: backtestResults.winRate > 50 ? 'var(--success)' : 'var(--danger)' }}>{backtestResults.totalTrades}</h3>
                </div>
                <div>
                  <p style={{ margin: '5px 0', color: 'var(--text-primary)' }}>Rendimiento</p>
                  <h3 style={{ margin: '0', color: 'var(--accent)' }}>{backtestResults.profit > 0 ? '+' : ''}{backtestResults.profit}</h3>
                </div>
              </div>
              <div style={{ marginTop: '15px' }}>
                <p style={{ margin: '5px 0', color: 'var(--text-primary)' }}>Tasa de Éxito</p>
                <h3 style={{ margin: '0', color: backtestResults.winRate > 50 ? 'var(--success)' : 'var(--danger)' }}>
                  {backtestResults.winRate}%
                </h3>
              </div>
            </div>
          )}
        </div>
      )}
      
      {!selectedStrategy && (
        <div style={{ 
          background: 'var(--card-bg)', 
          border: '1px solid var(--border)', 
          borderRadius: '12px', 
          padding: '20px', 
          textAlign: 'center'
        }}>
          <p style={{ color: 'var(--text-secondary)', margin: '0' }}>
            Selecciona una estrategia para ver su backtest
          </p>
        </div>
      )}
    </div>
  );
}

export default StrategySimulator;