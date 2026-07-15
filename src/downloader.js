const { exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const { promisify } = require('util');

const execAsync = promisify(exec);

class YoutubeDownloader {
  constructor(downloadFolder = 'downloads') {
    this.downloadFolder = downloadFolder;
    this.ensureDownloadFolder();
  }

  ensureDownloadFolder() {
    if (!fs.existsSync(this.downloadFolder)) {
      fs.mkdirSync(this.downloadFolder, { recursive: true });
    }
  }

  /**
   * Valida si es una URL de YouTube válida
   */
  isValidYoutubeUrl(url) {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube|youtu|youtube-nocookie)\.(com|be)\/\S+/;
    return youtubeRegex.test(url);
  }

  /**
   * Descarga solo el audio (música) de YouTube
   */
  async downloadAudio(url, videoTitle = null) {
    try {
      const downloadPath = path.join(this.downloadFolder, 'audio');
      fs.ensureDirSync(downloadPath);

      const outputTemplate = videoTitle 
        ? path.join(downloadPath, `${videoTitle}.%(ext)s`)
        : path.join(downloadPath, '%(title)s.%(ext)s');

      const command = `yt-dlp -f "bestaudio/best" -x --audio-format mp3 --audio-quality 192K -o "${outputTemplate}" "${url}"`;

      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 10 * 1024 * 1024,
        timeout: 300000
      });

      if (stderr) console.log('yt-dlp stderr:', stderr);

      // Obtener el archivo descargado
      const files = fs.readdirSync(downloadPath);
      const audioFile = files.find(f => f.endsWith('.mp3'));

      if (!audioFile) {
        throw new Error('No se pudo descargar el audio');
      }

      const filePath = path.join(downloadPath, audioFile);
      const fileSize = fs.statSync(filePath).size;

      return {
        success: true,
        filePath,
        fileName: audioFile,
        fileSize,
        type: 'audio'
      };
    } catch (error) {
      throw new Error(`Error descargando audio: ${error.message}`);
    }
  }

  /**
   * Descarga solo el video de YouTube
   */
  async downloadVideo(url, videoTitle = null) {
    try {
      const downloadPath = path.join(this.downloadFolder, 'video');
      fs.ensureDirSync(downloadPath);

      const outputTemplate = videoTitle 
        ? path.join(downloadPath, `${videoTitle}.%(ext)s`)
        : path.join(downloadPath, '%(title)s.%(ext)s');

      const command = `yt-dlp -f "best[ext=mp4]" -o "${outputTemplate}" "${url}"`;

      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 10 * 1024 * 1024,
        timeout: 600000
      });

      if (stderr) console.log('yt-dlp stderr:', stderr);

      // Obtener el archivo descargado
      const files = fs.readdirSync(downloadPath);
      const videoFile = files.find(f => f.endsWith('.mp4'));

      if (!videoFile) {
        throw new Error('No se pudo descargar el video');
      }

      const filePath = path.join(downloadPath, videoFile);
      const fileSize = fs.statSync(filePath).size;

      return {
        success: true,
        filePath,
        fileName: videoFile,
        fileSize,
        type: 'video'
      };
    } catch (error) {
      throw new Error(`Error descargando video: ${error.message}`);
    }
  }

  /**
   * Descarga ambos (audio y video)
   */
  async downloadBoth(url, videoTitle = null) {
    try {
      const results = {
        audio: null,
        video: null
      };

      // Descargar audio
      results.audio = await this.downloadAudio(url, videoTitle);

      // Descargar video
      results.video = await this.downloadVideo(url, videoTitle);

      return {
        success: true,
        results
      };
    } catch (error) {
      throw new Error(`Error descargando: ${error.message}`);
    }
  }

  /**
   * Obtiene información del video
   */
  async getVideoInfo(url) {
    try {
      const command = `yt-dlp -j "${url}"`;
      const { stdout } = await execAsync(command, { timeout: 30000 });
      
      const info = JSON.parse(stdout);
      return {
        title: info.title,
        duration: info.duration,
        thumbnail: info.thumbnail,
        uploader: info.uploader,
        viewCount: info.view_count
      };
    } catch (error) {
      throw new Error(`Error obteniendo información: ${error.message}`);
    }
  }

  /**
   * Limpia archivos descargados
   */
  cleanupFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.removeSync(filePath);
      }
    } catch (error) {
      console.error('Error limpiando archivo:', error);
    }
  }

  /**
   * Formatea el tamaño de archivo
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

module.exports = { YoutubeDownloader };