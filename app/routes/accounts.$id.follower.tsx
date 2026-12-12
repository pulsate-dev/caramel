import { redirect, useLoaderData, type LoaderFunctionArgs } from "react-router";

import { FollowAccount } from "~/components/followAccount";
import { account } from "~/lib/api/account";
import type { ApiResult } from "~/lib/api/apiResult";
import { getFollowersList, type FollowerResponse } from "~/lib/api/followlist";
import { getToken } from "~/lib/api/getToken";
import { cloudflareContext } from "~/lib/cloudflareContext";

export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs): Promise<
  ApiResult<FollowerResponse[], "UNKNOWN_ERROR">
> {
  const basePath = context.get(cloudflareContext).env.API_BASE_URL;
  const isLoggedIn = await getToken(request);

  if (!isLoggedIn.ok) {
    throw redirect("/login");
  }
  const token = isLoggedIn.data;

  const accountRes = await account(params.id!, token, basePath);
  if (!accountRes.ok) {
    return { ok: false, err: "UNKNOWN_ERROR" };
  }

  return await getFollowersList(basePath, token, accountRes.data.id);
}

export default function Followers() {
  const loaderData = useLoaderData<typeof loader>();
  if (!loaderData.ok) {
    return <>Failed to load Followers</>;
  }

  return (
    <>
      {loaderData.data.map((account) => (
        <FollowAccount key={account.id} {...account} />
      ))}
    </>
  );
}
