# 🎬 YouTube Telegram Downloader

Un bot de Telegram para descargar videos y música de YouTube de forma rápida y sencilla.

## ✨ Características

- 🎵 Descargar audio en MP3
- 🎬 Descargar videos en MP4
- 🔄 Descargar ambos formatos simultáneamente
- 📊 Información del video (duración, canal, vistas)
- 🚀 Interfaz simple con botones
- 💾 Gestión automática de archivos

## 📋 Requisitos

- Node.js 14+
- npm o yarn
- Python 3.6+ (para yt-dlp)
- ffmpeg (para conversión de audio)
- Un token de bot de Telegram

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/rodriguezloisajuan-gif/youtube-telegram-downloader.git
cd youtube-telegram-downloader
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Instalar herramientas del sistema

**En Linux/macOS:**
```bash
# Instalar ffmpeg
brew install ffmpeg  # macOS
sudo apt-get install ffmpeg  # Ubuntu/Debian

# yt-dlp se instala con npm
```

**En Windows:**
```bash
# Descargar ffmpeg desde https://ffmpeg.org/download.html
# O usar chocolatey
choco install ffmpeg

# yt-dlp se instala con npm
```

### 4. Configurar variables de entorno

1. Copia el archivo `.env.example` a `.env`
```bash
cp .env.example .env
```

2. Edita `.env` y agrega tu token de Telegram:
```
TELEGRAM_BOT_TOKEN=tu_token_del_bot_aqui
```

**Para obtener un token:**
1. Abre [@BotFather](https://t.me/botfather) en Telegram
2. Escribe `/newbot`
3. Sigue las instrucciones
4. Copia el token generado

## 🎯 Uso

### Iniciar el bot

```bash
npm start
```

### Modo desarrollo con auto-reinicio

```bash
npm run dev
```

### Usar el bot en Telegram

1. Busca tu bot en Telegram por su nombre
2. Presiona `/start`
3. Envía un enlace de YouTube
4. Elige el tipo de descarga (Audio, Video o Ambos)
5. ¡Espera a que se complete la descarga!

## 📁 Estructura del proyecto

```
youtube-telegram-downloader/
├── src/
│   ├── index.js          # Archivo principal del bot
│   ├── downloader.js     # Lógica de descarga
│   └── handlers.js       # Manejadores de comandos
├── downloads/            # Carpeta de descargas (creada automáticamente)
├── .env.example          # Ejemplo de variables de entorno
├── .gitignore           # Archivos ignorados por git
├── package.json         # Dependencias del proyecto
└── README.md           # Este archivo
```

## ⚙️ Configuración avanzada

En el archivo `.env` puedes configurar:

```env
# Token del bot de Telegram
TELEGRAM_BOT_TOKEN=tu_token

# ID del chat del admin (para notificaciones)
ADMIN_CHAT_ID=tu_id

# Carpeta donde se guardarán las descargas
DOWNLOAD_FOLDER=downloads

# Tamaño máximo de archivo en MB
MAX_FILE_SIZE=100
```

## 🔧 Solución de problemas

### "yt-dlp: command not found"
```bash
# Reinstala las dependencias
npm install
```

### "ffmpeg: command not found"
- Linux: `sudo apt-get install ffmpeg`
- macOS: `brew install ffmpeg`
- Windows: Descarga desde https://ffmpeg.org/download.html

### El bot no responde
1. Verifica que el token sea correcto en `.env`
2. Asegúrate de tener conexión a internet
3. Reinicia el bot: `npm start`

### Error de descarga
- Verifica que el enlace sea válido
- Intenta con otro video
- Asegúrate de tener espacio en disco

## 📦 Dependencias principales

- **telegraf** - Framework para bots de Telegram
- **yt-dlp** - Descargador de YouTube
- **ffmpeg** - Procesamiento de audio/video
- **dotenv** - Gestión de variables de entorno

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/mejora`)
3. Commit tus cambios (`git commit -m 'Agrega mejora'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

## ⚠️ Disclaimer

Este bot es solo para uso personal y educativo. Respeta los derechos de autor y los términos de servicio de YouTube.

## 📞 Soporte

Si encuentras problemas o tienes sugerencias, abre un [Issue](https://github.com/rodriguezloisajuan-gif/youtube-telegram-downloader/issues).

---

Hecho con ❤️ por [@rodriguezloisajuan-gif](https://github.com/rodriguezloisajuan-gif)