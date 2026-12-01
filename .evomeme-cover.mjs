import { fileURLToPath } from 'node:url';
import { Client } from 'file:///C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from 'file:///C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';

const bin = 'C:/Users/36318/AppData/Local/npm-cache/_npx/28511b0e31037978/node_modules/evomeme/bin/evomeme';
const root = fileURLToPath(new URL('.', import.meta.url));
const client = new Client({ name: 'codex-evomeme-cover', version: '1.0.0' });
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: [bin],
  cwd: root,
}));

try {
  const result = await client.callTool(
    {
      name: 'evomeme_generate_game_image',
      arguments: {
        prompt: 'Use the supplied main title-screen background as the direct visual basis for a 9:16 vertical mobile game store cover of 《忘川·争渡》. Preserve its exact visual world, composition language, characters, bridge, moon, torn-paper texture, charcoal black, parchment beige, desaturated blue, wine red and warm gold palette. Recompose and extend the original title-screen artwork vertically for portrait format without adding a different scene. Render the exact Chinese title 《忘川·争渡》 as a large bold elegant title with strong contrast and clear legibility, no gibberish. Keep the young Mengpo and the three souls recognizable. High detail, polished game store cover, mobile portrait poster, coherent with the original background, strong visual hierarchy, no watermark, no UI chrome, no small unreadable text.',
        reference_image_url: 'https://ap-evomeme-prod.tos-ap-southeast-1.volces.com/wangchuan/title-screen/150e0c62-a499-4d9f-8651-c1ddbcfbad0b.png',
        image_type: 'background',
        size: '1440x2560',
        image_model: 'asset-pro',
        background: 'opaque',
        workspace_dir: root,
      },
    },
    undefined,
    { timeout: 600_000 },
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await client.close();
}
