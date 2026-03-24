// 自动生成的类型定义文件
// 请勿手动修改此文件

export type get_health_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export type get__response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface get_test_validation_request {
  params?: {
    limit?: string;
    page?: string;
  };
}
export type get_test_validation_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface post_test_validation_request {
  body: {
    age: number;
    email: string;
    name: string;
  };
}
export type post_test_validation_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface get_test_validation_id_request {
  id: string;
}
export type get_test_validation_id_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface post_test_validation_id_request {
  body: {
    age?: number;
    email?: string;
    name?: string;
  };
  id: string;
}
export type post_test_validation_id_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface get_users_request {
  params?: {
    deptId?: string;
    email?: string;
    limit?: number;
    page?: number;
    status?: number;
    username?: string;
  };
}
export type get_users_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 用户创建时间，自动设置为当前时间 */
      createdAt: string;
      /** 所属部门信息 */
      department?: {
        /** 创建时间 */
        createTime: string;
        /** 部门唯一标识 */
        id: string;
        /** 部门名称 */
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
      status?: number;
      /** 用户信息最后更新时间，每次更新时自动更新 */
      updatedAt: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
      /** 用户角色关联（多对多） */
      userRoles?: {
        /** 分配时间 */
        assignedAt: string;
        /** 分配者ID（可选，记录是谁分配的角色） */
        assignedBy?: string;
        /** 关联记录唯一标识 */
        id: string;
        /** 关联的角色信息 */
        role?: {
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
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_users_request {
  body: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 所属部门ID */
    deptId?: string;
    /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
    email: string;
    /** 用户真实姓名 */
    name?: string;
    /** 用户密码，存储加密后的密码哈希值 */
    password: string;
    /** 角色ID列表 */
    roleIds?: string[];
    /** 用户账户状态：0-禁用，1-启用 */
    status?: number;
    /** 用户名，必须唯一，用于登录认证 */
    username: string;
  };
}
export type post_users_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 用户创建时间，自动设置为当前时间 */
    createdAt: string;
    /** 所属部门ID */
    deptId?: string;
    /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
    email: string;
    /** 用户唯一标识符，使用 CUID 作为主键 */
    id: string;
    /** 用户真实姓名 */
    name?: string;
    /** 用户密码，存储加密后的密码哈希值 */
    password: string;
    /** 用户账户状态：0-禁用，1-启用 */
    status?: number;
    /** 用户信息最后更新时间，每次更新时自动更新 */
    updatedAt: string;
    /** 用户名，必须唯一，用于登录认证 */
    username: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_users_id_request {
  id: string;
}
export type get_users_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 用户创建时间，自动设置为当前时间 */
    createdAt: string;
    /** 所属部门信息 */
    department?: {
      /** 创建时间 */
      createTime: string;
      /** 部门唯一标识 */
      id: string;
      /** 部门名称 */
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
    status?: number;
    /** 用户信息最后更新时间，每次更新时自动更新 */
    updatedAt: string;
    /** 用户名，必须唯一，用于登录认证 */
    username: string;
    /** 用户角色关联（多对多） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配者ID（可选，记录是谁分配的角色） */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的角色信息 */
      role?: {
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
export interface delete_users_id_request {
  id: string;
}
export type delete_users_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 删除成功消息 */
    message: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_users_id_request {
  body: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 所属部门ID */
    deptId?: string;
    /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
    email?: string;
    /** 用户真实姓名 */
    name?: string;
    /** 用户密码，存储加密后的密码哈希值 */
    password?: string;
    /** 角色ID列表 */
    roleIds?: string[];
    /** 用户账户状态：0-禁用，1-启用 */
    status?: number;
    /** 用户名，必须唯一，用于登录认证 */
    username?: string;
  };
  id: string;
}
export type patch_users_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 用户头像 URL，可选字段，用于显示用户头像 */
    avatar?: string;
    /** 用户创建时间，自动设置为当前时间 */
    createdAt: string;
    /** 所属部门ID */
    deptId?: string;
    /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
    email: string;
    /** 用户唯一标识符，使用 CUID 作为主键 */
    id: string;
    /** 用户真实姓名 */
    name?: string;
    /** 用户密码，存储加密后的密码哈希值 */
    password: string;
    /** 用户账户状态：0-禁用，1-启用 */
    status?: number;
    /** 用户信息最后更新时间，每次更新时自动更新 */
    updatedAt: string;
    /** 用户名，必须唯一，用于登录认证 */
    username: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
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
export interface post_system_dept_request {
  body: {
    /** 部门名称 */
    name: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status?: number;
  };
}
export type post_system_dept_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子级部门ID列表 */
    childrenIds?: string[];
    /** 创建时间 */
    createTime: string;
    /** 部门唯一标识 */
    id: string;
    /** 部门名称 */
    name: string;
    /** 父级部门ID */
    parentId?: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 部门下的用户 */
    users?: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 用户创建时间，自动设置为当前时间 */
      createdAt: string;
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
      /** 用户信息最后更新时间，每次更新时自动更新 */
      updatedAt: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_system_dept_list_request {
  params?: {
    limit?: number;
    name?: string;
    page?: number;
    pid?: string;
    status?: number;
  };
}
export type get_system_dept_list_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子级部门ID列表 */
    childrenIds?: string[];
    /** 创建时间 */
    createTime: string;
    /** 部门唯一标识 */
    id: string;
    /** 部门名称 */
    name: string;
    /** 父级部门ID */
    parentId?: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 部门下的用户 */
    users?: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 用户创建时间，自动设置为当前时间 */
      createdAt: string;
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
      /** 用户信息最后更新时间，每次更新时自动更新 */
      updatedAt: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_system_dept_id_request {
  id: string;
}
export type get_system_dept_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子级部门ID列表 */
    childrenIds?: string[];
    /** 创建时间 */
    createTime: string;
    /** 部门唯一标识 */
    id: string;
    /** 部门名称 */
    name: string;
    /** 父级部门ID */
    parentId?: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 部门下的用户 */
    users?: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 用户创建时间，自动设置为当前时间 */
      createdAt: string;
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
      /** 用户信息最后更新时间，每次更新时自动更新 */
      updatedAt: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_system_dept_id_request {
  id: string;
}
export type delete_system_dept_id_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface patch_system_dept_id_request {
  body: {
    /** 部门名称 */
    name?: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status?: number;
  };
  id: string;
}
export type patch_system_dept_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子级部门ID列表 */
    childrenIds?: string[];
    /** 创建时间 */
    createTime: string;
    /** 部门唯一标识 */
    id: string;
    /** 部门名称 */
    name: string;
    /** 父级部门ID */
    parentId?: string;
    /** 父级部门ID，支持树形结构 */
    pid?: string;
    /** 备注信息 */
    remark?: string;
    /** 部门状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 部门下的用户 */
    users?: {
      /** 用户头像 URL，可选字段，用于显示用户头像 */
      avatar?: string;
      /** 用户创建时间，自动设置为当前时间 */
      createdAt: string;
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
      /** 用户信息最后更新时间，每次更新时自动更新 */
      updatedAt: string;
      /** 用户名，必须唯一，用于登录认证 */
      username: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_knowledge_node_batch_move_request {
  body: {
    /** 知识树节点移动列表 */
    items: {
      /** 节点ID */
      id: string;
      /** 父节点ID */
      parentId?: string;
      /** 排序值 */
      sortOrder: number;
    }[];
  };
}
export type post_knowledge_node_batch_move_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 已移动节点数量 */
    movedCount: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type post_user_check_in_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否签到成功 */
    checked?: boolean;
    /** 签到日期 */
    checkInDate: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_knowledge_node_request {
  body: {
    /** 父节点ID */
    parentId?: string;
    /** 排序值 */
    sortOrder?: number;
    /** 节点标题 */
    title: string;
  };
}
export type post_knowledge_node_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子节点列表 */
    children?: any[];
    /** 创建时间 */
    createdAt: string;
    /** 知识节点ID */
    id: string;
    /** 节点层级 */
    level: number;
    /** 父节点ID */
    parentId?: string;
    /** 节点已练习题数 */
    practiceCount: number;
    /** 排序值 */
    sortOrder: number;
    /** 节点标题 */
    title: string;
    /** 节点总题数 */
    totalQuestions: number;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_notes_request {
  params?: {
    keyword?: string;
    limit?: number;
    nodeId?: string;
    page?: number;
    tag?: string;
  };
}
export type get_notes_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 笔记内容 */
      content: string;
      /** 创建时间 */
      createdAt: string;
      /** 笔记ID */
      id: string;
      /** 关联知识节点ID */
      nodeId?: string;
      /** 关联题目数 */
      questionCount: number;
      /** 来源类型 */
      sourceType: string;
      /** 笔记标签 */
      tag?: string;
      /** 笔记标题 */
      title: string;
      /** 更新时间 */
      updatedAt: string;
      /** 所属用户ID */
      userId: string;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_notes_request {
  body: {
    /** 笔记内容 */
    content: string;
    /** 知识节点ID */
    nodeId?: string;
    /** 来源类型 */
    sourceType?: 'doc' | 'image' | 'text';
    /** 标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
  };
}
export type post_notes_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 笔记内容 */
    content: string;
    /** 创建时间 */
    createdAt: string;
    /** 笔记ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联题目数 */
    questionCount: number;
    /** 来源类型 */
    sourceType: string;
    /** 笔记标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_questions_request {
  params?: {
    difficulty?: 'easy' | 'hard' | 'medium';
    keyword?: string;
    limit?: number;
    nodeId?: string;
    noteId?: string;
    page?: number;
    type?: 'blank' | 'judge' | 'multiple' | 'single';
  };
}
export type get_questions_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 解析 */
      analysis?: string;
      /** 答案 */
      answer: any;
      /** 创建时间 */
      createdAt: string;
      /** 难度 */
      difficulty: 'easy' | 'hard' | 'medium';
      /** 题目ID */
      id: string;
      /** 关联知识节点ID */
      nodeId?: string;
      /** 关联笔记ID */
      noteId?: string;
      /** 选项列表 */
      options?: string[];
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
      /** 更新时间 */
      updatedAt: string;
      /** 所属用户ID */
      userId: string;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_questions_request {
  body: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 难度 */
    difficulty?: 'easy' | 'hard' | 'medium';
    /** 知识节点ID */
    nodeId?: string;
    /** 笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
  };
}
export type post_questions_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 创建时间 */
    createdAt: string;
    /** 难度 */
    difficulty: 'easy' | 'hard' | 'medium';
    /** 题目ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_knowledge_node_id_request {
  body: {
    /** 父节点ID */
    parentId?: string;
    /** 排序值 */
    sortOrder?: number;
    /** 节点标题 */
    title?: string;
  };
  id: string;
}
export type put_knowledge_node_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子节点列表 */
    children?: any[];
    /** 创建时间 */
    createdAt: string;
    /** 知识节点ID */
    id: string;
    /** 节点层级 */
    level: number;
    /** 父节点ID */
    parentId?: string;
    /** 节点已练习题数 */
    practiceCount: number;
    /** 排序值 */
    sortOrder: number;
    /** 节点标题 */
    title: string;
    /** 节点总题数 */
    totalQuestions: number;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_knowledge_node_id_request {
  id: string;
}
export type delete_knowledge_node_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 已删除节点ID */
    id: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_notes_id_request {
  id: string;
}
export type get_notes_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 笔记内容 */
    content: string;
    /** 创建时间 */
    createdAt: string;
    /** 笔记ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联题目数 */
    questionCount: number;
    /** 来源类型 */
    sourceType: string;
    /** 笔记标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_notes_id_request {
  body: {
    /** 笔记内容 */
    content?: string;
    /** 知识节点ID */
    nodeId?: string;
    /** 标签 */
    tag?: string;
    /** 笔记标题 */
    title?: string;
  };
  id: string;
}
export type put_notes_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 笔记内容 */
    content: string;
    /** 创建时间 */
    createdAt: string;
    /** 笔记ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联题目数 */
    questionCount: number;
    /** 来源类型 */
    sourceType: string;
    /** 笔记标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_notes_id_request {
  id: string;
}
export type delete_notes_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 已删除笔记ID */
    id: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_questions_id_request {
  id: string;
}
export type get_questions_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 创建时间 */
    createdAt: string;
    /** 难度 */
    difficulty: 'easy' | 'hard' | 'medium';
    /** 题目ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_questions_id_request {
  body: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer?: any;
    /** 难度 */
    difficulty?: 'easy' | 'hard' | 'medium';
    /** 知识节点ID */
    nodeId?: string;
    /** 笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title?: string;
    /** 题型 */
    type?: 'blank' | 'judge' | 'multiple' | 'single';
  };
  id: string;
}
export type put_questions_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 创建时间 */
    createdAt: string;
    /** 难度 */
    difficulty: 'easy' | 'hard' | 'medium';
    /** 题目ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_questions_id_request {
  id: string;
}
export type delete_questions_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 已删除题目ID */
    id: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_quiz_finish_request {
  body: {
    /** 答题列表 */
    answers: {
      /** 用户答案 */
      answer: any;
      /** 题目ID */
      questionId: string;
    }[];
    /** 练习耗时秒数 */
    durationSec: number;
    /** 练习名称 */
    title: string;
  };
}
export type post_quiz_finish_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 正确率 */
    accuracy: number;
    /** 正确题数 */
    correctCount: number;
    /** 耗时秒数 */
    durationSec: number;
    /** 练习记录ID */
    recordId: string;
    /** 总题数 */
    totalQuestions: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_ai_generate_questions_request {
  body: {
    /** 用于生成的文本内容 */
    content?: string;
    /** 生成数量 */
    count?: number;
    /** 知识节点ID */
    nodeId?: string;
    /** 笔记ID */
    noteId?: string;
  };
}
export type post_ai_generate_questions_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 创建时间 */
    createdAt: string;
    /** 难度 */
    difficulty: 'easy' | 'hard' | 'medium';
    /** 题目ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_quiz_generate_request {
  params?: {
    limit?: number;
    nodeId?: string;
    strategy?: 'new' | 'random' | 'special' | 'wrong';
  };
}
export type get_quiz_generate_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 题目列表 */
    questions: {
      /** 难度 */
      difficulty: 'easy' | 'hard' | 'medium';
      /** 选项 */
      options?: string[];
      /** 题目ID */
      questionId: string;
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
    }[];
    /** 出题策略 */
    strategy: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_quiz_favorites_request {
  params?: {
    limit?: number;
    page?: number;
  };
}
export type get_quiz_favorites_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 连续答对次数 */
      consecutiveCorrect: number;
      /** 答对次数 */
      correctCount: number;
      /** 是否收藏 */
      isFavorite?: boolean;
      /** 是否错题 */
      isWrong?: boolean;
      /** 最近作答时间 */
      lastTryTime?: string;
      /** 下次复习时间 */
      nextReviewTime?: string;
      /** 节点ID */
      nodeId?: string;
      /** 题目详情 */
      question: {
        /** 解析 */
        analysis?: string;
        /** 答案 */
        answer: any;
        /** 创建时间 */
        createdAt: string;
        /** 难度 */
        difficulty: 'easy' | 'hard' | 'medium';
        /** 题目ID */
        id: string;
        /** 关联知识节点ID */
        nodeId?: string;
        /** 关联笔记ID */
        noteId?: string;
        /** 选项列表 */
        options?: string[];
        /** 题干 */
        title: string;
        /** 题型 */
        type: 'blank' | 'judge' | 'multiple' | 'single';
        /** 更新时间 */
        updatedAt: string;
        /** 所属用户ID */
        userId: string;
      };
      /** 题目ID */
      questionId: string;
      /** 尝试次数 */
      tryCount: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_knowledge_tree_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子节点列表 */
    children?: any[];
    /** 创建时间 */
    createdAt: string;
    /** 知识节点ID */
    id: string;
    /** 节点层级 */
    level: number;
    /** 父节点ID */
    parentId?: string;
    /** 节点已练习题数 */
    practiceCount: number;
    /** 排序值 */
    sortOrder: number;
    /** 节点标题 */
    title: string;
    /** 节点总题数 */
    totalQuestions: number;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_stats_overview_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 掌握率 */
    masteryRate: number;
    /** 今日复习数 */
    todayReviewCount: number;
    /** 累计笔记数 */
    totalNotes: number;
    /** 累计题目数 */
    totalQuestions: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_quiz_history_request {
  params?: {
    limit?: number;
    page?: number;
  };
}
export type get_quiz_history_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 正确率 */
      accuracy: number;
      /** 正确题数 */
      correctCount: number;
      /** 创建时间 */
      createdAt: string;
      /** 耗时秒数 */
      durationSec: number;
      /** 记录ID */
      id: string;
      /** 练习标题 */
      title: string;
      /** 总题数 */
      totalQuestions: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_stats_radar_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 掌握率 */
    masteryRate: number;
    /** 节点ID */
    nodeId: string;
    /** 节点名称 */
    nodeTitle: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_user_share_poster_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 海报图片地址 */
    imageUrl: string;
    /** 海报副标题 */
    subtitle: string;
    /** 海报标题 */
    title: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_stats_trend_request {
  params?: {
    days?: number;
  };
}
export type get_stats_trend_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 答对题数 */
    correct: number;
    /** 日期 */
    date: string;
    /** 总做题数 */
    total: number;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_user_info_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 头像 */
    avatar?: string;
    /** 邮箱 */
    email: string;
    /** 用户ID */
    id: string;
    /** 昵称 */
    name?: string;
    /** 角色列表 */
    roles: string[];
    /** 状态 */
    status: number;
    /** 用户名 */
    username: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_stats_weak_points_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 节点ID */
    nodeId: string;
    /** 节点名称 */
    nodeTitle: string;
    /** 错题数量 */
    wrongCount: number;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_quiz_wrong_book_request {
  params?: {
    limit?: number;
    nodeId?: string;
    page?: number;
  };
}
export type get_quiz_wrong_book_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 连续答对次数 */
      consecutiveCorrect: number;
      /** 答对次数 */
      correctCount: number;
      /** 是否收藏 */
      isFavorite?: boolean;
      /** 是否错题 */
      isWrong?: boolean;
      /** 最近作答时间 */
      lastTryTime?: string;
      /** 下次复习时间 */
      nextReviewTime?: string;
      /** 节点ID */
      nodeId?: string;
      /** 题目详情 */
      question: {
        /** 解析 */
        analysis?: string;
        /** 答案 */
        answer: any;
        /** 创建时间 */
        createdAt: string;
        /** 难度 */
        difficulty: 'easy' | 'hard' | 'medium';
        /** 题目ID */
        id: string;
        /** 关联知识节点ID */
        nodeId?: string;
        /** 关联笔记ID */
        noteId?: string;
        /** 选项列表 */
        options?: string[];
        /** 题干 */
        title: string;
        /** 题型 */
        type: 'blank' | 'judge' | 'multiple' | 'single';
        /** 更新时间 */
        updatedAt: string;
        /** 所属用户ID */
        userId: string;
      };
      /** 题目ID */
      questionId: string;
      /** 尝试次数 */
      tryCount: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_notes_parse_doc_request {
  body: FormData;
}
export type post_notes_parse_doc_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析后文本内容 */
    content: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_notes_parse_image_request {
  body: FormData;
}
export type post_notes_parse_image_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析后文本内容 */
    content: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_quiz_submit_request {
  body: {
    /** 用户答案 */
    answer: any;
    /** 题目ID */
    questionId: string;
  };
}
export type post_quiz_submit_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 题目解析 */
    analysis?: string;
    /** 正确答案 */
    correctAnswer: any;
    /** 是否正确 */
    isCorrect?: boolean;
    /** 题目ID */
    questionId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_quiz_favorite_request {
  body: {
    /** 是否收藏 */
    favorite?: boolean;
    /** 题目ID */
    questionId: string;
  };
}
export type post_quiz_favorite_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 收藏状态 */
    favorite?: boolean;
    /** 题目ID */
    questionId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_user_profile_request {
  body: {
    /** 头像地址 */
    avatar?: string;
    /** 昵称 */
    name?: string;
  };
}
export type put_user_profile_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 头像 */
    avatar?: string;
    /** 用户ID */
    id: string;
    /** 昵称 */
    name?: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_user_settings_request {
  body: {
    /** AI密钥 */
    aiKey?: string;
    /** AI提供商 */
    aiProvider?: string;
    /** 是否开启音效 */
    soundEnabled?: boolean;
  };
}
export type put_user_settings_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** AI密钥 */
    aiKey?: string;
    /** AI提供商 */
    aiProvider?: string;
    /** 是否开启音效 */
    soundEnabled?: boolean;
    /** 更新时间 */
    updatedAt: string;
    /** 用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_web_knowledge_questions_batch_request {
  body: {
    /** 知识节点ID */
    nodeId: string;
    /** 批量导入题目列表 */
    questions: {
      /** 解析 */
      analysis?: string;
      /** 答案 */
      answer: any;
      /** 难度 */
      difficulty?: 'easy' | 'hard' | 'medium';
      /** 知识节点ID */
      nodeId?: string;
      /** 笔记ID */
      noteId?: string;
      /** 选项列表 */
      options?: string[];
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
    }[];
  };
}
export type post_web_knowledge_questions_batch_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建题目数量 */
    createdCount: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type post_web_center_data_clear_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否清空成功 */
    cleared?: boolean;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_web_center_data_export_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 导出内容 */
    exportContent: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_web_note_generate_questions_request {
  body: {
    /** 生成数量 */
    count?: number;
    /** 笔记ID */
    noteId: string;
  };
}
export type post_web_note_generate_questions_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 解析 */
    analysis?: string;
    /** 答案 */
    answer: any;
    /** 创建时间 */
    createdAt: string;
    /** 难度 */
    difficulty: 'easy' | 'hard' | 'medium';
    /** 题目ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联笔记ID */
    noteId?: string;
    /** 选项列表 */
    options?: string[];
    /** 题干 */
    title: string;
    /** 题型 */
    type: 'blank' | 'judge' | 'multiple' | 'single';
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_web_center_profile_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 能力雷达数据 */
    radar: {
      /** 掌握率 */
      masteryRate: number;
      /** 节点ID */
      nodeId: string;
      /** 节点名称 */
      nodeTitle: string;
    }[];
    /** 用户基础信息 */
    userInfo: {
      /** 头像 */
      avatar?: string;
      /** 邮箱 */
      email: string;
      /** 用户ID */
      id: string;
      /** 昵称 */
      name?: string;
      /** 角色列表 */
      roles: string[];
      /** 状态 */
      status: number;
      /** 用户名 */
      username: string;
    };
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_web_home_stats_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 掌握率 */
    masteryRate: number;
    /** 今日复习数 */
    todayReviewCount: number;
    /** 累计笔记数 */
    totalNotes: number;
    /** 累计题目数 */
    totalQuestions: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_web_center_data_import_request {
  body: {
    /** 导入数据内容 */
    payload: string;
  };
}
export type post_web_center_data_import_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否导入成功 */
    imported?: boolean;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_web_quiz_practice_request {
  body: {
    /** 题目数量 */
    limit?: number;
    /** 知识节点ID */
    nodeId?: string;
    /** 练习策略 */
    strategy?: 'new' | 'random' | 'special' | 'wrong';
  };
}
export type post_web_quiz_practice_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 题目列表 */
    questions: {
      /** 难度 */
      difficulty: 'easy' | 'hard' | 'medium';
      /** 选项 */
      options?: string[];
      /** 题目ID */
      questionId: string;
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
    }[];
    /** 出题策略 */
    strategy: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_web_knowledge_search_request {
  params?: {
    keyword: string;
  };
}
export type get_web_knowledge_search_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子节点列表 */
    children?: any[];
    /** 创建时间 */
    createdAt: string;
    /** 知识节点ID */
    id: string;
    /** 节点层级 */
    level: number;
    /** 父节点ID */
    parentId?: string;
    /** 节点已练习题数 */
    practiceCount: number;
    /** 排序值 */
    sortOrder: number;
    /** 节点标题 */
    title: string;
    /** 节点总题数 */
    totalQuestions: number;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_mobile_camera_upload_request {
  body: FormData;
}
export type post_mobile_camera_upload_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 识别结果文本 */
    content: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_mobile_center_favorites_request {
  params?: {
    limit?: number;
    page?: number;
  };
}
export type get_mobile_center_favorites_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 连续答对次数 */
      consecutiveCorrect: number;
      /** 答对次数 */
      correctCount: number;
      /** 是否收藏 */
      isFavorite?: boolean;
      /** 是否错题 */
      isWrong?: boolean;
      /** 最近作答时间 */
      lastTryTime?: string;
      /** 下次复习时间 */
      nextReviewTime?: string;
      /** 节点ID */
      nodeId?: string;
      /** 题目详情 */
      question: {
        /** 解析 */
        analysis?: string;
        /** 答案 */
        answer: any;
        /** 创建时间 */
        createdAt: string;
        /** 难度 */
        difficulty: 'easy' | 'hard' | 'medium';
        /** 题目ID */
        id: string;
        /** 关联知识节点ID */
        nodeId?: string;
        /** 关联笔记ID */
        noteId?: string;
        /** 选项列表 */
        options?: string[];
        /** 题干 */
        title: string;
        /** 题型 */
        type: 'blank' | 'judge' | 'multiple' | 'single';
        /** 更新时间 */
        updatedAt: string;
        /** 所属用户ID */
        userId: string;
      };
      /** 题目ID */
      questionId: string;
      /** 尝试次数 */
      tryCount: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_mobile_center_history_request {
  params?: {
    limit?: number;
    page?: number;
  };
}
export type get_mobile_center_history_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 正确率 */
      accuracy: number;
      /** 正确题数 */
      correctCount: number;
      /** 创建时间 */
      createdAt: string;
      /** 耗时秒数 */
      durationSec: number;
      /** 记录ID */
      id: string;
      /** 练习标题 */
      title: string;
      /** 总题数 */
      totalQuestions: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_mobile_center_profile_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 概览数据 */
    summary: {
      /** 掌握率 */
      masteryRate: number;
      /** 今日复习数 */
      todayReviewCount: number;
      /** 累计笔记数 */
      totalNotes: number;
      /** 累计题目数 */
      totalQuestions: number;
    };
    /** 用户信息 */
    userInfo: {
      /** 头像 */
      avatar?: string;
      /** 邮箱 */
      email: string;
      /** 用户ID */
      id: string;
      /** 昵称 */
      name?: string;
      /** 角色列表 */
      roles: string[];
      /** 状态 */
      status: number;
      /** 用户名 */
      username: string;
    };
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_mobile_center_statistics_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 雷达数据 */
    radar: {
      /** 掌握率 */
      masteryRate: number;
      /** 节点ID */
      nodeId: string;
      /** 节点名称 */
      nodeTitle: string;
    }[];
    /** 趋势数据 */
    trend: {
      /** 答对题数 */
      correct: number;
      /** 日期 */
      date: string;
      /** 总做题数 */
      total: number;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_mobile_center_wrong_book_request {
  params?: {
    limit?: number;
    nodeId?: string;
    page?: number;
  };
}
export type get_mobile_center_wrong_book_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 连续答对次数 */
      consecutiveCorrect: number;
      /** 答对次数 */
      correctCount: number;
      /** 是否收藏 */
      isFavorite?: boolean;
      /** 是否错题 */
      isWrong?: boolean;
      /** 最近作答时间 */
      lastTryTime?: string;
      /** 下次复习时间 */
      nextReviewTime?: string;
      /** 节点ID */
      nodeId?: string;
      /** 题目详情 */
      question: {
        /** 解析 */
        analysis?: string;
        /** 答案 */
        answer: any;
        /** 创建时间 */
        createdAt: string;
        /** 难度 */
        difficulty: 'easy' | 'hard' | 'medium';
        /** 题目ID */
        id: string;
        /** 关联知识节点ID */
        nodeId?: string;
        /** 关联笔记ID */
        noteId?: string;
        /** 选项列表 */
        options?: string[];
        /** 题干 */
        title: string;
        /** 题型 */
        type: 'blank' | 'judge' | 'multiple' | 'single';
        /** 更新时间 */
        updatedAt: string;
        /** 所属用户ID */
        userId: string;
      };
      /** 题目ID */
      questionId: string;
      /** 尝试次数 */
      tryCount: number;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_mobile_quiz_daily_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 题目列表 */
    questions: {
      /** 难度 */
      difficulty: 'easy' | 'hard' | 'medium';
      /** 选项 */
      options?: string[];
      /** 题目ID */
      questionId: string;
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
    }[];
    /** 出题策略 */
    strategy: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_mobile_home_dashboard_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 掌握率 */
    masteryRate: number;
    /** 待复习数量 */
    pendingReview: number;
    /** 本周新增笔记 */
    weeklyNewNotes: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_mobile_knowledge_edit_request {
  body: {
    /** 节点ID */
    nodeId?: string;
    /** 父节点ID */
    parentId?: string;
    /** 节点标题 */
    title: string;
  };
}
export type post_mobile_knowledge_edit_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 子节点列表 */
    children?: any[];
    /** 创建时间 */
    createdAt: string;
    /** 知识节点ID */
    id: string;
    /** 节点层级 */
    level: number;
    /** 父节点ID */
    parentId?: string;
    /** 节点已练习题数 */
    practiceCount: number;
    /** 排序值 */
    sortOrder: number;
    /** 节点标题 */
    title: string;
    /** 节点总题数 */
    totalQuestions: number;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_mobile_knowledge_review_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 题目列表 */
    questions: {
      /** 难度 */
      difficulty: 'easy' | 'hard' | 'medium';
      /** 选项 */
      options?: string[];
      /** 题目ID */
      questionId: string;
      /** 题干 */
      title: string;
      /** 题型 */
      type: 'blank' | 'judge' | 'multiple' | 'single';
    }[];
    /** 出题策略 */
    strategy: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_mobile_note_feed_request {
  params?: {
    keyword?: string;
    limit?: number;
    nodeId?: string;
    page?: number;
    tag?: string;
  };
}
export type get_mobile_note_feed_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 笔记内容 */
      content: string;
      /** 创建时间 */
      createdAt: string;
      /** 笔记ID */
      id: string;
      /** 关联知识节点ID */
      nodeId?: string;
      /** 关联题目数 */
      questionCount: number;
      /** 来源类型 */
      sourceType: string;
      /** 笔记标签 */
      tag?: string;
      /** 笔记标题 */
      title: string;
      /** 更新时间 */
      updatedAt: string;
      /** 所属用户ID */
      userId: string;
    }[];
    /** 每页数量 */
    limit: number;
    /** 当前页码 */
    page: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPages: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_mobile_note_quick_add_request {
  body: {
    /** 笔记内容 */
    content: string;
    /** 节点ID */
    nodeId?: string;
    /** 标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
  };
}
export type post_mobile_note_quick_add_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 笔记内容 */
    content: string;
    /** 创建时间 */
    createdAt: string;
    /** 笔记ID */
    id: string;
    /** 关联知识节点ID */
    nodeId?: string;
    /** 关联题目数 */
    questionCount: number;
    /** 来源类型 */
    sourceType: string;
    /** 笔记标签 */
    tag?: string;
    /** 笔记标题 */
    title: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_system_menu_request {
  body: {
    /** 权限标识码 */
    authCode?: string;
    /** 组件路径 */
    component?: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: {
      /** 菜单激活时的图标 */
      activeIcon?: string;
      /** 是否固定标签页 */
      affix?: boolean;
      /** 是否固定标签页（别名） */
      affixTab?: boolean;
      /** 徽标文本 */
      badge?: string;
      /** 徽标类型：dot-圆点，normal-文本 */
      badgeType?: string;
      /** 徽标样式变体 */
      badgeVariants?: string;
      /** 是否携带参数 */
      carryParam?: boolean;
      /** 当前激活菜单 */
      currentActiveMenu?: string;
      /** 外部链接地址 */
      externalLink?: string;
      /** 内嵌框架地址 */
      frameSrc?: string;
      /** 是否隐藏子菜单 */
      hideChildrenInMenu?: boolean;
      /** 是否在面包屑中隐藏 */
      hideInBreadcrumb?: boolean;
      /** 是否在菜单中隐藏 */
      hideInMenu?: boolean;
      /** 是否隐藏标签页（别名） */
      hideInTab?: boolean;
      /** 是否隐藏菜单 */
      hideMenu?: boolean;
      /** 是否为子级隐藏路径 */
      hidePathForChildren?: boolean;
      /** 是否隐藏标签页 */
      hideTab?: boolean;
      /** 菜单图标 */
      icon?: string;
      /** 内嵌页面地址（iframeSrc 别名） */
      iframeSrc?: string;
      /** 是否忽略缓存 */
      ignoreKeepAlive?: boolean;
      /** 是否忽略路由 */
      ignoreRoute?: boolean;
      /** 是否为外链 */
      isLink?: boolean;
      /** 是否开启缓存 */
      keepAlive?: boolean;
      /** 外部链接（link 别名） */
      link?: string;
      /** 排序号（别名） */
      order?: number;
      /** 排序号 */
      orderNo?: number;
      /** 是否单独显示 */
      single?: boolean;
      /** 菜单标题 */
      title?: string;
    };
    /** 菜单名称（唯一） */
    name: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 菜单状态：0-禁用，1-启用 */
    status?: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type: 'button' | 'catalog' | 'embedded' | 'link' | 'menu';
  };
}
export type post_system_menu_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 权限标识码 */
    authCode?: string;
    /** 子级菜单ID列表 */
    childrenIds?: string[];
    /** 组件路径 */
    component?: string;
    /** 创建时间 */
    createTime: string;
    /** 菜单唯一标识 */
    id: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: any;
    /** 菜单名称（唯一） */
    name: string;
    /** 父级菜单ID */
    parentId?: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 菜单ID */
      menuId: string;
      /** 关联的角色信息 */
      role?: {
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
    }[];
    /** 菜单状态：0-禁用，1-启用 */
    status: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type: string;
    /** 更新时间 */
    updateTime: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_system_menu_list_request {
  params?: {
    limit?: number;
    name?: string;
    page?: number;
    pid?: string;
    status?: number;
    type?: 'button' | 'catalog' | 'embedded' | 'link' | 'menu';
  };
}
export type get_system_menu_list_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 权限标识码 */
    authCode?: string;
    /** 子级菜单ID列表 */
    childrenIds?: string[];
    /** 组件路径 */
    component?: string;
    /** 创建时间 */
    createTime: string;
    /** 菜单唯一标识 */
    id: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: any;
    /** 菜单名称（唯一） */
    name: string;
    /** 父级菜单ID */
    parentId?: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 菜单ID */
      menuId: string;
      /** 关联的角色信息 */
      role?: {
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
    }[];
    /** 菜单状态：0-禁用，1-启用 */
    status: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type: string;
    /** 更新时间 */
    updateTime: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_system_menu_id_request {
  id: string;
}
export type get_system_menu_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 权限标识码 */
    authCode?: string;
    /** 子级菜单ID列表 */
    childrenIds?: string[];
    /** 组件路径 */
    component?: string;
    /** 创建时间 */
    createTime: string;
    /** 菜单唯一标识 */
    id: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: any;
    /** 菜单名称（唯一） */
    name: string;
    /** 父级菜单ID */
    parentId?: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 菜单ID */
      menuId: string;
      /** 关联的角色信息 */
      role?: {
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
    }[];
    /** 菜单状态：0-禁用，1-启用 */
    status: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type: string;
    /** 更新时间 */
    updateTime: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_system_menu_id_request {
  id: string;
}
export type delete_system_menu_id_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface patch_system_menu_id_request {
  body: {
    /** 权限标识码 */
    authCode?: string;
    /** 组件路径 */
    component?: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: {
      /** 菜单激活时的图标 */
      activeIcon?: string;
      /** 是否固定标签页 */
      affix?: boolean;
      /** 是否固定标签页（别名） */
      affixTab?: boolean;
      /** 徽标文本 */
      badge?: string;
      /** 徽标类型：dot-圆点，normal-文本 */
      badgeType?: string;
      /** 徽标样式变体 */
      badgeVariants?: string;
      /** 是否携带参数 */
      carryParam?: boolean;
      /** 当前激活菜单 */
      currentActiveMenu?: string;
      /** 外部链接地址 */
      externalLink?: string;
      /** 内嵌框架地址 */
      frameSrc?: string;
      /** 是否隐藏子菜单 */
      hideChildrenInMenu?: boolean;
      /** 是否在面包屑中隐藏 */
      hideInBreadcrumb?: boolean;
      /** 是否在菜单中隐藏 */
      hideInMenu?: boolean;
      /** 是否隐藏标签页（别名） */
      hideInTab?: boolean;
      /** 是否隐藏菜单 */
      hideMenu?: boolean;
      /** 是否为子级隐藏路径 */
      hidePathForChildren?: boolean;
      /** 是否隐藏标签页 */
      hideTab?: boolean;
      /** 菜单图标 */
      icon?: string;
      /** 内嵌页面地址（iframeSrc 别名） */
      iframeSrc?: string;
      /** 是否忽略缓存 */
      ignoreKeepAlive?: boolean;
      /** 是否忽略路由 */
      ignoreRoute?: boolean;
      /** 是否为外链 */
      isLink?: boolean;
      /** 是否开启缓存 */
      keepAlive?: boolean;
      /** 外部链接（link 别名） */
      link?: string;
      /** 排序号（别名） */
      order?: number;
      /** 排序号 */
      orderNo?: number;
      /** 是否单独显示 */
      single?: boolean;
      /** 菜单标题 */
      title?: string;
    };
    /** 菜单名称（唯一） */
    name?: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 菜单状态：0-禁用，1-启用 */
    status?: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type?: 'button' | 'catalog' | 'embedded' | 'link' | 'menu';
  };
  id: string;
}
export type patch_system_menu_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 权限标识码 */
    authCode?: string;
    /** 子级菜单ID列表 */
    childrenIds?: string[];
    /** 组件路径 */
    component?: string;
    /** 创建时间 */
    createTime: string;
    /** 菜单唯一标识 */
    id: string;
    /** 菜单元数据（JSON格式存储图标、标题等信息） */
    meta?: any;
    /** 菜单名称（唯一） */
    name: string;
    /** 父级菜单ID */
    parentId?: string;
    /** 路由路径（唯一，可为空） */
    path?: string;
    /** 父级菜单ID，支持树形结构 */
    pid?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 菜单ID */
      menuId: string;
      /** 关联的角色信息 */
      role?: {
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
    }[];
    /** 菜单状态：0-禁用，1-启用 */
    status: number;
    /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
    type: string;
    /** 更新时间 */
    updateTime: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_system_menu_name_exists_request {
  params?: {
    id?: string;
    name: string;
  };
}
export type get_system_menu_name_exists_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface get_system_menu_path_exists_request {
  params?: {
    id?: string;
    path: string;
  };
}
export type get_system_menu_path_exists_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface post_system_menu_sync_request {
  body: any;
}
export type post_system_menu_sync_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: any;
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_roles_id_permissions_request {
  id: string;
}
export type get_roles_id_permissions_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface post_roles_id_permissions_request {
  body: {
    /** 菜单权限ID列表 */
    menuIds: string[];
    /** 角色唯一标识 */
    roleId: string;
  };
  id: string;
}
export type post_roles_id_permissions_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface post_roles_check_name_request {
  body: {
    /** 角色名称（唯一） */
    name: string;
  };
}
export type post_roles_check_name_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface get_roles_request {
  params?: {
    limit?: number;
    name?: string;
    page?: number;
    status?: number;
  };
}
export type get_roles_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createTime: string;
    /** 角色唯一标识 */
    id: string;
    /** 角色名称（唯一） */
    name: string;
    /** 备注信息 */
    remark?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的菜单信息 */
      menu?: {
        /** 权限标识码 */
        authCode?: string;
        /** 组件路径 */
        component?: string;
        /** 创建时间 */
        createTime: string;
        /** 菜单唯一标识 */
        id: string;
        /** 菜单名称（唯一） */
        name: string;
        /** 路由路径（唯一，可为空） */
        path?: string;
        /** 菜单状态：0-禁用，1-启用 */
        status: number;
        /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
        type: string;
        /** 更新时间 */
        updateTime: string;
      };
      /** 菜单ID */
      menuId: string;
      /** 角色ID */
      roleId: string;
    }[];
    /** 角色状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 角色下的用户（多对多关联） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配者ID（可选，记录是谁分配的角色） */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 角色ID */
      roleId: string;
      /** 关联的用户信息 */
      user?: {
        /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
        email: string;
        /** 用户唯一标识符，使用 CUID 作为主键 */
        id: string;
        /** 用户真实姓名 */
        name?: string;
        /** 用户账户状态：0-禁用，1-启用 */
        status: number;
        /** 用户名，必须唯一，用于登录认证 */
        username: string;
      };
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_roles_request {
  body: {
    /** 菜单权限ID列表 */
    menuIds?: string[];
    /** 角色名称（唯一） */
    name: string;
    /** 备注信息 */
    remark?: string;
    /** 角色状态：0-禁用，1-启用 */
    status?: number;
  };
}
export type post_roles_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createTime: string;
    /** 角色唯一标识 */
    id: string;
    /** 角色名称（唯一） */
    name: string;
    /** 备注信息 */
    remark?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的菜单信息 */
      menu?: {
        /** 权限标识码 */
        authCode?: string;
        /** 组件路径 */
        component?: string;
        /** 创建时间 */
        createTime: string;
        /** 菜单唯一标识 */
        id: string;
        /** 菜单名称（唯一） */
        name: string;
        /** 路由路径（唯一，可为空） */
        path?: string;
        /** 菜单状态：0-禁用，1-启用 */
        status: number;
        /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
        type: string;
        /** 更新时间 */
        updateTime: string;
      };
      /** 菜单ID */
      menuId: string;
      /** 角色ID */
      roleId: string;
    }[];
    /** 角色状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 角色下的用户（多对多关联） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配者ID（可选，记录是谁分配的角色） */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 角色ID */
      roleId: string;
      /** 关联的用户信息 */
      user?: {
        /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
        email: string;
        /** 用户唯一标识符，使用 CUID 作为主键 */
        id: string;
        /** 用户真实姓名 */
        name?: string;
        /** 用户账户状态：0-禁用，1-启用 */
        status: number;
        /** 用户名，必须唯一，用于登录认证 */
        username: string;
      };
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_roles_id_request {
  id: string;
}
export type get_roles_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createTime: string;
    /** 角色唯一标识 */
    id: string;
    /** 角色名称（唯一） */
    name: string;
    /** 备注信息 */
    remark?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的菜单信息 */
      menu?: {
        /** 权限标识码 */
        authCode?: string;
        /** 组件路径 */
        component?: string;
        /** 创建时间 */
        createTime: string;
        /** 菜单唯一标识 */
        id: string;
        /** 菜单名称（唯一） */
        name: string;
        /** 路由路径（唯一，可为空） */
        path?: string;
        /** 菜单状态：0-禁用，1-启用 */
        status: number;
        /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
        type: string;
        /** 更新时间 */
        updateTime: string;
      };
      /** 菜单ID */
      menuId: string;
      /** 角色ID */
      roleId: string;
    }[];
    /** 角色状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 角色下的用户（多对多关联） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配者ID（可选，记录是谁分配的角色） */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 角色ID */
      roleId: string;
      /** 关联的用户信息 */
      user?: {
        /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
        email: string;
        /** 用户唯一标识符，使用 CUID 作为主键 */
        id: string;
        /** 用户真实姓名 */
        name?: string;
        /** 用户账户状态：0-禁用，1-启用 */
        status: number;
        /** 用户名，必须唯一，用于登录认证 */
        username: string;
      };
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_roles_id_request {
  id: string;
}
export type delete_roles_id_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
export interface patch_roles_id_request {
  body: {
    /** 菜单权限ID列表 */
    menuIds?: string[];
    /** 角色名称（唯一） */
    name?: string;
    /** 备注信息 */
    remark?: string;
    /** 角色状态：0-禁用，1-启用 */
    status?: number;
  };
  id: string;
}
export type patch_roles_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createTime: string;
    /** 角色唯一标识 */
    id: string;
    /** 角色名称（唯一） */
    name: string;
    /** 备注信息 */
    remark?: string;
    /** 角色权限关联 */
    rolePermissions?: {
      /** 创建时间 */
      createTime: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 关联的菜单信息 */
      menu?: {
        /** 权限标识码 */
        authCode?: string;
        /** 组件路径 */
        component?: string;
        /** 创建时间 */
        createTime: string;
        /** 菜单唯一标识 */
        id: string;
        /** 菜单名称（唯一） */
        name: string;
        /** 路由路径（唯一，可为空） */
        path?: string;
        /** 菜单状态：0-禁用，1-启用 */
        status: number;
        /** 菜单类型：catalog-目录，menu-菜单，button-按钮，embedded-内嵌，link-外链 */
        type: string;
        /** 更新时间 */
        updateTime: string;
      };
      /** 菜单ID */
      menuId: string;
      /** 角色ID */
      roleId: string;
    }[];
    /** 角色状态：0-禁用，1-启用 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 角色下的用户（多对多关联） */
    userRoles?: {
      /** 分配时间 */
      assignedAt: string;
      /** 分配者ID（可选，记录是谁分配的角色） */
      assignedBy?: string;
      /** 关联记录唯一标识 */
      id: string;
      /** 角色ID */
      roleId: string;
      /** 关联的用户信息 */
      user?: {
        /** 用户邮箱地址，必须唯一，可用于找回密码等功能 */
        email: string;
        /** 用户唯一标识符，使用 CUID 作为主键 */
        id: string;
        /** 用户真实姓名 */
        name?: string;
        /** 用户账户状态：0-禁用，1-启用 */
        status: number;
        /** 用户名，必须唯一，用于登录认证 */
        username: string;
      };
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_upload_chunk_init_request {
  body: {
    /** 单个分片大小（字节） */
    chunkSize: number;
    /** 文件MD5值（用于分片标识和断点续传） */
    fileMd5: string;
    /** 原始文件名 */
    filename: string;
    /** 文件MIME类型 */
    mimeType: string;
    /** 自定义上传子目录 */
    subDir?: string;
    /** 分片总数 */
    totalChunks: number;
    /** 文件总大小（字节） */
    totalSize: number;
  };
}
export type post_upload_chunk_init_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 缺失分片索引列表（从0开始） */
    missing: number[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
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
  /** 响应数据 */
  data: {
    /** 文件类别 */
    category: 'audio' | 'document' | 'image' | 'video';
    /** 是否命中去重 */
    dedup?: boolean;
    /** 系统保存的唯一文件名 */
    filename: string;
    /** 文件MD5值（用于去重） */
    md5: string;
    /** 文件MIME类型 */
    mimeType: string;
    /** 原始文件名 */
    originalName: string;
    /** 静态资源相对路径 */
    path: string;
    /** 文件大小（字节） */
    size: number;
    /** 自定义上传子目录 */
    subDir?: string;
    /** 文件可访问 URL */
    url: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_upload_request {
  body: FormData;
  params?: {
    subDir?: string;
  };
}
export type post_upload_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    files: {
      /** 文件类别 */
      category: 'audio' | 'document' | 'image' | 'video';
      /** 是否命中去重 */
      dedup?: boolean;
      /** 系统保存的唯一文件名 */
      filename: string;
      /** 文件MD5值（用于去重） */
      md5: string;
      /** 文件MIME类型 */
      mimeType: string;
      /** 原始文件名 */
      originalName: string;
      /** 静态资源相对路径 */
      path: string;
      /** 文件大小（字节） */
      size: number;
      /** 自定义上传子目录 */
      subDir?: string;
      /** 文件可访问 URL */
      url: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_upload_chunk_upload_request {
  body: FormData;
  params?: {
    fileMd5: string;
    index?: number;
    subDir?: string;
  };
}
export type post_upload_chunk_upload_response = {
  code?: number;
  data?: Record<string, any>;
  message?: string;
};
