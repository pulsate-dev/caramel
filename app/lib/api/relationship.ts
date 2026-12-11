import { getV0AccountsIdRelationships } from "@pulsate-dev/exp-api-types";

import { logger } from "../logger";
import type { ApiResult } from "./apiResult";
import { apiOptions } from "./client";

export interface AccountRelationshipResponse {
  id: string;
  isFollowed: boolean;
  isFollowing: boolean;
  isFollowRequesting: boolean;
}

export async function accountRelationship(
  basePath: string,
  token: string,
  accountID: string
): Promise<ApiResult<AccountRelationshipResponse, "UNKNOWN_ERROR">> {
  try {
    const { data: relationship, error } = await getV0AccountsIdRelationships({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(accountID)}/relationships`
      ),
      path: { id: accountID },
    });
    if (error || !relationship) {
      return { ok: false, err: "UNKNOWN_ERROR" };
    }

    return {
      ok: true,
      data: {
        id: relationship.id,
        isFollowed: relationship.is_followed,
        isFollowing: relationship.is_following,
        isFollowRequesting: relationship.is_follow_requesting,
      },
    };
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
}
