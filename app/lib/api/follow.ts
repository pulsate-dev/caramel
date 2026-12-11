import {
  deleteV0AccountsNameFollow,
  postV0AccountsNameFollow,
} from "@pulsate-dev/exp-api-types";

import { logger } from "../logger";
import type { ApiResult } from "./apiResult";
import { apiOptions } from "./client";

export async function followAccount(
  basePath: string,
  token: string,
  accountName: string
): Promise<ApiResult<null, "UNKNOWN_ERROR">> {
  try {
    const { error } = await postV0AccountsNameFollow({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(accountName)}/follow`
      ),
      path: { name: accountName },
    });
    if (error) {
      return { ok: false, err: "UNKNOWN_ERROR" };
    }
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }

  return { ok: true, data: null };
}

export async function unfollowAccount(
  basePath: string,
  token: string,
  accountName: string
): Promise<ApiResult<null, "UNKNOWN_ERROR">> {
  try {
    const { error } = await deleteV0AccountsNameFollow({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(accountName)}/follow`
      ),
      path: { name: accountName },
    });
    if (error) {
      logger.error("Unexpected Error:", error);
      return { ok: false, err: "UNKNOWN_ERROR" };
    }
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }

  return { ok: true, data: null };
}
