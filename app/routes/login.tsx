import type { ActionFunctionArgs, MetaFunction } from "react-router";
import { Form, Link, redirect, useActionData } from "react-router";

import { FormError, SubmitButton, TextField } from "~/components/formControls";
import { apiErrorMessage } from "~/lib/api/errorMessage";
import { accountCookie, login } from "~/lib/api/login";
import { cloudflareContext } from "~/lib/cloudflareContext";

import styles from "~/components/login.module.css";

type ActionData = {
  error: string;
};

export const meta: MetaFunction = () => {
  return [
    {
      title: "Sign in | Caramel",
    },
    {
      content: "noindex",
    },
  ];
};

export const action = async ({ request, context }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const email = formData.get("email") as string;
  const passphrase = formData.get("passphrase") as string;

  const basePath = context.get(cloudflareContext).env.API_BASE_URL;
  const res = await login({ email, passphrase }, basePath);
  if (!res.ok) {
    return { error: apiErrorMessage(res.err) } satisfies ActionData;
  }

  const accountTokenCookie = await accountCookie.serialize(
    res.data.authorization_token,
    { httpOnly: true, sameSite: "strict" }
  );

  return redirect("/", {
    headers: {
      "Set-Cookie": accountTokenCookie,
    },
  });
};

export default function Login() {
  const actionData = useActionData<ActionData>();
  const errorMessage = actionData?.error;

  return (
    <>
      <h1 className={styles.loginForm}>Welcome back</h1>
      <p className={styles.loginForm}>
        New to this instance? <Link to="/signup">Sign up</Link>
      </p>

      <Form method="post" className={styles.loginForm}>
        <TextField
          label="Email address [required]"
          type="email"
          id="email"
          name="email"
          required
          placeholder="name@example.com"
          autoComplete="username"
        />
        <TextField
          label="Passphrase [required]"
          type="password"
          id="password"
          name="passphrase"
          required
          autoComplete="current-password"
        />

        {errorMessage ? (
          <FormError className={styles.errorMessage}>{errorMessage}</FormError>
        ) : null}

        <SubmitButton>Log in</SubmitButton>
      </Form>
    </>
  );
}
