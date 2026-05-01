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
export interface post_ai_charts_projects_project_id_conversations_id_request {
  id: string;
  projectId: string;
}
export type post_ai_charts_projects_project_id_conversations_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话ID */
    conversationId: string;
    /** 创建时间 */
    createdAt: string;
    /** 项目会话映射ID */
    id: string;
    /** 项目ID */
    projectId: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_ai_charts_projects_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 项目下会话数 */
    conversationCount: number;
    /** 项目下会话ID列表 */
    conversationIds: string[];
    /** 创建时间 */
    createdAt: string;
    /** 项目ID */
    id: string;
    /** 项目名称 */
    name: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  }[];
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_ai_charts_projects_request {
  body: {
    /** 项目名称 */
    name: string;
  };
}
export type post_ai_charts_projects_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createdAt: string;
    /** 项目ID */
    id: string;
    /** 项目名称 */
    name: string;
    /** 更新时间 */
    updatedAt: string;
    /** 所属用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export type get_ai_charts_config_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** API Key */
    apiKey: string;
    /** Endpoint */
    endpoint: string;
    /** 模型名称 */
    model: string;
    /** 温度参数 */
    temperature: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface put_ai_charts_config_request {
  body: {
    /** API Key */
    apiKey: string;
    /** Endpoint */
    endpoint: string;
    /** 模型名称 */
    model: string;
    /** 温度参数 */
    temperature: number;
  };
}
export type put_ai_charts_config_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** API Key */
    apiKey: string;
    /** Endpoint */
    endpoint: string;
    /** 模型名称 */
    model: string;
    /** 温度参数 */
    temperature: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_ai_charts_conversations_id_request {
  id: string;
}
export type delete_ai_charts_conversations_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否成功 */
    success?: boolean;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_ai_charts_conversations_id_favorite_request {
  body: {
    /** 是否收藏 */
    isFavorite?: boolean;
  };
  id: string;
}
export type patch_ai_charts_conversations_id_favorite_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否成功 */
    success?: boolean;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_ai_charts_conversations_id_pin_request {
  body: {
    /** 是否置顶 */
    isPinned?: boolean;
  };
  id: string;
}
export type patch_ai_charts_conversations_id_pin_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否成功 */
    success?: boolean;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_chats_id_messages_request {
  body: {
    /** 客户端消息ID，建议前端生成用于幂等 */
    clientMsgId?: string;
    /** 消息内容 */
    content?: any;
    /** 引用消息ID */
    replyToMessageId?: string;
    /** 消息类型 */
    type: number;
  };
  id: string;
}
export type post_chats_id_messages_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 客户端消息ID（幂等键） */
    clientMsgId?: string;
    /** 消息内容 */
    content?: any;
    /** 会话ID */
    conversationId: string;
    /** 创建时间 */
    createdAt: string;
    /** 消息ID */
    id: string;
    /** 是否撤回 */
    isRecalled?: boolean;
    /** 引用消息ID */
    replyToMessageId?: string;
    /** 发送者用户ID */
    senderId: string;
    /** 发送时间 */
    sentAt: string;
    /** 消息状态 */
    status: number;
    /** 消息类型 */
    type: number;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_chats_id_messages_request {
  id: string;
}
export type delete_chats_id_messages_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话ID */
    conversationId: string;
    /** 删除消息数量 */
    deletedCount: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_chats_request {
  params?: {
    keyword?: string;
    limit?: number;
    page?: number;
    type?: number;
  };
}
export type get_chats_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 会话头像 */
      avatar?: string;
      /** 是否可继续聊天 */
      canChat?: boolean;
      /** 创建时间 */
      createdAt: string;
      /** 会话ID */
      id: string;
      /** 是否陌生人会话 */
      isStranger?: boolean;
      /** 最后消息时间 */
      lastMessageAt?: string;
      /** 最后一条消息ID */
      lastMessageId?: string;
      /** 当前用户最后已读消息ID */
      lastReadMessageId?: string;
      /** 会话名称 */
      name?: string;
      /** 当前用户在会话中的成员ID */
      participantId: string;
      /** 会话预览 */
      preview: string;
      /** 会话类型 */
      type: number;
      /** 私聊唯一键 */
      uniqueKey?: string;
      /** 当前用户未读数 */
      unreadCount: number;
      /** 更新时间 */
      updatedAt: string;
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
export interface post_chats_request {
  body: {
    /** 会话头像 */
    avatar?: string;
    /** 是否可继续聊天 */
    canChat?: boolean;
    /** 是否陌生人会话 */
    isStranger?: boolean;
    /** 会话名称 */
    name?: string;
    /** 参与会话的用户ID列表（不包含当前用户也可） */
    participantUserIds?: string[];
    /** 会话类型 */
    type: number;
    /** 私聊唯一键 */
    uniqueKey?: string;
  };
}
export type post_chats_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话头像 */
    avatar?: string;
    /** 是否可继续聊天 */
    canChat?: boolean;
    /** 创建时间 */
    createdAt: string;
    /** 会话ID */
    id: string;
    /** 是否陌生人会话 */
    isStranger?: boolean;
    /** 最后消息时间 */
    lastMessageAt?: string;
    /** 最后一条消息ID */
    lastMessageId?: string;
    /** 会话名称 */
    name?: string;
    /** 会话类型 */
    type: number;
    /** 私聊唯一键 */
    uniqueKey?: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_chats_id_request {
  id: string;
}
export type get_chats_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话信息 */
    conversation: {
      /** 会话头像 */
      avatar?: string;
      /** 是否可继续聊天 */
      canChat?: boolean;
      /** 创建时间 */
      createdAt: string;
      /** 会话ID */
      id: string;
      /** 是否陌生人会话 */
      isStranger?: boolean;
      /** 最后消息时间 */
      lastMessageAt?: string;
      /** 最后一条消息ID */
      lastMessageId?: string;
      /** 会话名称 */
      name?: string;
      /** 会话类型 */
      type: number;
      /** 私聊唯一键 */
      uniqueKey?: string;
      /** 更新时间 */
      updatedAt: string;
    };
    /** 消息列表 */
    messages: {
      /** 客户端消息ID（幂等键） */
      clientMsgId?: string;
      /** 消息内容 */
      content?: any;
      /** 会话ID */
      conversationId: string;
      /** 创建时间 */
      createdAt: string;
      /** 消息ID */
      id: string;
      /** 是否撤回 */
      isRecalled?: boolean;
      /** 引用消息ID */
      replyToMessageId?: string;
      /** 发送者用户ID */
      senderId: string;
      /** 发送时间 */
      sentAt: string;
      /** 消息状态 */
      status: number;
      /** 消息类型 */
      type: number;
      /** 更新时间 */
      updatedAt: string;
    }[];
    /** 会话成员 */
    participants: {
      /** 会话ID */
      conversationId: string;
      /** 创建时间 */
      createdAt: string;
      /** 是否已发送首条消息 */
      hasSentFirstMessage?: boolean;
      /** 会话成员ID */
      id: string;
      /** 是否删除会话 */
      isDeleted?: boolean;
      /** 是否置顶 */
      isPinned?: boolean;
      /** 最后已读消息ID */
      lastReadMessageId?: string;
      /** 是否免打扰 */
      mute?: boolean;
      /** 成员角色 */
      role?: number;
      /** 未读消息数 */
      unreadCount: number;
      /** 更新时间 */
      updatedAt: string;
      /** 成员用户信息 */
      user?: {
        /** 头像 */
        avatar?: string;
        /** 用户ID */
        id: string;
        /** 昵称 */
        name?: string;
        /** 用户名 */
        username: string;
      };
      /** 用户ID */
      userId: string;
    }[];
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_chats_id_request {
  id: string;
}
export type delete_chats_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话ID */
    id: string;
    /** 删除结果说明 */
    message: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_chats_id_request {
  body: {
    /** 会话头像 */
    avatar?: string;
    /** 是否允许继续聊天 */
    canChat?: boolean;
    /** 是否陌生人会话 */
    isStranger?: boolean;
    /** 会话名称 */
    name?: string;
    /** 新增群成员用户ID列表 */
    participantUserIds?: string[];
  };
  id: string;
}
export type patch_chats_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话头像 */
    avatar?: string;
    /** 是否可继续聊天 */
    canChat?: boolean;
    /** 创建时间 */
    createdAt: string;
    /** 会话ID */
    id: string;
    /** 是否陌生人会话 */
    isStranger?: boolean;
    /** 最后消息时间 */
    lastMessageAt?: string;
    /** 最后一条消息ID */
    lastMessageId?: string;
    /** 会话名称 */
    name?: string;
    /** 会话类型 */
    type: number;
    /** 私聊唯一键 */
    uniqueKey?: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_chats_id_read_request {
  body: {
    /** 已读到的消息ID */
    lastReadMessageId?: string;
  };
  id: string;
}
export type patch_chats_id_read_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话ID */
    conversationId: string;
    /** 创建时间 */
    createdAt: string;
    /** 是否已发送首条消息 */
    hasSentFirstMessage?: boolean;
    /** 会话成员ID */
    id: string;
    /** 是否删除会话 */
    isDeleted?: boolean;
    /** 是否置顶 */
    isPinned?: boolean;
    /** 最后已读消息ID */
    lastReadMessageId?: string;
    /** 是否免打扰 */
    mute?: boolean;
    /** 成员角色 */
    role?: number;
    /** 未读消息数 */
    unreadCount: number;
    /** 更新时间 */
    updatedAt: string;
    /** 成员用户信息 */
    user?: {
      /** 头像 */
      avatar?: string;
      /** 用户ID */
      id: string;
      /** 昵称 */
      name?: string;
      /** 用户名 */
      username: string;
    };
    /** 用户ID */
    userId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_chats_id_typing_request {
  body: {
    /** 是否正在输入 */
    isTyping?: boolean;
  };
  id: string;
}
export type post_chats_id_typing_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 会话ID */
    conversationId: string;
    /** 是否正在输入 */
    isTyping?: boolean;
    /** 上报时间 */
    sentAt: string;
    /** 用户ID */
    userId: string;
    /** 用户名称 */
    userName: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_im_friends_requests_id_approve_request {
  id: string;
}
export type patch_im_friends_requests_id_approve_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createdAt: string;
    /** 申请发起用户ID */
    fromUserId: string;
    /** 好友申请ID */
    id: string;
    /** 申请留言 */
    message?: string;
    /** 申请状态 */
    status: number;
    /** 申请接收用户ID */
    toUserId: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface post_im_friends_blocks_target_user_id_request {
  targetUserId: string;
}
export type post_im_friends_blocks_target_user_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否已拉黑 */
    blocked?: boolean;
    /** 目标用户ID */
    targetUserId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_im_friends_blocks_target_user_id_request {
  targetUserId: string;
}
export type delete_im_friends_blocks_target_user_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 是否已拉黑 */
    blocked?: boolean;
    /** 目标用户ID */
    targetUserId: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface get_im_friends_request {
  params?: {
    keyword?: string;
    limit?: number;
    page?: number;
  };
}
export type get_im_friends_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 创建时间 */
      createdAt: string;
      /** 好友用户信息 */
      friend: {
        /** 头像 */
        avatar?: string;
        /** 用户ID */
        id: string;
        /** 昵称 */
        name?: string;
        /** 用户状态 */
        status: number;
        /** 用户名 */
        username: string;
      };
      /** 好友用户ID */
      friendId: string;
      /** 好友关系ID */
      id: string;
      /** 好友备注 */
      remark?: string;
      /** 申请发起用户ID */
      requesterId: string;
      /** 关系状态 */
      status: number;
      /** 更新时间 */
      updatedAt: string;
      /** 用户ID */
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
export interface get_im_friends_blocks_request {
  params?: {
    keyword?: string;
    limit?: number;
    page?: number;
  };
}
export type get_im_friends_blocks_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 被拉黑用户信息 */
      blockedUser: {
        /** 头像 */
        avatar?: string;
        /** 用户ID */
        id: string;
        /** 昵称 */
        name?: string;
        /** 用户状态 */
        status: number;
        /** 用户名 */
        username: string;
      };
      /** 被拉黑用户ID */
      blockedUserId: string;
      /** 创建时间 */
      createdAt: string;
      /** 黑名单记录ID */
      id: string;
      /** 用户ID */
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
export interface get_im_friends_requests_request {
  params?: {
    direction?: 'received' | 'sent';
    limit?: number;
    page?: number;
    status?: number;
  };
}
export type get_im_friends_requests_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 数据列表 */
    items: {
      /** 创建时间 */
      createdAt: string;
      /** 申请人信息 */
      fromUser: {
        /** 头像 */
        avatar?: string;
        /** 用户ID */
        id: string;
        /** 昵称 */
        name?: string;
        /** 用户状态 */
        status: number;
        /** 用户名 */
        username: string;
      };
      /** 申请发起用户ID */
      fromUserId: string;
      /** 好友申请ID */
      id: string;
      /** 申请留言 */
      message?: string;
      /** 申请状态 */
      status: number;
      /** 接收人信息 */
      toUser: {
        /** 头像 */
        avatar?: string;
        /** 用户ID */
        id: string;
        /** 昵称 */
        name?: string;
        /** 用户状态 */
        status: number;
        /** 用户名 */
        username: string;
      };
      /** 申请接收用户ID */
      toUserId: string;
      /** 更新时间 */
      updatedAt: string;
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
export interface post_im_friends_requests_request {
  body: {
    /** 申请留言 */
    message?: string;
    /** 申请目标用户ID */
    toUserId: string;
  };
}
export type post_im_friends_requests_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createdAt: string;
    /** 申请发起用户ID */
    fromUserId: string;
    /** 好友申请ID */
    id: string;
    /** 申请留言 */
    message?: string;
    /** 申请状态 */
    status: number;
    /** 申请接收用户ID */
    toUserId: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_im_friends_requests_id_reject_request {
  id: string;
}
export type patch_im_friends_requests_id_reject_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createdAt: string;
    /** 申请发起用户ID */
    fromUserId: string;
    /** 好友申请ID */
    id: string;
    /** 申请留言 */
    message?: string;
    /** 申请状态 */
    status: number;
    /** 申请接收用户ID */
    toUserId: string;
    /** 更新时间 */
    updatedAt: string;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface delete_im_friends_friend_id_request {
  friendId: string;
}
export type delete_im_friends_friend_id_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 好友用户ID */
    friendId: string;
    /** 删除关系数量 */
    removedCount: number;
  };
  /** 响应消息，描述操作结果 */
  message: string;
};
export interface patch_im_friends_friend_id_remark_request {
  body: {
    /** 好友备注 */
    remark?: string;
  };
  friendId: string;
}
export type patch_im_friends_friend_id_remark_response = {
  /** 响应状态码，200表示成功，其他表示错误 */
  code: number;
  /** 响应数据 */
  data: {
    /** 创建时间 */
    createdAt: string;
    /** 好友用户ID */
    friendId: string;
    /** 好友关系ID */
    id: string;
    /** 好友备注 */
    remark?: string;
    /** 申请发起用户ID */
    requesterId: string;
    /** 关系状态 */
    status: number;
    /** 更新时间 */
    updatedAt: string;
    /** 用户ID */
    userId: string;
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
