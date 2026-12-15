// Utilidades para manejo de gráficos y datos
export const formatNumber = (num) => {
  return num.toLocaleString('es-ES', { maximumFractionDigits: 2 });
};

export const timeframeMap = {
  '1m': '1 minuto',
  '5m': '5 minutos',
  '15m': '15 minutos',
  '1h': '1 hora',
  '4h': '4 horas',
  '1D': '1 Día',
  '1W': '1 Semana',
  '1M': '1 Mes'
};

export const getSymbolsFromWeb = async () => {
  // Esta función se conectará con la web del usuario para obtener símbolos
  // en tiempo real desde Tradingview
  try {
    // En una implementación real, aquí iría la llamada a la API del usuario
    // o al endpoint que obtenga los símbolos de su web empalmada con Tradingview
    return ['EURUSD', 'Gold', 'S&P 500', 'Bitcoin', 'Nasdaq 100', 'Dow Jones', 'US10Y'];
  } catch (error) {
    console.error('Error obteniendo símbolos:', error);
    // Símbolos por defecto si falla la conexión
    return ['EURUSD', 'Gold', 'S&P 500', 'Bitcoin', 'Nasdaq 100'];
  }
};