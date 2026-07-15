const fs = require('fs-extra');

const MESSAGES = {
  START: `🎬 ¡Bienvenido al Descargador de YouTube!\n\nUsa este bot para descargar videos y música de YouTube directamente.\n\n📝 *Cómo usar:*\n1. Envíame un enlace de YouTube\n2. Elige si quieres descargar:\n   🎵 Audio (MP3)\n   🎬 Video (MP4)\n   🔄 Ambos\n\n💡 *Comando:* /help para más información`,

  HELP: `📖 *AYUDA*\n\n*Comandos disponibles:*\n/start - Mostrar mensaje de bienvenida\n/help - Mostrar esta ayuda\n\n*Cómo descargar:*\n1. Envía un enlace de YouTube\n2. Elige el tipo de descarga\n3. ¡Espera a que se complete!\n\n*Formatos soportados:*\n✅ YouTube\n✅ YouTube Shorts\n✅ Listas de reproducción (una a la vez)\n\n*Requisitos:*\n- Enlace válido de YouTube\n- Conexión a internet\n- Paciencia ⏳`,

  INVALID_URL: '❌ Por favor, envía un enlace válido de YouTube',
  PROCESSING: '⏳ Procesando tu solicitud...',
  SUCCESS_AUDIO: '✅ Audio descargado exitosamente',
  SUCCESS_VIDEO: '✅ Video descargado exitosamente',
  SUCCESS_BOTH: '✅ Audio y video descargados exitosamente',
  ERROR: '❌ Error al descargar. Intenta de nuevo más tarde'
};

/**
 * Manejo del comando /start
 */
async function handleStart(ctx) {
  try {
    await ctx.replyWithMarkdown(MESSAGES.START);
  } catch (error) {
    console.error('Error en handleStart:', error);
  }
}

/**
 * Manejo del comando /help
 */
async function handleHelp(ctx) {
  try {
    await ctx.replyWithMarkdown(MESSAGES.HELP);
  } catch (error) {
    console.error('Error en handleHelp:', error);
  }
}

/**
 * Manejo de descargas
 */
async function handleDownload(ctx, downloader) {
  const text = ctx.message.text;

  // Verificar si es una URL
  if (!downloader.isValidYoutubeUrl(text)) {
    await ctx.reply(MESSAGES.INVALID_URL);
    return;
  }

  // Obtener información del video
  const loadingMsg = await ctx.reply(MESSAGES.PROCESSING);

  try {
    const videoInfo = await downloader.getVideoInfo(text);
    
    // Crear teclado con opciones
    const keyboard = {
      inline_keyboard: [
        [
          { text: '🎵 Audio (MP3)', callback_data: `audio_${text}` },
          { text: '🎬 Video (MP4)', callback_data: `video_${text}` }
        ],
        [
          { text: '🔄 Ambos', callback_data: `both_${text}` }
        ]
      ]
    };

    // Mostrar información y opciones
    const infoText = `
📺 *${videoInfo.title}*

⏱ Duración: ${formatDuration(videoInfo.duration)}
👤 Canal: ${videoInfo.uploader}
👁 Vistas: ${formatViewCount(videoInfo.viewCount)}

¿Qué deseas descargar?`;

    await ctx.telegram.editMessageText(
      ctx.chat.id,
      loadingMsg.message_id,
      null,
      infoText,
      { parse_mode: 'Markdown', reply_markup: keyboard }
    );

    // Registrar callbacks para esta descarga
    ctx.session = ctx.session || {};
    ctx.session.lastUrl = text;

  } catch (error) {
    console.error('Error obteniendo información:', error);
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      loadingMsg.message_id,
      null,
      'ℹ️ No se pudo obtener información del video. ¿Qué deseas descargar?',
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🎵 Audio (MP3)', callback_data: `audio_${text}` },
              { text: '🎬 Video (MP4)', callback_data: `video_${text}` }
            ],
            [
              { text: '🔄 Ambos', callback_data: `both_${text}` }
            ]
          ]
        }
      }
    );
  }
}

/**
 * Manejo de callbacks (botones)
 */
async function handleCallback(ctx, downloader) {
  const { data } = ctx.callbackQuery;
  const [action, ...urlParts] = data.split('_');
  const url = urlParts.join('_');

  const processingMsg = await ctx.reply('⏳ Descargando, por favor espera...');

  try {
    let result;
    const maxRetries = 2;
    let retry = 0;

    while (retry < maxRetries) {
      try {
        switch (action) {
          case 'audio':
            result = await downloader.downloadAudio(url);
            break;
          case 'video':
            result = await downloader.downloadVideo(url);
            break;
          case 'both':
            result = await downloader.downloadBoth(url);
            break;
          default:
            throw new Error('Acción no reconocida');
        }
        break;
      } catch (error) {
        retry++;
        if (retry >= maxRetries) throw error;
        await new Promise(r => setTimeout(r, 2000)); // Esperar 2 segundos
      }
    }

    // Enviar archivo
    if (action === 'both') {
      // Enviar ambos
      if (result.results.audio?.filePath) {
        await ctx.replyWithAudio(
          { source: result.results.audio.filePath },
          { caption: `🎵 ${result.results.audio.fileName}` }
        );
      }
      if (result.results.video?.filePath) {
        await ctx.replyWithVideo(
          { source: result.results.video.filePath },
          { caption: `🎬 ${result.results.video.fileName}` }
        );
      }
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        processingMsg.message_id,
        null,
        MESSAGES.SUCCESS_BOTH
      );

      // Limpiar archivos
      if (result.results.audio?.filePath) downloader.cleanupFile(result.results.audio.filePath);
      if (result.results.video?.filePath) downloader.cleanupFile(result.results.video.filePath);
    } else if (action === 'audio') {
      await ctx.replyWithAudio(
        { source: result.filePath },
        { caption: `🎵 ${result.fileName}\n📦 Tamaño: ${downloader.formatFileSize(result.fileSize)}` }
      );
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        processingMsg.message_id,
        null,
        MESSAGES.SUCCESS_AUDIO
      );
      downloader.cleanupFile(result.filePath);
    } else if (action === 'video') {
      await ctx.replyWithVideo(
        { source: result.filePath },
        { caption: `🎬 ${result.fileName}\n📦 Tamaño: ${downloader.formatFileSize(result.fileSize)}` }
      );
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        processingMsg.message_id,
        null,
        MESSAGES.SUCCESS_VIDEO
      );
      downloader.cleanupFile(result.filePath);
    }

  } catch (error) {
    console.error('Error en descarga:', error);
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      processingMsg.message_id,
      null,
      `${MESSAGES.ERROR}\n\n📝 Detalles: ${error.message}`
    );
  }

  try {
    await ctx.answerCbQuery();
  } catch (e) {
    // Ignorar errores al responder callback
  }
}

/**
 * Manejo de errores
 */
async function handleError(ctx, error) {
  console.error('Error global:', error);
  try {
    await ctx.reply(`${MESSAGES.ERROR}\n\n📝 ${error.message || 'Intenta de nuevo'}`);
  } catch (e) {
    console.error('Error al enviar mensaje de error:', e);
  }
}

/**
 * Utilidades
 */
function formatDuration(seconds) {
  if (!seconds) return 'Desconocida';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

function formatViewCount(count) {
  if (!count) return '0';
  if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
  if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
  return count.toString();
}

module.exports = {
  handleStart,
  handleHelp,
  handleDownload,
  handleCallback,
  handleError
};