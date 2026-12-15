# TradingView Personal PWA

## 📊 Plataforma de Trading Gratuita e Ilimitada

Una Progressive Web App (PWA) personal para análisis financiero, totalmente gratuita y de código abierto. Reemplaza Tradingview y openMarket sin las restricciones de pago.

## ✨ Características Principales

1. **Gráficos en Tiempo Real** - Símbolos de Tradingview (Futuros, Forex, Índices, Bonos, Crypto)
2. **Todas las Funciones de Dibujo** - Igual que Tradingview y openMarket
3. **Personalización Profunda** - Temas, layouts, configuraciones guardadas
4. **Ilimitados Gráficos** - Abre tantos gráficos como desees
5. **Simulador de Estrategias** - Backtesting y paper trading
6. **Todos los Indicadores** - Indicadores técnicos completos
7. **Editor de Código Pine Script** - Crea tus propios indicadores
8. **Inteligencia Artificial Gemini** - Análisis de mercado gratuito
9. **Diseño Futurista** - Interfaz PWA moderna y atractiva
10. **Alojamiento en Cloudflare** (o cualquier hosting estático)
11. **Símbolos desde Web del Usuario** - Empalmado con tu página web

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 18 + TypeScript + Vite
- **Gráficos**: TradingView Lightweight Charts
- **IA**: Google Gemini API (gratuita)
- **Estilos**: Tailwind CSS (via CDN) + CSS personalizado
- **Hosting**: Cloudflare Pages / GitHub Pages / Cualquier hosting estático
- **PWA**: Service Worker + Manifest

## 🚀 Quick Start

### Prerrequisitos

- Node.js >= 18.x
- npm o yarn

### Instalación

```bash
# 1. Clona el repositorio
git clone https://github.com/tu-usuario/tradingview-pwa.git

# 2. Entra al directorio
cd tradingview-pwa

# 3. Instala dependencias
npm install

# 4. Configura tu API key de Gemini
# Copia .env.example a .env y agrega tu clave
cp .env.example .env
# Edita .env y pon TU_API_KEY_AQUI (obtenla gratis en Google AI Studio)

# 5. Ejecuta en desarrollo
npm run dev
```

### Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Construir para producción |
| `npm run preview` | Previsualizar build de producción |

## 🔧 Configuración

### API Key de Gemini

El proyecto usa la API gratuita de Gemini. Obtén tu clave y agrégala al archivo `.env`:

```
VITE_GEMINI_API_KEY=TU_API_KEY_AQUI
```

### Símbolos Personalizados

La aplicación se conecta con la web del usuario para obtener símbolos en tiempo real. Para configurar símbolos desde tu web:

1. Modifica `src/services/gemini-service.js` para tu endpoint
2. O agrega tus símbolos en `src/api/routes.js`

### Despliegue en Cloudflare Pages

```bash
# 1. Build
npm run build

# 2. Desplegar
npm install -g cloudflare-cli
wrangler pages project create tradingview-pwa

# 3. Conectar repositorio
# O usar el dashboard de Cloudflare Pages
```

## 📁 Estructura del Proyecto

```
tradingview-pwa/
├── src/              # Código fuente
│   ├── api/          # Rutas de la API
│   ├── components/   # Componentes reutilizables
│   ├── pages/        # Páginas de la aplicación
│   ├── services/     # Servicios (Gemini, charting)
│   ├── utils/        # Utilidades
│   └── styles/       # Estilos CSS
├── public/           # Archivos estáticos
├── vite.config.js    # Configuración de Vite
├── package.json      # Dependencias
├── .gitignore        # Archivos para ignorar
└── index.html        # Punto de entrada HTML
```

## 🌟 Roadmap de Desarrollo

### Fase 1: Básico ✅
- [x] Estructura del proyecto
- [x] Conexión con símbolos de la web
- [x] Integración Gemini AI
- [x] Editor Pine Script básico

### Fase 2: Funcionalidades Core
- [ ] Gráficos en tiempo real con Lightweight Charts
- [ ] Simulador de estrategias
- [ ] Indicadores técnicos completos
- [ ] Todas las herramientas de dibujo

### Fase 3: Features Avanzadas
- [ ] Múltiples gráficos simultáneos
- [ ] Guardado de layouts personalizados
- [ ] Backtesting avanzado
- [ ] Comunidad y compartir análisis
- [ ] Modo oscuro/claro automático

### Fase 4: PWA y Despliegue
- [] Service Worker completo
- [] Push notifications
- [] Instalación en dispositivos móviles
- [] Optimización para Cloudflare

## 🤝 Cómo Contribuir

1. Fork el repositorio
2. Crea tu rama (`git checkout -b feature/Mejoras`)
3. Commit tus cambios (`git commit -m 'Añadir mejora'` )
4. Push a la rama (`git push origin feature/Mejoras`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Contacto

- **Proyecto**: Jayu Capital Labs
- **Desarrollado para**: Uso personal y comunidad de trading
- **API Gemini**: Gratuita y ilimitada para este caso de uso

---

⭐ **Si te gusta este proyecto, considera dejar una estrella en GitHub!**