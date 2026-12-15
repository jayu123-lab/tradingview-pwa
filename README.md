# TradingView-PWA

## Plataforma de Trading Gratuita e Ilimitada

Una Progressive Web App (PWA) personal para análisis financiero, totalmente gratuita y de código abierto.

### Características Principales
- Gráficos en tiempo real con símbolos de Tradingview
- Todas las funciones de dibujo de Tradingview y openMarket
- Simulador de estrategias
- Editor Pine Script v5
- Integración con Gemini AI (gratuita)
- Ilimitados gráficos
- Diseño futurista PWA
- Alojamiento en Cloudflare

### Tecnologías
- React 18 + TypeScript + Vite
- TradingView Lightweight Charts
- Google Gemini API
- Tailwind CSS

### Configuración Rápida

```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/tradingview-pwa.git

# Entrar al directorio
cd tradingview-pwa

# Instalar dependencias
npm install

# Configurar API key de Gemini
cp .env.example .env
# Edita .env y pon TU_API_KEY_AQUI (obtenla gratis en Google AI Studio)

# Ejecutar en desarrollo
npm run dev
```

### Scripts Disponibles
- `npm run dev` - Servidor desarrollo en http://localhost:3000
- `npm run build` - Construir para producción
- `npm run preview` - Previsualizar build producción

## Próximos Pasos
1. Configurar API key de Gemini
2. Conectar con símbolos de la web del usuario
3. Probar conexión con Gemini API
4. Desplegar en Cloudflare Pages

---

*Proyecto iniciado para reemplazar Tradingview/openMarket sin las restricciones de pago*