// 自动生成的类型定义文件
// 请勿手动修改此文件

export type get_health_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export type get__response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export interface get_test_validation_request {
  params?: {
    page?: string;
    limit?: string;
  };
}
export type get_test_validation_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export interface post_test_validation_request {
  body: {
  name: string;
  email: string;
  age: number;
};
}
export type post_test_validation_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export interface get_test_validation_id_request {
  id: string;
}
export type get_test_validation_id_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export interface post_test_validation_id_request {
  id: string;
  body: {
  name?: string;
  email?: string;
  age?: number;
};
}
export type post_test_validation_id_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};
export type get_auth_menus_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  id: string;
  name: string;
  path?: string;
  component?: string;
  type: string;
  authCode?: string;
  pid?: string;
  status: number;
  meta?: any;
  createTime: string;
  updateTime: string;
  children?: any[];
}[];
};
export type get_auth_profile_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  /** 用户唯一标识符，使用 CUID 作为主键 */
  id: string;
  /** 用户名，必须唯一，用于登录认证 */
  username: string;
  /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
  email: string;
  /** 用户真实姓名 */
  name?: string;
  /** 用户头像 URL，可选字段，用于显示用户头像 */
  avatar?: string;
  /** 所属部门ID */
  deptId?: string;
  /** 用户账户状态：0-禁用，1-启用 */
  status: number;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 用户角色关联（多对多） */
  userRoles?: {
  /** 关联记录唯一标识 */
  id: string;
  /** 用户ID */
  userId: string;
  /** 角色ID */
  roleId: string;
  /** 分配时间 */
  assignedAt: string;
  /** 分配人ID */
  assignedBy?: string;
  /** 关联的角色信息 */
  role: {
  /** 角色唯一标识 */
  id: string;
  /** 角色名称（唯一） */
  name: string;
  /** 角色状态：0-禁用，1-启用 */
  status: number;
  /** 备注信息 */
  remark?: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
};
}[];
  /** 所属部门信息 */
  department?: {
  /** 部门唯一标识 */
  id: string;
  /** 部门名称（唯一） */
  name: string;
  /** 父级部门ID，支持树形结构 */
  pid?: string;
  /** 部门状态：0-禁用，1-启用 */
  status: number;
  /** 备注信息 */
  remark?: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
};
};
};
export interface post_auth_login_request {
  body: {
  /** 用户名，用于登录认证 */
  username: string;
  /** 用户密码 */
  password: string;
};
}
export type post_auth_login_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  /** JWT访问令牌 */
  access_token: string;
  /** 用户信息 */
  user: {
  /** 用户唯一标识符，使用 CUID 作为主键 */
  id: string;
  /** 用户名，必须唯一，用于登录认证 */
  username: string;
  /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
  email: string;
  /** 用户真实姓名 */
  name?: string;
  /** 用户头像 URL，可选字段，用于显示用户头像 */
  avatar?: string;
  /** 所属部门ID */
  deptId?: string;
  /** 用户账户状态：0-禁用，1-启用 */
  status: number;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 用户角色关联（多对多） */
  userRoles?: {
  /** 关联记录唯一标识 */
  id: string;
  /** 用户ID */
  userId: string;
  /** 角色ID */
  roleId: string;
  /** 分配时间 */
  assignedAt: string;
  /** 分配人ID */
  assignedBy?: string;
  /** 关联的角色信息 */
  role: {
  /** 角色唯一标识 */
  id: string;
  /** 角色名称（唯一） */
  name: string;
  /** 角色状态：0-禁用，1-启用 */
  status: number;
  /** 备注信息 */
  remark?: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
};
}[];
  /** 所属部门信息 */
  department?: {
  /** 部门唯一标识 */
  id: string;
  /** 部门名称（唯一） */
  name: string;
  /** 父级部门ID，支持树形结构 */
  pid?: string;
  /** 部门状态：0-禁用，1-启用 */
  status: number;
  /** 备注信息 */
  remark?: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
};
};
};
};
export interface post_upload_chunk_init_request {
  body: {
  /** 文件MD5值（用于分片标识和断点续传） */
  fileMd5: string;
  /** 原始文件名 */
  filename: string;
  /** 文件MIME类型 */
  mimeType: string;
  /** 文件总大小（字节） */
  totalSize: number;
  /** 单个分片大小（字节） */
  chunkSize: number;
  /** 分片总数 */
  totalChunks: number;
  /** 自定义上传子目录 */
  subDir?: string;
};
}
export type post_upload_chunk_init_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  /** 缺失分片索引列表（从0开始） */
  missing: number[];
};
};
export interface post_upload_chunk_merge_request {
  body: {
  /** 文件MD5值（目标文件唯一标识） */
  fileMd5: string;
  /** 原始文件名（用于扩展名补全） */
  filename: string;
  /** 文件MIME类型 */
  mimeType: string;
  /** 自定义上传子目录 */
  subDir?: string;
};
}
export type post_upload_chunk_merge_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  /** 原始文件名 */
  originalName: string;
  /** 系统保存的唯一文件名 */
  filename: string;
  /** 文件MD5值（用于去重） */
  md5: string;
  /** 文件大小（字节） */
  size: number;
  /** 文件MIME类型 */
  mimeType: string;
  /** 文件类别 */
  category: 'image' | 'video' | 'audio' | 'document';
  /** 文件可访问 URL */
  url: string;
  /** 静态资源相对路径 */
  path: string;
  /** 自定义上传子目录 */
  subDir?: string;
  /** 是否命中去重 */
  dedup?: boolean;
};
};
export interface post_upload_request {
  params?: {
    subDir?: string;
  };
  body: FormData;
}
export type post_upload_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应消息，描述操作结果 */
  message: string;
  /** 响应数据 */
  data: {
  files: {
  /** 原始文件名 */
  originalName: string;
  /** 系统保存的唯一文件名 */
  filename: string;
  /** 文件MD5值（用于去重） */
  md5: string;
  /** 文件大小（字节） */
  size: number;
  /** 文件MIME类型 */
  mimeType: string;
  /** 文件类别 */
  category: 'image' | 'video' | 'audio' | 'document';
  /** 文件可访问 URL */
  url: string;
  /** 静态资源相对路径 */
  path: string;
  /** 自定义上传子目录 */
  subDir?: string;
  /** 是否命中去重 */
  dedup?: boolean;
}[];
};
};
export interface post_upload_chunk_upload_request {
  params?: {
    fileMd5: string;
    index?: number;
    subDir?: string;
  };
  body: FormData;
}
export type post_upload_chunk_upload_response = {
  code?: number;
  message?: string;
  data?: Record<string, any>;
};