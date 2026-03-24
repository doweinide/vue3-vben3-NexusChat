import type { GeneratorConfig } from '@/utils/openApi-to-ts/types/openapi';

import * as fs from 'node:fs';
import * as path from 'node:path';

import { openAPIConfig } from '@/config/openapi.config';
import { generateTypeScriptCode } from '@/utils/openApi-to-ts';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface GenerateTypescriptOptions {
  config?: Partial<GeneratorConfig>;
  createByTags?: boolean;
  outputExcludeTags?: string[];
  outputTags?: string[];
  outputPath?: string;
}

@Injectable()
export class OpenApiGeneratorService {
  private readonly logger = new Logger(OpenApiGeneratorService.name);

  constructor(private readonly configService: ConfigService) {}

  async generateTypescriptFiles(options?: boolean | GenerateTypescriptOptions) {
    const normalizedOptions: GenerateTypescriptOptions =
      typeof options === 'boolean'
        ? { createByTags: options }
        : (options ?? {});
    const configOverrides = normalizedOptions.config ?? {};
    const createByTags =
      normalizedOptions.createByTags ?? configOverrides.createByTags ?? false;
    const outputTags =
      normalizedOptions.outputTags ?? configOverrides.outputTags ?? [];
    const outputExcludeTags =
      normalizedOptions.outputExcludeTags ??
      configOverrides.outputExcludeTags ??
      [];
    const outputPath =
      normalizedOptions.outputPath ||
      process.env.API_TYPES_OUTPUT ||
      path.resolve(process.cwd(), '../../apps/web-antd/src/api/auto-api');
    try {
      this.logger.log('正在生成最新 OpenAPI 文档并保存 openapi.json...');
      const document = openAPIConfig.generateDocument();
      await this.cleanOutputDirectory(outputPath);
      await this.ensureDirectoryExists(outputPath);
      const apiPrefix =
        this.configService.get<string>('app.apiPrefix') || 'api';
      const config: Partial<GeneratorConfig> = {
        separateTypes: true,
        includeComments: true,
        generateIndex: true,
        generateUtils: false,
        functionNaming: 'snake_case',
        typeNaming: 'snake_case',
        importTemplate: "import { request } from '#/api/request';",
        responseDataKey: 'data',
        ...configOverrides,
        createByTags,
        outputExcludeTags,
        outputTags,
      };
      this.logger.log('开始生成 TypeScript 代码...');
      const result = await generateTypeScriptCode(
        document as any,
        config,
        apiPrefix,
      );
      const generatedFiles: string[] = [];
      for (const file of result.files) {
        const filePath = path.join(outputPath, file.filename);
        await fs.promises.writeFile(filePath, file.content, 'utf8');
        generatedFiles.push(file.filename);
        this.logger.log(`已生成文件: ${file.filename}`);
      }

      return {
        success: true,
        outputPath,
        generatedFiles,
        message: `成功生成 ${generatedFiles.length} 个文件`,
      };
    } catch (error) {
      this.logger.error('生成 TypeScript 文件失败:', error);
      throw error;
    }
  }

  private async cleanOutputDirectory(dirPath: string): Promise<void> {
    try {
      await fs.promises.access(dirPath);
      await fs.promises.rm(dirPath, { force: true, recursive: true });
      this.logger.log(`已清理输出目录: ${dirPath}`);
    } catch (error) {
      this.logger.log(`清理目录时出现错误（可能目录不存在）: ${error.message}`);
    }
  }

  private async ensureDirectoryExists(dirPath: string): Promise<void> {
    try {
      await fs.promises.access(dirPath);
    } catch {
      await fs.promises.mkdir(dirPath, { recursive: true });
      this.logger.log(`已创建输出目录: ${dirPath}`);
    }
  }
}
