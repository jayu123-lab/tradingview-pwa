# TradingView Personal PWA

## 📊 Plataforma de Trading Gratuita e Ilimitada

Una Progressive Web App (PWA) personal para análisis financiero, gratuita y de código abierto. Reemplaza Tradingview y openMarket sin las restricciones de pago. **Se ejecuta localmente en tu PC**: no requiere Cloudflare ni hosting de pago.

## ✨ Características Principales

1. **Gráficos de velas** con `lightweight-charts` y datos reales (Binance + Yahoo Finance), con fallback simulado
2. **Herramientas de dibujo**: línea de tendencia, niveles horizontales y zonas
3. **Personalización**: temas, layouts guardados en `localStorage`
4. **Indicadores reales**: SMA, EMA, RSI, MACD, Bandas de Bollinger, VWAP y ATR
5. **Simulador de estrategias** con backtest sobre precios de señales reales
6. **Editor Pine Script v5** con ejecución simulada y generación asistida
7. **Análisis de mercado con Gemini real** (configura tu clave en Configuración)
8. **Diseño futurista** e instalable como PWA
9. **Sin secretos en el código**: la clave se introduce en la UI y vive en tu navegador

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 18 + Vite
- **Gráficos**: `lightweight-charts` v4
- **IA**: Google Gemini API (modo demo por defecto)
- **Estilos**: CSS personalizado (sin CDN)
- **API**: mock integrada en Vite (sin backend externo)
- **PWA**: Service Worker + Manifest + iconos

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js >= 18.x
- npm

### Instalación

```bash
# 1. Clona el repositorio
git clone https://github.com/jayu123-lab/tradingview-pwa.git

# 2. Entra al directorio
cd tradingview-pwa

# 3. Instala dependencias
npm install

# 4. Ejecuta en desarrollo
npm run dev
```

Abre **http://localhost:3000**.

No hay que crear `.env`: la clave de Gemini (si la usas) se introduce en **Configuración** y se guarda únicamente en `localStorage`. Nunca se sube a GitHub.

### Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Construir para producción (`dist/`) |
| `npm run preview` | Previsualizar el build de producción |

## 🔧 Configuración

### API Key de Gemini

El repo no incluye claves. Introduce tu clave de Google AI Studio en **Configuración**: se guarda en `localStorage` y el middleware `/api/*` en `vite.config.js` la usa para llamar a Gemini real. Sin clave, las respuestas son simuladas.

### Símbolos Personalizados

Los símbolos por defecto están en `vite.config.js` (mockApiPlugin). Puedes añadir los tuyos en el array `symbols` y ajustar `generateCandles`.

## 📁 Estructura del Proyecto

```
tradingview-pwa/
├── src/
│   ├── api/          # Rutas mock de la API
│   ├── pages/        # Home, Chart, Editor, Config, Simulador, About
│   ├── services/     # Servicio Gemini
│   └── utils/        # Utilidades de gráficos
├── public/           # manifest.json, service-worker.js, iconos
├── scripts/          # Generador de iconos PNG
├── index.html        # Shell HTML + estilos
├── vite.config.js    # Vite + API mock integrada
└── package.json
```

## 🌟 Estado

### Completado ✅
- [x] Estructura del proyecto y build limpio
- [x] Gráficos con datos simulados y 8 símbolos
- [x] Indicadores técnicos calculados en cliente
- [x] Herramientas de dibujo
- [x] Simulador de estrategias con backtest
- [x] Editor Pine Script (modo demo)
- [x] Análisis de mercado (modo demo)
- [x] Layouts guardados
- [x] PWA instalable (manifest + service worker)

### Pendiente
- [ ] Conexión real con un proveedor de datos de mercado
- [ ] Ejecución real de Pine Script
- [ ] Llamadas reales a Gemini desde el cliente
- [ ] Múltiples gráficos simultáneos

## 🤝 Cómo Contribuir

1. Fork el repositorio
2. Crea tu rama (`git checkout -b feature/Mejoras`)
3. Commit tus cambios (`git commit -m 'Añadir mejora'`)
4. Push a la rama (`git push origin feature/Mejoras`)
5. Abre un Pull Request

## 📄 Licencia

MIT — Jayu Capital Labs.
