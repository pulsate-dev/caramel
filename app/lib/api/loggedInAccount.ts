import { parseToken } from "../parseToken";
import { account } from "./account";
import type { ApiResult } from "./apiResult";
import { getToken } from "./getToken";

export interface LoggedInAccountDatum {
  id: string;
  name: string;
  nickname: string;
  avatarURL: string;
  headerURL: string;
}

export type LoggedInAccountResponse = ApiResult<
  LoggedInAccountDatum,
  "NOT_LOGGED_IN" | "INVALID_TOKEN" | "ACCOUNT_FETCH_FAILED"
>;

export async function loggedInAccount(
  request: Request<unknown, CfProperties<unknown>>,
  basePath: string
): Promise<LoggedInAccountResponse> {
  const isLoggedIn = await getToken(request);
  if (!isLoggedIn.ok) {
    return { ok: false, err: "NOT_LOGGED_IN" };
  }
  const token = isLoggedIn.data;

  const parsedToken = parseToken(token);
  if (parsedToken instanceof Error) {
    return { ok: false, err: "INVALID_TOKEN" };
  }

  const accountDatum = await account(parsedToken.id, token, basePath);
  if (!accountDatum.ok) {
    return { ok: false, err: "ACCOUNT_FETCH_FAILED" };
  }

  return {
    ok: true,
    data: {
      id: accountDatum.data.id,
      name: accountDatum.data.name,
      nickname: accountDatum.data.nickname,
      avatarURL: accountDatum.data.avatar,
      headerURL: accountDatum.data.header,
    },
  };
}
