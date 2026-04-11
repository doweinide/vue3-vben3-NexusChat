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

export const useImSocialStore = defineStore('im-social-store', () => {
  const friends = ref<FriendListItem[]>([]);
  const friendRequests = ref<FriendRequestItem[]>([]);
  const blocklist = ref<BlockItem[]>([]);
  const loadingSocial = ref(false);

  const hasPendingRequests = computed(() => {
    return friendRequests.value.some((item) => item.status === 0);
  });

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

  async function approveRequest(requestId: string) {
    await patch_im_friends_requests_id_approve({ id: requestId });
    await Promise.all([loadFriendRequests(), loadFriends()]);
  }

  async function rejectRequest(requestId: string) {
    await patch_im_friends_requests_id_reject({ id: requestId });
    await loadFriendRequests();
  }

  async function blockFriend(targetUserId: string) {
    await post_im_friends_blocks_target_user_id({ targetUserId });
    await Promise.all([loadFriends(), loadBlocklist()]);
  }

  async function unblockUser(targetUserId: string) {
    await delete_im_friends_blocks_target_user_id({ targetUserId });
    await loadBlocklist();
  }

  async function removeFriend(friendId: string) {
    await delete_im_friends_friend_id({ friendId });
    await loadFriends();
  }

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
