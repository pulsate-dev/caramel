import type { ApiResult } from "./apiResult";
import { accountCookie } from "./login";

/**
 * Returns account Access Token.
 */
export async function getToken(
  request: Request<unknown, CfProperties<unknown>>
): Promise<ApiResult<string, "NOT_LOGGED_IN">> {
  const token = await accountCookie.parse(request.headers.get("Cookie"));
  if (!token) {
    return { ok: false, err: "NOT_LOGGED_IN" };
  }

  return { ok: true, data: token };
}
