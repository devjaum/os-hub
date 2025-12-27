import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import path from 'path';
import fs from 'fs-extra';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    icon: './assets/icon', 
    prune: true, 
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({
      name: 'OSManager',
      setupIcon: './assets/icon.ico',
    }),
    new MakerZIP({}, ['darwin']),
    new MakerRpm({}),
    new MakerDeb({}),
  ],
  plugins: [
    new VitePlugin({
      build: [
        {
          entry: 'src/main.ts',
          config: 'vite.main.config.ts',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.ts',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.ts',
        },
      ],
    }),
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
  hooks: {
      packageAfterPrune: async (_config, buildPath) => {
        const modulesToCopy = ['better-sqlite3', 'bindings', 'file-uri-to-path'];

        console.log('--- INICIANDO CÓPIA MANUAL DE DEPENDÊNCIAS NATIVAS ---');

        for (const modName of modulesToCopy) {
          const source = path.join(__dirname, 'node_modules', modName);
          const dest = path.join(buildPath, 'node_modules', modName);

          if (await fs.pathExists(source)) {
            try {
              await fs.copy(source, dest);
              console.log(`[SUCESSO] Copiado: ${modName}`);
            } catch (e) {
              console.error(`[ERRO] Falha ao copiar ${modName}:`, e);
            }
          } else {
            console.warn(`[AVISO] Módulo não encontrado na origem: ${modName} (Pode não ser necessário se a versão do sqlite for nova)`);
          }
        }
        console.log('--- CÓPIA CONCLUÍDA ---');
      },
    },
};

export default config;