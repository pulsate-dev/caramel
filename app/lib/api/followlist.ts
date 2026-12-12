import {
  getV0AccountsIdFollower,
  getV0AccountsIdFollowing,
} from "@pulsate-dev/exp-api-types";

import { logger } from "../logger";
import type { ApiResult } from "./apiResult";
import { apiOptions } from "./client";

interface FollowResponseBase {
  id: string;
  name: string;
  nickname: string;
  avatarURL: string;
}

export type FollowingResponse = FollowResponseBase;
export type FollowerResponse = FollowResponseBase;

export async function getFollowingList(
  basePath: string,
  token: string,
  accountID: string
): Promise<ApiResult<FollowingResponse[], "UNKNOWN_ERROR">> {
  try {
    const { data: accounts, error } = await getV0AccountsIdFollowing({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(accountID)}/following`
      ),
      path: { id: accountID },
    });
    if (error || !accounts) {
      return { ok: false, err: "UNKNOWN_ERROR" };
    }

    return {
      ok: true,
      data: accounts.map((account) => ({
        id: account.id,
        name: account.name,
        nickname: account.nickname,
        avatarURL: account.avatar,
      })),
    };
  } catch {
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
}

export async function getFollowersList(
  basePath: string,
  token: string,
  accountID: string
): Promise<ApiResult<FollowerResponse[], "UNKNOWN_ERROR">> {
  try {
    const { data: accounts, error } = await getV0AccountsIdFollower({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(accountID)}/follower`
      ),
      path: { id: accountID },
    });
    if (error || !accounts) {
      return { ok: false, err: "UNKNOWN_ERROR" };
    }

    return {
      ok: true,
      data: accounts.map((account) => ({
        id: account.id,
        name: account.name,
        nickname: account.nickname,
        avatarURL: account.avatar,
      })),
    };
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
}
