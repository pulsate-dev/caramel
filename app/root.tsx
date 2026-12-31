import {
  isRouteErrorResponse,
  Link,
  Links,
  type LoaderFunctionArgs,
  Meta,
  Outlet,
  Scripts,
  useRouteError,
  useRouteLoaderData,
} from "react-router";

import { SideBar } from "~/components/sideBar";
import {
  loggedInAccount,
  type LoggedInAccountResponse,
} from "~/lib/api/loggedInAccount";
import { cloudflareContext } from "~/lib/cloudflareContext";

import "~/styles/tokens.css";
import styles from "~/root.module.css";

export async function loader({
  request,
  context,
}: LoaderFunctionArgs): Promise<LoggedInAccountResponse> {
  const basePath = context.get(cloudflareContext).env.API_BASE_URL;
  return loggedInAccount(request, basePath);
}

export function Layout({ children }: { children: React.ReactNode }) {
  const loaderData = useRouteLoaderData<typeof loader>("root");
  const loggedInAccountDatum = loaderData?.ok ? loaderData.data : undefined;

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon-mini.png" />
        <link rel="icon" href="/favicon.svg" />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className={styles.center}>
          <div className={styles.layout}>
            <SideBar loggedInAccountDatum={loggedInAccountDatum} />
            <div className={styles.root}>
              {children}
              <Scripts />
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <main>
        <h1>Page not found</h1>
        <Link to="/">Back to home</Link>
      </main>
    );
  }

  return <h1>Something went wrong</h1>;
}

export default function App() {
  return <Outlet />;
}
