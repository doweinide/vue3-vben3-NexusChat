// 自动生成的类型定义文件
// 请勿手动修改此文件

export type get_auth_menus_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    authCode?: string;
    children?: any[];
    component?: string;
    createTime: string;
    id: string;
    meta?: any;
    name: string;
    path?: string;
    pid?: string;
    status: number;
    type: string;
    updateTime: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_auth_profile_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 创建时间 */
    createTime: string;
    /** 所属部门信息 */
    department?: {
      /** 创建时间 */
      createTime: string;
      /** 部门唯一标识 */
      id: string;
      /** 部门名称（唯一） */
      name: string;
      /** 父级部门ID，支持树形结构 */
      pid?: string;
      /** 备注信息 */
      remark?: string;
      /** 部门状态：0-禁用，1-启用 */
      status: number;
      /** 更新时间 */
      updateTime: string;
    };
    /** 所属部门ID */
    deptId?: string;
    /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
    email: string;
    /** 用户唯一标识符，使用 CUID 作为主键 */
    id: string;
    /** 用户真实姓名 */
    name?: string;
    /** 用户账户状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 用户名，必须唯一，用于登录认证 */
    username: string;
    /** 用户角色关联（多对多） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配人ID */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的角色信息 */
      role: {
        /** 创建时间 */
        createTime: string;
        /** 角色唯一标识 */
        id: string;
        /** 角色名称（唯一） */
        name: string;
        /** 备注信息 */
        remark?: string;
        /** 角色状态：0-禁用，1-启用 */
        status: number;
        /** 更新时间 */
        updateTime: string;
      };
      /** 角色ID */
      roleId: string;
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_auth_login_request {
  body: {
    /** 用户密码 */
    password: string;
    /** 用户名，用于登录认证 */
    username: string;
  };
}
export type post_auth_login_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** JWT访问令牌 */
    access_token: string;
    /** 用户信息 */
    user: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 创建时间 */
      createTime: string;
      /** 所属部门信息 */
      department?: {
        /** 创建时间 */
        createTime: string;
        /** 部门唯一标识 */
        id: string;
        /** 部门名称（唯一） */
        name: string;
        /** 父级部门ID，支持树形结构 */
        pid?: string;
        /** 备注信息 */
        remark?: string;
        /** 部门状态：0-禁用，1-启用 */
        status: number;
        /** 更新时间 */
        updateTime: string;
      };
      /** 所属部门ID */
      deptId?: string;
      /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
      email: string;
      /** 用户唯一标识符，使用 CUID 作为主键 */
      id: string;
      /** 用户真实姓名 */
      name?: string;
      /** 用户账户状态：0-禁用，1-启用 */
      status: number;
      /** 更新时间 */
      updateTime: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
      /** 用户角色关联（多对多） */
      userRoles?: {
        /** 分配时间 */
        assignedAt: string;
        /** 分配人ID */
        assignedBy?: string;
        /** 关联记录唯一标识 */
        id: string;
        /** 关联的角色信息 */
        role: {
          /** 创建时间 */
          createTime: string;
          /** 角色唯一标识 */
          id: string;
          /** 角色名称（唯一） */
          name: string;
          /** 备注信息 */
          remark?: string;
          /** 角色状态：0-禁用，1-启用 */
          status: number;
          /** 更新时间 */
          updateTime: string;
        };
        /** 角色ID */
        roleId: string;
        /** 用户ID */
        userId: string;
      }[];
    };
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
