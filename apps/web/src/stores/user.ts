import { ref, computed } from "vue";
import { defineStore } from "pinia";
import type { WebResultUser, Token, UserUpdate } from "@en/common";

// setup风格写法
export const useUserStore = defineStore(
  "user",
  () => {
    // 用户信息
    const user = ref<WebResultUser | null>(null);

    // 设置user
    const setUser = (params: WebResultUser) => {
      user.value = params; //设置用户信息
    };

    // 获取user
    const getUser = computed(() => user.value); //获取用户信息

    //退出登录
    const logout = () => {
      user.value = null;
    };

    //导出accessToken
    const getAccessToken = computed(() => user.value?.token.accessToken);

    //导出refreshToken
    const getRefreshToken = computed(() => user.value?.token.refreshToken);

    //更新token
    const updateToken = (newToken: Token) => {
      user.value!.token = newToken;
    };

    //点击完成保存之后更新用户信息
    const updateUser = (params: UserUpdate) => {
      user.value!.name = params.name; //名字
      user.value!.email = params.email; //邮箱
      user.value!.address = params.address; //地址
      user.value!.avatar = params.avatar; //头像
      user.value!.bio = params.bio; //签名
      user.value!.isTimingTask = params.isTimingTask; //是否开启定时任务
      user.value!.timingTaskTime = params.timingTaskTime; //定时任务时间
    };

    //在设置界面默认获取的值
    const getUpdateUserInfo = computed<UserUpdate>(() => {
      return {
        name: user.value!.name,
        email: user.value!.email,
        address: user.value!.address,
        avatar: user.value!.avatar,
        bio: user.value!.bio,
        isTimingTask: user.value!.isTimingTask,
        timingTaskTime: user.value!.timingTaskTime,
      };
    });

    //更新用户单词数量
    const updateUserWordNumber = (wordNumber: number) => {
      user.value!.wordNumber = wordNumber;
    };

    // 一定要把user这种响应式变量进行返回, 不然持久化不了数据
    return {
      user,
      getUser,
      setUser,
      logout,
      getAccessToken,
      getRefreshToken,
      updateToken,
      updateUser,
      getUpdateUserInfo,
      updateUserWordNumber,
    };
  },
  // 持久化存储localStorage
  // persist 不是 Pinia 内置能力，需要安装并注册 pinia-plugin-persistedstate 之类的持久化插件才会生效。
  { persist: true },
);

// options风格写法, 类似vuex的写法
/*
export const useUserStore = defineStore("user", {
  state(): { user: WebResultUser | null } {
    return {
      user: null,
    };
  },
  actions: {},
  getters: {},
  persist: true,
});
*/
