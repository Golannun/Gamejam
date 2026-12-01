import { fileURLToPath } from 'node:url';
import { Client } from 'file:///C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from 'file:///C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const client = new Client({ name: 'codex-jin-audio-upload', version: '1.0.0' });
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: ['C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/evomeme/bin/evomeme'],
  cwd: root,
}));

try {
  for (const file of ['jin-memory-home.mp3']) {
    const result = await client.callTool(
      {
        name: 'evomeme_upload_game_asset',
        arguments: {
          local_path: `${root}public/audio/${file}`,
          folder: 'wangchuan/audio',
          extension: 'mp3',
        },
      },
      undefined,
      { timeout: 600_000 },
    );
    console.log(JSON.stringify(result));
  }
} finally {
  await client.close();
}
