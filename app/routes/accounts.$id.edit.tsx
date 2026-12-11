import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import { Form, redirect, useActionData, useLoaderData } from "react-router";

import {
  FormError,
  SubmitButton,
  TextArea,
  TextField,
} from "~/components/formControls";
import { account, updateAccount } from "~/lib/api/account";
import { apiErrorMessage } from "~/lib/api/errorMessage";
import { getToken } from "~/lib/api/getToken";
import { loggedInAccount } from "~/lib/api/loggedInAccount";
import { cloudflareContext } from "~/lib/cloudflareContext";

import styles from "~/styles/accountEdit.module.css";

type ActionData = {
  error: string;
};

type LoaderData =
  | {
      error: undefined;
      account: {
        id: string;
        name: string;
        nickname: string;
        bio: string;
      };
    }
  | {
      error: string;
    };

export const meta: MetaFunction<typeof loader> = () => [
  { title: "Edit Account | Caramel" },
  { name: "robots", content: "noindex" },
];

export const loader = async ({
  request,
  params,
  context,
}: LoaderFunctionArgs): Promise<LoaderData> => {
  const basePath = context.get(cloudflareContext).env.API_BASE_URL;

  const tokenData = await getToken(request);
  if (!tokenData.ok) {
    throw redirect("/login");
  }
  const token = tokenData.data;

  if (!params.id) return { error: apiErrorMessage("ACCOUNT_NOT_FOUND") };

  const accountRes = await account(params.id, token, basePath);
  if (!accountRes.ok) {
    return { error: apiErrorMessage(accountRes.err) };
  }

  const loggedInAccountData = await loggedInAccount(request, basePath);
  if (!loggedInAccountData.ok) {
    throw redirect("/login");
  }

  if (loggedInAccountData.data.id !== accountRes.data.id) {
    throw redirect("/login");
  }

  return {
    error: undefined,
    account: {
      id: accountRes.data.id,
      name: accountRes.data.name,
      nickname: accountRes.data.nickname,
      bio: accountRes.data.bio,
    },
  };
};

export const action = async ({
  request,
  params,
  context,
}: ActionFunctionArgs): Promise<ActionData | Response> => {
  const basePath = context.get(cloudflareContext).env.API_BASE_URL;

  const tokenData = await getToken(request);
  if (!tokenData.ok) {
    throw redirect("/login");
  }
  const token = tokenData.data;

  if (!params.id) {
    return { error: apiErrorMessage("ACCOUNT_NOT_FOUND") } satisfies ActionData;
  }

  const loggedInAccountData = await loggedInAccount(request, basePath);
  if (!loggedInAccountData.ok) {
    throw redirect("/login");
  }

  const accountRes = await account(params.id, token, basePath);
  if (!accountRes.ok) {
    return { error: apiErrorMessage("ACCOUNT_NOT_FOUND") } satisfies ActionData;
  }

  if (loggedInAccountData.data.id !== accountRes.data.id) {
    throw redirect("/login");
  }

  const formData = await request.formData();
  const nickname = formData.get("nickname") as string;
  const bio = formData.get("bio") as string;

  const res = await updateAccount(
    basePath,
    accountRes.data.name,
    bio,
    nickname,
    token
  );

  if (!res.ok) {
    return { error: apiErrorMessage(res.err) } satisfies ActionData;
  }

  return redirect(`/accounts/${accountRes.data.name}`);
};

export default function AccountEdit() {
  const loaderData = useLoaderData<typeof loader>();
  const actionData = useActionData<ActionData>();
  const errorMessage = actionData?.error;

  if (loaderData.error !== undefined) {
    return (
      <div className={styles.page}>
        <p>{loaderData.error}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1>Edit Account</h1>
      <p className={styles.accountName}>
        {loaderData.account.nickname} ({loaderData.account.name})
      </p>

      <Form method="post" className={styles.form}>
        <div className={styles.field}>
          <TextField
            label="Nickname"
            type="text"
            id="nickname"
            name="nickname"
            defaultValue={loaderData.account.nickname}
            placeholder="Nickname"
          />
        </div>

        <div className={styles.field}>
          <TextArea
            label="Bio"
            id="bio"
            name="bio"
            defaultValue={loaderData.account.bio}
            placeholder="Tell us about yourself"
            rows={5}
          />
        </div>

        {errorMessage ? (
          <FormError className={styles.errorMessage}>{errorMessage}</FormError>
        ) : null}

        <div className={styles.actions}>
          <SubmitButton>Update</SubmitButton>
          <a href={`/accounts/${loaderData.account.name}`}>
            <button type="button">Cancel</button>
          </a>
        </div>
      </Form>
    </div>
  );
}
