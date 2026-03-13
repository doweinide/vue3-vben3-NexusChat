import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z as zRaw } from 'zod';
import * as zTypes from 'zod';

// Extend the original z instance with OpenAPI capabilities
extendZodWithOpenApi(zRaw);

// --------------------------------------------------------------------------
// Custom Utility Functions
// --------------------------------------------------------------------------

const emptyToUndefined = <T extends zTypes.ZodTypeAny>(schema: T) =>
  zRaw.preprocess((v) => (v === '' ? undefined : v), schema);

// --------------------------------------------------------------------------
// Custom Enhancements (overrides)
// --------------------------------------------------------------------------

const enhancedString = (...args: Parameters<typeof zRaw.string>) =>
  zRaw.string(...args);

const enhancedNumber = (...args: Parameters<typeof zRaw.number>) =>
  zRaw.coerce.number(...args);

const enhancedBoolean = (...args: Parameters<typeof zRaw.boolean>) =>
  zRaw.coerce.boolean(...args);

const enhancedDate = (...args: Parameters<typeof zRaw.date>) =>
  zRaw.coerce.date(...args);

// --------------------------------------------------------------------------
// Construct the Enhanced Zod Object
// --------------------------------------------------------------------------

const zProObject = {
  ...zRaw,
  string: enhancedString,
  number: enhancedNumber,
  boolean: enhancedBoolean,
  date: enhancedDate,
  emptyToUndefined,
  email: (message?: string) => zRaw.string().email(message),
};

// --------------------------------------------------------------------------
// Exports
// --------------------------------------------------------------------------

// 1. Export as 'z' (Value + Namespace)
export const z = zProObject;

export namespace z {
  export type infer<T extends zTypes.ZodTypeAny> = zTypes.infer<T>;

  export type ZodTypeAny = zTypes.ZodTypeAny;
  export type ZodRawShape = zTypes.ZodRawShape;

  // Explicitly handle ZodType/ZodSchema generics to support recursive schema definitions
  // We use 'any' for internal constraints to bypass strict checks while preserving the Output type
  export type ZodType<Output = any> = zTypes.ZodType<Output, any, any>;
  export type ZodSchema<Output = any> = zTypes.ZodSchema<Output, any, any>;

  // For other classes, simple aliases (behaving as Class<any>) are usually sufficient
  // unless explicit generic usage is found in the codebase.
  export type ZodObject = zTypes.ZodObject;
  export type ZodArray = zTypes.ZodArray;
  export type ZodEnum = zTypes.ZodEnum;
  export type ZodOptional = zTypes.ZodOptional;
  export type ZodNullable = zTypes.ZodNullable;
  export type ZodString = zTypes.ZodString;
  export type ZodNumber = zTypes.ZodNumber;
  export type ZodBoolean = zTypes.ZodBoolean;
  export type ZodDate = zTypes.ZodDate;
  export type ZodError = zTypes.ZodError;

  export type ZodAny = zTypes.ZodAny;
  export type ZodUnknown = zTypes.ZodUnknown;
  export type ZodVoid = zTypes.ZodVoid;
  export type ZodUndefined = zTypes.ZodUndefined;
  export type ZodNull = zTypes.ZodNull;
  export type ZodNever = zTypes.ZodNever;
}

// 2. Export as 'zPro' (Value + Namespace)
export const zPro = zProObject;

export namespace zPro {
  export type infer<T extends zTypes.ZodTypeAny> = zTypes.infer<T>;
  export type ZodTypeAny = zTypes.ZodTypeAny;
  export type ZodRawShape = zTypes.ZodRawShape;

  export type ZodType<Output = any> = zTypes.ZodType<Output, any, any>;
  export type ZodSchema<Output = any> = zTypes.ZodSchema<Output, any, any>;

  export type ZodObject = zTypes.ZodObject;
  export type ZodArray = zTypes.ZodArray;
  export type ZodEnum = zTypes.ZodEnum;
  export type ZodOptional = zTypes.ZodOptional;
  export type ZodNullable = zTypes.ZodNullable;
  export type ZodString = zTypes.ZodString;
  export type ZodNumber = zTypes.ZodNumber;
  export type ZodBoolean = zTypes.ZodBoolean;
  export type ZodDate = zTypes.ZodDate;
  export type ZodError = zTypes.ZodError;

  export type ZodAny = zTypes.ZodAny;
  export type ZodUnknown = zTypes.ZodUnknown;
  export type ZodVoid = zTypes.ZodVoid;
  export type ZodUndefined = zTypes.ZodUndefined;
  export type ZodNull = zTypes.ZodNull;
  export type ZodNever = zTypes.ZodNever;
}

export default zPro;
