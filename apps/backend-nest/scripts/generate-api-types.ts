import type { GeneratorConfig } from '../src/utils/openApi-to-ts/types/openapi';

import * as fs from 'node:fs';
import * as path from 'node:path';

import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { openAPIConfig } from '../src/config/openapi.config';
import { PathCollector } from '../src/config/path-collector';
import { generateTypeScriptCode } from '../src/utils/openApi-to-ts';

async function bootstrap() {
  // Parse command line arguments
  const args = process.argv.slice(2);
  let outputPath = path.resolve(
    process.cwd(),
    '../../apps/web-antd/src/api/auto-api',
  );
  let createByTags = true;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--output' || args[i] === '-o') {
      outputPath = path.resolve(process.cwd(), args[i + 1]);
    }
    if (args[i] === '--no-tags') {
      createByTags = false;
    }
  }

  // Resolve absolute path
  const absoluteOutputPath = outputPath;
  console.log(`目标输出目录: ${absoluteOutputPath}`);

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const configService = app.get(ConfigService);
    const pathCollector = app.get(PathCollector);

    // Set path collector
    openAPIConfig.setPathCollector(pathCollector);

    console.log('正在生成 OpenAPI 文档...');
    const document = openAPIConfig.generateDocument();

    // Ensure output directory exists
    if (fs.existsSync(absoluteOutputPath)) {
      // Clean directory
      console.log('正在清理输出目录...');
      const files = fs.readdirSync(absoluteOutputPath);
      for (const file of files) {
        fs.unlinkSync(path.join(absoluteOutputPath, file));
      }
    } else {
      fs.mkdirSync(absoluteOutputPath, { recursive: true });
    }

    const apiPrefix = configService.get<string>('app.apiPrefix') || 'api';

    const config: Partial<GeneratorConfig> = {
      separateTypes: true,
      includeComments: true,
      generateIndex: true,
      generateUtils: false,
      functionNaming: 'snake_case',
      typeNaming: 'snake_case',
      createByTags,
      importTemplate: "import { request } from '#/api/request';",
      responseDataKey: 'data',
    };

    console.log('开始生成 TypeScript 代码...');
    const result = await generateTypeScriptCode(
      document as any,
      config,
      apiPrefix,
    );

    for (const file of result.files) {
      const filePath = path.join(absoluteOutputPath, file.filename);
      await fs.promises.writeFile(filePath, file.content, 'utf8');
      console.log(`已生成文件: ${file.filename}`);
    }

    console.log(
      `成功生成 ${result.files.length} 个文件到 ${absoluteOutputPath}`,
    );
  } catch (error) {
    console.error('生成失败:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
