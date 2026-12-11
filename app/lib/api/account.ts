import type {
  UpdateAccountRequest,
  UpdateAccountResponse,
} from "@pulsate-dev/exp-api-types";
import {
  getV0AccountsIdentifier,
  getV0TimelineAccountsId,
  patchV0AccountsName,
} from "@pulsate-dev/exp-api-types";

import type { TimelineResponse } from "~/lib/api/timeline";

import { logger } from "../logger";
import type { ApiResult } from "./apiResult";
import { apiOptions } from "./client";

export interface AccountResponse {
  id: string;
  name: string;
  nickname: string;
  bio: string;
  avatar: string;
  header: string;
  followed_count: number;
  following_count: number;
  note_count: number;
}

export const account = async (
  identifier: string,
  token: string | undefined,
  basePath: string
): Promise<
  ApiResult<
    AccountResponse,
    "ACCOUNT_NOT_FOUND" | "INTERNAL_SERVER_ERROR" | "UNKNOWN_ERROR"
  >
> => {
  try {
    const {
      data: response,
      error,
      response: rawResponse,
    } = await getV0AccountsIdentifier({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(identifier)}`
      ),
      path: { identifier },
    });
    if (error || !response) {
      switch (rawResponse?.status) {
        case 500:
          return { ok: false, err: "INTERNAL_SERVER_ERROR" };
        case 404:
          return { ok: false, err: "ACCOUNT_NOT_FOUND" };
        default:
          return { ok: false, err: "UNKNOWN_ERROR" };
      }
    }

    return {
      ok: true,
      data: {
        id: response.id,
        name: response.name,
        nickname: response.nickname,
        bio: response.bio,
        avatar: response.avatar,
        header: response.header,
        followed_count: response.followed_count,
        following_count: response.following_count,
        note_count: response.note_count,
      } satisfies AccountResponse,
    };
  } catch {
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
};

export const accountTimeline = async (
  id: string,
  token: string | undefined,
  basePath: string,
  beforeID?: string,
  afterID?: string
): Promise<
  ApiResult<TimelineResponse[], "INTERNAL_SERVER_ERROR" | "UNKNOWN_ERROR">
> => {
  try {
    const {
      data: response,
      error,
      response: rawResponse,
    } = await getV0TimelineAccountsId({
      ...apiOptions(
        basePath,
        token,
        `/v0/timeline/accounts/${encodeURIComponent(id)}`
      ),
      path: { id },
      query: beforeID
        ? { before_id: beforeID }
        : afterID
          ? { after_id: afterID }
          : undefined,
    });
    if (error || !response) {
      return {
        ok: false,
        err:
          rawResponse?.status === 500
            ? "INTERNAL_SERVER_ERROR"
            : "UNKNOWN_ERROR",
      };
    }

    const timelineNotes = response.map(
      (note) =>
        ({
          ...note,
          created_at: new Date(note.created_at),
          visibility: note.visibility as TimelineResponse["visibility"],
        }) satisfies TimelineResponse
    );
    return {
      ok: true,
      data: afterID
        ? timelineNotes.filter((note) => note.id !== afterID).reverse()
        : timelineNotes,
    };
  } catch {
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
};

export const updateAccount = async (
  basePath: string,
  name: string,
  bio: string,
  nickname: string,
  token: string
): Promise<
  ApiResult<
    UpdateAccountResponse,
    | "INVALID_REQUEST"
    | "ACCOUNT_NOT_FOUND"
    | "INTERNAL_SERVER_ERROR"
    | "UNKNOWN_ERROR"
  >
> => {
  try {
    const body: UpdateAccountRequest = {
      bio,
      nickname,
    };

    const { data, error, response } = await patchV0AccountsName({
      ...apiOptions(
        basePath,
        token,
        `/v0/accounts/${encodeURIComponent(name)}`
      ),
      body,
      path: { name },
    });
    if (error || !data) {
      switch (response?.status) {
        case 400:
          return { ok: false, err: "INVALID_REQUEST" };
        case 404:
          return { ok: false, err: "ACCOUNT_NOT_FOUND" };
        case 500:
          return { ok: false, err: "INTERNAL_SERVER_ERROR" };
        default:
          return { ok: false, err: "UNKNOWN_ERROR" };
      }
    }

    return { ok: true, data };
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
};
