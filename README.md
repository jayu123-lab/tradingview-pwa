# TradingView-PWA

## Plataforma de Trading Gratuita e Ilimitada

Una Progressive Web App (PWA) personal para análisis financiero, gratuita y de código abierto.
Se ejecuta **localmente en tu PC**: no necesita Cloudflare ni ningún hosting de pago.

### Características Principales
- Gráficos de velas con `lightweight-charts`: forex, futuros, índices, bonos, cripto y materias primas
- Indicadores reales calculados en el cliente: SMA, EMA, RSI, MACD, Bandas de Bollinger, VWAP y ATR
- Herramientas de dibujo: línea de tendencia, nivel horizontal y zonas
- Simulador de estrategias con backtest sobre precios reales de las señales
- Editor Pine Script v5 con ejecución simulada y generación asistida
- Análisis de mercado (modo demo; introduce tu clave de Gemini en Configuración)
- Layouts guardados en `localStorage` e instalación como PWA
- Diseño futurista, sin suscripciones

### Tecnologías
- React 18 + Vite
- `lightweight-charts` v4
- API mock integrada en Vite (sin backend externo)
- CSS personalizado (sin dependencias de CDN)

### Configuración Rápida

```bash
# Clonar repositorio
git clone https://github.com/jayu123-lab/tradingview-pwa.git

# Entrar al directorio
cd tradingview-pwa

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
```

Abre **http://localhost:3000** en tu navegador.

> No hay que crear archivos `.env`: la clave de Gemini (si la usas) se introduce en la página **Configuración** y se guarda solo en tu navegador. Nunca se sube a GitHub.

### Scripts Disponibles
- `npm run dev` - Servidor de desarrollo en http://localhost:3000
- `npm run build` - Construir para producción (`dist/`)
- `npm run preview` - Previsualizar el build de producción

### Estado de la integración con Gemini
El repo no contiene claves API. Las llamadas a Gemini funcionan en **modo demo** (respuestas simuladas) para que la app sea completamente funcional sin credenciales. Para conectar tu propia clave de forma real, edita `src/services/gemini-service.js` y `vite.config.js` (middleware `/api/*`).

---

*Proyecto iniciado para reemplazar Tradingview/openMarket sin las restricciones de pago.*
