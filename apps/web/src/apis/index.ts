import axios from "axios";
import { useUserStore } from "@/stores/user.ts";
import { useRouter } from "vue-router";
import { refreshTokenApi } from "@/apis/auth";
import { ElMessage } from "element-plus";

export const timeout = 50000;
export const uploadUrl = import.meta.env.VITE_UPLOAD_URL ?? '';
export const socketUrl = import.meta.env.VITE_SOCKET_URL ?? '';

const router = useRouter();
let isRefreshing = false; // 是否正在刷新token
let requestQueue: {
  callback: (newAccessToken: string) => void;
  errCallback: () => void;
}[] = []; //存储失败的请求

export interface Response<T = any> {
  timestamp: string;
  path: string;
  message: string;
  code: number;
  success: boolean;
  data: T;
}

// server

export const serverApi = axios.create({
  baseURL: "/api/v1",
  timeout,
});

// 请求拦截器
serverApi.interceptors.request.use((config) => {
  const userStore = useUserStore();
  if (userStore.getAccessToken) {
    config.headers.Authorization = `Bearer ${userStore.getAccessToken}`;
  }
  return config;
});

// 响应拦截器
serverApi.interceptors.response.use(
  (res) => {
    return res.data;
  },
  async (error) => {
    console.log("serverApi.interceptors.response.use-error");
    console.dir(error, { depth: null });
    if (error.code === "ERR_NETWORK") {
      ElMessage.error("网络连接失败,请重试");
      return Promise.reject(error);
    }
    if (error.response.status !== 401) {
      //其他code码就直接抛出异常
      return Promise.reject(error);
    }
    //下面的逻辑就是处理401的情况了
    const userStore = useUserStore();
    const accessToken = userStore.getAccessToken;
    const refreshToken = userStore.getRefreshToken;
    const originalRequest = error.config; //读取原始请求
    if (!accessToken || !refreshToken) {
      userStore.logout(); // 清空user
      await router.replace("/"); // 跳转到首页
      ElMessage.error("登录已过期,请重新登录"); //新增提示
      return Promise.reject(error);
    }
    if (isRefreshing) {
      return new Promise((resolve) => {
        requestQueue.push({
          callback: (newAccessToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            resolve(serverApi(originalRequest));
          },
          errCallback: () => {
            const resp: Response<null> = {
              timestamp: new Date().toISOString(),
              path: originalRequest.url,
              message: "登录过期，请重新登录",
              code: 401,
              success: false,
              data: null,
            };
            resolve(resp);
          },
        });
      });
    }
    //刷新token调用接口
    isRefreshing = true;
    try {
      const newToken = await refreshTokenApi({ refreshToken: refreshToken });
      if (newToken.success) {
        //切换成功更新token到pinia中
        userStore.updateToken(newToken.data);
      } else {
        userStore.logout(); //清空user
        requestQueue.forEach((obj) => obj.errCallback()); //取消重试
        await router.replace("/"); //跳转到首页
        ElMessage.error("登录已过期,请重新登录"); //新增提示
        return Promise.reject(error);
      }
      const newAccessToken = newToken.data.accessToken;
      requestQueue.forEach((obj) => obj.callback(newAccessToken)); //执行存储的请求
      return serverApi(originalRequest);
    } catch (error) {
      requestQueue.forEach((obj) => obj.errCallback()); //取消重试
      return Promise.reject(error);
    } finally {
      requestQueue = []; //清空队列
      isRefreshing = false; //重置刷新状态
    }
  },
);

// ai

export const aiApi = axios.create({
  baseURL: "/api/ai/v1",
  timeout,
});

aiApi.interceptors.response.use((res) => {
  return res.data;
});
