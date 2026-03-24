import type { GeneratorOutputTarget } from '@/utils/openApi-to-ts/types/openapi';
import type { INestApplication } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { OpenApiGeneratorService } from '../modules/docs/openapi-generator/openapi-generator.service';

/**
 * 自动生成 API 类型的入口参数
 * - outputPath: 兼容旧参数，支持单路径或路径数组
 * - outputTargets: 推荐新参数，支持每个目标独立配置
 */
interface AutoGenerateApiTypesOptions {
  app: INestApplication;
  configService: ConfigService;
  createByTags?: boolean;
  outputPath?: string | string[];
  outputTargets?: GeneratorOutputTarget[];
}

/**
 * 解析环境变量中的多输出路径
 * 允许使用逗号或分号分隔
 */
function parseOutputPaths(raw?: string): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(/[;,]/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * 解析旧版 outputPath 参数与环境变量兜底
 * 优先级：入参 outputPath > API_TYPES_OUTPUTS > API_TYPES_OUTPUT > fallbackPath
 */
function resolveOutputPaths(
  outputPath?: string | string[],
  fallbackPath?: string,
): string[] {
  if (Array.isArray(outputPath)) {
    return [...new Set(outputPath.filter(Boolean).map((item) => item.trim()))];
  }
  if (typeof outputPath === 'string' && outputPath.trim()) {
    return [outputPath.trim()];
  }
  const fromEnvArray = parseOutputPaths(process.env.API_TYPES_OUTPUTS);
  if (fromEnvArray.length > 0) {
    return [...new Set(fromEnvArray)];
  }
  if (process.env.API_TYPES_OUTPUT?.trim()) {
    return [process.env.API_TYPES_OUTPUT.trim()];
  }
  if (fallbackPath?.trim()) {
    return [fallbackPath.trim()];
  }
  return [];
}

/**
 * 统一解析输出目标列表
 * - 若传入 outputTargets，则按目标去重并返回
 * - 否则兼容 outputPath 旧参数
 */
function resolveOutputTargets(
  options: AutoGenerateApiTypesOptions,
): GeneratorOutputTarget[] {
  if (options.outputTargets && options.outputTargets.length > 0) {
    const uniqueMap = new Map<string, GeneratorOutputTarget>();
    for (const target of options.outputTargets) {
      const normalized = target.outputPath?.trim();
      if (!normalized) {
        continue;
      }
      uniqueMap.set(normalized, { ...target, outputPath: normalized });
    }
    return [...uniqueMap.values()];
  }
  const outputPaths = resolveOutputPaths(
    options.outputPath,
    '../../playground/src/api/auto-api',
  );
  return outputPaths.map((outputPath) => ({ outputPath }));
}

/**
 * 判断是否启用自动生成
 * 默认仅在 development 启用，可通过 AUTO_GEN_API_TYPES 显式开关
 */
function shouldAutoGenerate(configService: ConfigService): boolean {
  const nodeEnv = configService.get<string>('app.nodeEnv') || 'development';
  return (
    process.env.AUTO_GEN_API_TYPES === 'true' ||
    (nodeEnv === 'development' && process.env.AUTO_GEN_API_TYPES !== 'false')
  );
}

/**
 * 执行自动生成 API 类型
 * 支持多目标输出，每个目标可覆盖 tags 与生成配置
 */
export async function runAutoGenerateApiTypes(
  options: AutoGenerateApiTypesOptions,
) {
  const { app, configService } = options;
  if (!shouldAutoGenerate(configService)) {
    return;
  }
  const outputTargets = resolveOutputTargets(options);
  if (outputTargets.length === 0) {
    return;
  }
  const createByTags =
    options.createByTags ?? process.env.API_TYPES_CREATE_BY_TAGS !== 'false';
  const openApiGeneratorService = app.get(OpenApiGeneratorService);
  for (const target of outputTargets) {
    await openApiGeneratorService.generateTypescriptFiles({
      config: target.config,
      createByTags: target.createByTags ?? createByTags,
      outputExcludeTags: target.outputExcludeTags,
      outputPath: target.outputPath,
      outputTags: target.outputTags,
    });
  }
}
