const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.glb': 'model/gltf-binary',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.ogg': 'audio/ogg',
  '.otf': 'font/otf',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

let gameServer = null;
let mainWindow = null;
let activeGameUrl = '';
let replacingMainWindow = false;
let displayPreferences = { mode: 'window', width: 1280, height: 720 };
const DISPLAY_MODES = new Set(['window', 'frameless', 'fullscreen']);
const RESOLUTIONS = new Set(['1280x720', '1600x900', '1920x1080']);

function normalizeDisplayPreferences(value) {
  const candidate = value && typeof value === 'object' ? value : {};
  const mode = DISPLAY_MODES.has(candidate.mode) ? candidate.mode : displayPreferences.mode;
  const [fallbackWidth, fallbackHeight] = String(candidate.resolution || `${displayPreferences.width}x${displayPreferences.height}`).split('x');
  const resolution = `${Number(fallbackWidth)}x${Number(fallbackHeight)}`;
  const acceptedResolution = RESOLUTIONS.has(resolution) ? resolution : `${displayPreferences.width}x${displayPreferences.height}`;
  const [width, height] = acceptedResolution.split('x').map(Number);
  return { mode, width, height };
}

function registerDisplaySettingsIpc() {
  ipcMain.handle('desktop:get-display-settings', () => ({ ...displayPreferences }));
  ipcMain.on('desktop:set-display-settings', (_event, value) => {
    void applyDisplayPreferences(value).catch((error) => console.error('[display settings] apply failed', error));
  });
}

function createGameServer(rootDirectory) {
  const root = path.resolve(rootDirectory);

  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' });
        response.end();
        return;
      }

      let pathname;
      try {
        pathname = decodeURIComponent(new URL(request.url || '/', 'http://127.0.0.1').pathname);
      } catch {
        response.writeHead(400);
        response.end('Bad request');
        return;
      }

      const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const filePath = path.resolve(root, relativePath);
      const insideRoot = filePath === root || filePath.startsWith(`${root}${path.sep}`);

      if (!insideRoot) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }

      fs.stat(filePath, (statError, stat) => {
        if (statError || !stat.isFile()) {
          response.writeHead(404);
          response.end('Not found');
          return;
        }

        const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        response.writeHead(200, {
          'Cache-Control': 'no-cache',
          'Content-Length': stat.size,
          'Content-Type': contentType,
        });

        if (request.method === 'HEAD') {
          response.end();
          return;
        }

        const stream = fs.createReadStream(filePath);
        stream.on('error', () => {
          if (!response.headersSent) response.writeHead(500);
          response.end();
        });
        stream.pipe(response);
      });
    });

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      gameServer = server;
      resolve(server.address().port);
    });
  });
}

function installWindowShortcuts(window) {
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    if (input.key === 'F11') {
      event.preventDefault();
      window.setFullScreen(!window.isFullScreen());
      return;
    }

    if (input.key === 'Escape' && window.isFullScreen()) {
      event.preventDefault();
      window.setFullScreen(false);
      return;
    }

    if (!app.isPackaged && input.key === 'F12') {
      event.preventDefault();
      window.webContents.toggleDevTools();
    }
  });
}

async function createMainWindow(gameUrl) {
  activeGameUrl = gameUrl;
  const window = new BrowserWindow({
    width: displayPreferences.width,
    height: displayPreferences.height,
    minWidth: 960,
    minHeight: 540,
    useContentSize: true,
    frame: displayPreferences.mode !== 'frameless',
    show: false,
    backgroundColor: '#050507',
    autoHideMenuBar: true,
    title: '忘川录',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });
  mainWindow = window;

  installWindowShortcuts(window);

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) void shell.openExternal(url);
    return { action: 'deny' };
  });

  window.webContents.on('will-navigate', (event, url) => {
    if (url !== gameUrl) event.preventDefault();
  });

  window.once('ready-to-show', () => {
    if (window.isDestroyed()) return;
    window.show();
    if (displayPreferences.mode === 'fullscreen') window.setFullScreen(true);
  });
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
  });

  await window.loadURL(gameUrl);
}

async function recreateMainWindow() {
  if (!mainWindow || replacingMainWindow) return;
  const targetUrl = mainWindow.webContents.getURL() || activeGameUrl;
  const previousWindow = mainWindow;
  replacingMainWindow = true;
  try {
    previousWindow.destroy();
    await createMainWindow(targetUrl);
  } finally {
    replacingMainWindow = false;
  }
}

async function applyDisplayPreferences(value) {
  const next = normalizeDisplayPreferences(value);
  const previous = displayPreferences;
  const modeChanged = previous.mode !== next.mode;
  const sizeChanged = previous.width !== next.width || previous.height !== next.height;
  displayPreferences = next;
  if (!mainWindow || (!modeChanged && !sizeChanged)) return;

  if (next.mode === 'fullscreen') {
    if (modeChanged) {
      mainWindow.setFullScreen(true);
    } else if (sizeChanged) {
      mainWindow.setFullScreen(false);
      mainWindow.setContentSize(next.width, next.height);
      mainWindow.center();
      mainWindow.setFullScreen(true);
    }
    return;
  }
  if (modeChanged) {
    await recreateMainWindow();
    return;
  }
  mainWindow.setContentSize(next.width, next.height);
  mainWindow.center();
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  registerDisplaySettingsIpc();
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.golannun.wangchuanchronicles');
    Menu.setApplicationMenu(null);

    const distDirectory = path.join(app.getAppPath(), 'dist');
    if (!fs.existsSync(path.join(distDirectory, 'index.html'))) {
      throw new Error(`Game build not found: ${distDirectory}`);
    }

    const port = await createGameServer(distDirectory);
    await createMainWindow(`http://127.0.0.1:${port}/`);
  }).catch((error) => {
    console.error(error);
    app.quit();
  });

  app.on('window-all-closed', () => {
    if (!replacingMainWindow) app.quit();
  });

  app.on('will-quit', () => {
    gameServer?.close();
    gameServer = null;
  });
}
