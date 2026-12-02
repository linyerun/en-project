import { serverApi, type Response } from "..";
import type { ResultLearn } from "@en/common";
import type { Word } from "@en/common";

export const getWordList = (courseId: string) =>
  serverApi.get(`/learn/word/${courseId}`) as Promise<Response<Word[]>>;

export const saveWordMaster = (wordIds: string[]) =>
  serverApi.post(`/learn/word/master`, { wordIds }) as Promise<
    Response<ResultLearn>
  >;
