import type { Recordable } from '@vben/types';

import type { get_auth_profile_response } from '#/api/auto-api/types';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import { get_auth_profile, post_auth_login } from '#/api/auto-api/auth';
import { logoutApi } from '#/api/core/auth';
import { $t } from '#/locales';
import { generateAccess } from '#/router/access';
import { accessRoutes } from '#/router/routes';

/**
 * 认证域 Store
 * 负责登录、退出登录、拉取用户资料与动态权限路由初始化。
 */
export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();

  const loginLoading = ref(false);

  /**
   * 将后端用户结构映射为前端基础用户结构，避免 UI 直接依赖后端字段细节。
   */
  function toBasicUserInfo(authUser: get_auth_profile_response['data']): {
    avatar: string;
    realName: string;
    roles?: string[];
    userId: string;
    username: string;
  } {
    return {
      avatar: authUser.avatar ?? '',
      realName: authUser.name ?? '',
      roles: (authUser.userRoles ?? [])
        .map((ur) => ur.role?.name)
        .filter(Boolean) as string[],
      userId: authUser.id,
      username: authUser.username,
    };
  }

  /**
   * 登录主流程：
   * 1) 请求登录获取 accessToken
   * 2) 使用 token 拉取用户信息
   * 3) 根据角色生成可访问菜单与路由
   * 4) 执行登录成功跳转与提示
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    let userInfo;
    try {
      loginLoading.value = true;
      const loginResp = await post_auth_login({
        body: {
          username: params?.username,
          password: params?.password,
        },
      });
      const accessToken = loginResp?.access_token;
      if (accessToken) {
        accessStore.setAccessToken(accessToken);
        const fetchUserInfoResult = await fetchUserInfo();
        userInfo = fetchUserInfoResult;

        preferences.app.accessMode = 'backend';
        const roles = userInfo?.roles ?? [];
        const { accessibleMenus, accessibleRoutes } = await generateAccess({
          roles,
          router,
          routes: accessRoutes,
        });
        accessStore.setAccessMenus(accessibleMenus);
        accessStore.setAccessRoutes(accessibleRoutes);
        accessStore.setIsAccessChecked(true);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(preferences.app.defaultHomePath);
        }

        if (userInfo?.realName) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    try {
      await logoutApi();
    } catch {
      // 不做任何处理
    }

    resetAllStores();
    accessStore.setLoginExpired(false);

    /**
     * 回登录页时带上当前地址，便于登录成功后回跳。
     * 当 redirect = false 时不携带 redirect 参数。
     */
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  /**
   * 拉取当前登录用户资料并写入用户域 Store。
   */
  async function fetchUserInfo() {
    let userInfo: get_auth_profile_response['data'] | null = null;
    const resp = await get_auth_profile();
    userInfo = resp ?? null;
    if (userInfo) {
      userStore.setUserInfo(toBasicUserInfo(userInfo));
    }
    return userStore.userInfo;
  }

  /**
   * 重置本 Store 局部状态，供全局登出或异常恢复场景调用。
   */
  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
  };
});
