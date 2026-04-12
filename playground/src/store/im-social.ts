import { computed, ref } from 'vue';

import { defineStore } from 'pinia';

import {
  delete_im_friends_blocks_target_user_id,
  delete_im_friends_friend_id,
  get_im_friends,
  get_im_friends_blocks,
  get_im_friends_requests,
  patch_im_friends_requests_id_approve,
  patch_im_friends_requests_id_reject,
  post_im_friends_blocks_target_user_id,
  post_im_friends_requests,
} from '#/api/auto-api/IM好友';

export interface FriendListItem {
  avatar?: string;
  friendId: string;
  id: string;
  name: string;
  remark?: string;
  username: string;
}

export interface FriendRequestItem {
  fromUserAvatar?: string;
  fromUserId: string;
  fromUserName: string;
  fromUsername: string;
  id: string;
  message?: string;
  status: number;
  toUserId: string;
}

export interface BlockItem {
  blockedUserId: string;
  id: string;
  name: string;
  username: string;
}

/**
 * IM 社交域 Store
 * 聚合好友、好友申请、黑名单三类社会关系数据与操作。
 */
export const useImSocialStore = defineStore('im-social-store', () => {
  const friends = ref<FriendListItem[]>([]);
  const friendRequests = ref<FriendRequestItem[]>([]);
  const blocklist = ref<BlockItem[]>([]);
  const loadingSocial = ref(false);

  // 用于在侧栏标签上展示“待处理申请”红点
  const hasPendingRequests = computed(() => {
    return friendRequests.value.some((item) => item.status === 0);
  });

  // 加载好友列表，支持关键字模糊检索
  async function loadFriends(keyword = '') {
    loadingSocial.value = true;
    try {
      const data = await get_im_friends({
        params: {
          keyword: keyword || undefined,
          limit: 100,
          page: 1,
        },
      });
      friends.value = (data.items || []).map((item) => ({
        avatar: item.friend.avatar,
        friendId: item.friendId,
        id: item.id,
        name: item.friend.name || item.friend.username,
        remark: item.remark,
        username: item.friend.username,
      }));
    } finally {
      loadingSocial.value = false;
    }
  }

  // 加载收到的好友申请（direction=received）
  async function loadFriendRequests() {
    loadingSocial.value = true;
    try {
      const data = await get_im_friends_requests({
        params: {
          direction: 'received',
          limit: 100,
          page: 1,
        },
      });
      friendRequests.value = (data.items || []).map((item) => ({
        fromUserAvatar: item.fromUser.avatar,
        fromUserId: item.fromUserId,
        fromUserName: item.fromUser.name || item.fromUser.username,
        fromUsername: item.fromUser.username,
        id: item.id,
        message: item.message,
        status: item.status,
        toUserId: item.toUserId,
      }));
    } finally {
      loadingSocial.value = false;
    }
  }

  // 加载黑名单，支持关键字检索
  async function loadBlocklist(keyword = '') {
    loadingSocial.value = true;
    try {
      const data = await get_im_friends_blocks({
        params: {
          keyword: keyword || undefined,
          limit: 100,
          page: 1,
        },
      });
      blocklist.value = (data.items || []).map((item) => ({
        blockedUserId: item.blockedUserId,
        id: item.id,
        name: item.blockedUser.name || item.blockedUser.username,
        username: item.blockedUser.username,
      }));
    } finally {
      loadingSocial.value = false;
    }
  }

  // 同意申请后同步刷新申请列表与好友列表
  async function approveRequest(requestId: string) {
    await patch_im_friends_requests_id_approve({ id: requestId });
    await Promise.all([loadFriendRequests(), loadFriends()]);
  }

  // 拒绝申请后只需刷新申请列表
  async function rejectRequest(requestId: string) {
    await patch_im_friends_requests_id_reject({ id: requestId });
    await loadFriendRequests();
  }

  // 拉黑时会触发后端解除好友关系，因此同步刷新两份数据
  async function blockFriend(targetUserId: string) {
    await post_im_friends_blocks_target_user_id({ targetUserId });
    await Promise.all([loadFriends(), loadBlocklist()]);
  }

  // 取消拉黑后刷新黑名单
  async function unblockUser(targetUserId: string) {
    await delete_im_friends_blocks_target_user_id({ targetUserId });
    await loadBlocklist();
  }

  // 删除好友后刷新好友列表
  async function removeFriend(friendId: string) {
    await delete_im_friends_friend_id({ friendId });
    await loadFriends();
  }

  // 发送好友申请并刷新申请列表用于即时反馈
  async function submitFriendRequest(toUserId: string, requestMessage = '') {
    await post_im_friends_requests({
      body: {
        message: requestMessage || undefined,
        toUserId,
      },
    });
    await loadFriendRequests();
  }

  return {
    approveRequest,
    blockFriend,
    blocklist,
    friendRequests,
    friends,
    hasPendingRequests,
    loadBlocklist,
    loadFriendRequests,
    loadFriends,
    loadingSocial,
    rejectRequest,
    removeFriend,
    submitFriendRequest,
    unblockUser,
  };
});
