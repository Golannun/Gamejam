const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopSettings', {
  getDisplaySettings: () => ipcRenderer.invoke('desktop:get-display-settings'),
  setDisplaySettings: (settings) => ipcRenderer.send('desktop:set-display-settings', settings),
});
