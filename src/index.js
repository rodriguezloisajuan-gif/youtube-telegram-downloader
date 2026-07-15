const { Telegraf } = require('telegraf');
const dotenv = require('dotenv');
const { YoutubeDownloader } = require('./downloader');
const { handleStart, handleHelp, handleDownload, handleCallback, handleError } = require('./handlers');

dotenv.config();

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const downloader = new YoutubeDownloader();

// Comandos
bot.command('start', handleStart);
bot.command('help', handleHelp);

// Manejo de mensajes con URLs
bot.on('message', async (ctx) => {
  try {
    await handleDownload(ctx, downloader);
  } catch (error) {
    console.error('Error en handleDownload:', error);
    await handleError(ctx, error);
  }
});

// Manejo de callbacks (botones)
bot.action(/^(audio|video|both)_/, async (ctx) => {
  try {
    await handleCallback(ctx, downloader);
  } catch (error) {
    console.error('Error en callback:', error);
    await handleError(ctx, error);
  }
});

// Manejo de errores globales
bot.catch((err, ctx) => {
  console.error('Error en el bot:', err);
  ctx.reply('❌ Ocurrió un error. Intenta de nuevo más tarde.').catch(e => console.error('Error enviando error:', e));
});

// Iniciar el bot
bot.launch();

console.log('🤖 Bot de Telegram iniciado correctamente');

// Manejo de interrupciones
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));