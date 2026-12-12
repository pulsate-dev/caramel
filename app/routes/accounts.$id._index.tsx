import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { data, redirect, useLoaderData } from "react-router";

import { EmptyState } from "~/components/emptyState";
import { FollowButton } from "~/components/followButton";
import { LoadMoreNoteButton } from "~/components/loadMoreNote";
import type { NoteProps } from "~/components/note";
import { Note } from "~/components/note";
import type { AccountResponse } from "~/lib/api/account";
import { account, accountTimeline } from "~/lib/api/account";
import { apiErrorMessage } from "~/lib/api/errorMessage";
import { getToken } from "~/lib/api/getToken";
import { loggedInAccount } from "~/lib/api/loggedInAccount";
import { fetchOriginalNotes } from "~/lib/api/note";
import {
  accountRelationship,
  type AccountRelationshipResponse,
} from "~/lib/api/relationship";
import type { TimelineResponse } from "~/lib/api/timeline";
import { cloudflareContext } from "~/lib/cloudflareContext";
import { defaultAccountAvatar } from "~/lib/defaultAccountImage";
import { toNoteProps } from "~/lib/timeline";

import styles from "~/styles/account.module.css";

export const loader = async ({
  request,
  params,
  context,
}: LoaderFunctionArgs): Promise<
  | { error: string }
  | {
      error: undefined;
      account: AccountResponse;
      timeline: TimelineResponse[];
      loggedInAccountID: string;
      relationships: AccountRelationshipResponse;
      originalNotes: TimelineResponse[];
    }
> => {
  const basePath = context.get(cloudflareContext).env.API_BASE_URL;

  const isLoggedIn = await getToken(request);
  if (!isLoggedIn.ok) {
    throw redirect("/login");
  }
  const token = isLoggedIn.data;

  if (!params.id) return { error: "invalid id" };

  const accountRes = await account(params.id, token, basePath);
  if (!accountRes.ok) {
    return { error: apiErrorMessage(accountRes.err) };
  }

  const query = new URL(request.url).searchParams;
  const beforeID = query.get("before_id") ?? undefined;
  const afterID = query.get("after_id") ?? undefined;
  if (beforeID && afterID) {
    throw data("before_id and after_id cannot be used together", {
      status: 400,
    });
  }

  const timelineRes = await accountTimeline(
    accountRes.data.id,
    token,
    basePath,
    beforeID,
    afterID
  );
  if (!timelineRes.ok) {
    return { error: apiErrorMessage(timelineRes.err) };
  }
  if (afterID && timelineRes.data.length === 0) {
    throw redirect(`/accounts/${accountRes.data.name}`);
  }

  const loggedInAccountDatum = await loggedInAccount(request, basePath);
  if (!loggedInAccountDatum.ok) {
    throw redirect("/login");
  }

  const relationshipRes = await accountRelationship(
    basePath,
    token,
    accountRes.data.id
  );
  if (!relationshipRes.ok) {
    return { error: "failed to fetch relationship" };
  }

  const originalNotes = await fetchOriginalNotes(
    timelineRes.data,
    token,
    basePath
  );

  return {
    error: undefined,
    account: accountRes.data,
    timeline: timelineRes.data,
    loggedInAccountID: loggedInAccountDatum.data.id,
    relationships: relationshipRes.data,
    originalNotes,
  };
};

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  if (!loaderData) {
    return [{ title: "Account | Caramel" }, { content: "noindex" }];
  }
  if (loaderData.error !== undefined) {
    return [{ title: "Account | Caramel" }, { content: "noindex" }];
  }

  // ToDo: アカウントが外部アカウントである場合はnoindexを設定する (v0.1.0以降に対応する)
  return [
    {
      title: `${loaderData.account.nickname} (${loaderData.account.name}) | Caramel`,
    },
  ];
};

export default function Account() {
  const data = useLoaderData<typeof loader>();
  if (data.error !== undefined) {
    return <div>{data.error}</div>;
  }

  const timelineNotes = data.timeline.map((note) =>
    toNoteProps(note, data.loggedInAccountID, data.originalNotes)
  );

  const isThisAccountSelf = data.account.id === data.loggedInAccountID;
  return (
    <>
      <div className={styles.accountData}>
        <div>
          <img
            className={styles.avatarImage}
            src={defaultAccountAvatar(data.account.avatar)}
            alt={`${data.account.nickname}'s avatar image`}
            loading={"lazy"}
          />
        </div>
        <h1 className={styles.accountName}>
          {data.account.nickname} <span>{data.account.name}</span>
        </h1>

        {!isThisAccountSelf && (
          <FollowButton
            accountName={data.account.name}
            relationship={data.relationships}
          />
        )}

        {isThisAccountSelf && (
          <a href={`/accounts/${data.account.name}/edit`}>
            <button type="button">Edit Profile</button>
          </a>
        )}

        <p>{data.account.bio}</p>
        <div>
          <p>
            <a href={`/accounts/${data.account.name}/following`}>
              {data.account.following_count} following
            </a>
            {" | "}
            <a href={`/accounts/${data.account.name}/follower`}>
              {data.account.followed_count} followers
            </a>
          </p>
        </div>
      </div>

      {timelineNotes.length === 0 ? (
        // NOTE: paramsで指定されたアカウントが空である場合は404が表示されるので，ここではnon-null assertionを使う
        <EmptyState emoji="💭">
          <h3>No notes yet</h3>
          <p>
            {isThisAccountSelf
              ? "Your notes will appear here when you post them."
              : `${data.account.name} hasn&#39;t made any notes yet.`}
          </p>
        </EmptyState>
      ) : (
        <AccountTimeline notes={timelineNotes} />
      )}
    </>
  );
}

interface AccountTimelineProps {
  notes: readonly NoteProps[];
}

const AccountTimeline = ({ notes }: AccountTimelineProps) => {
  return (
    <div>
      <div>
        <LoadMoreNoteButton type="newer" noteID={notes[0].id} />
      </div>

      {notes.map((note) => {
        return <Note key={note.id} {...note} />;
      })}

      <div>
        {notes.length >= 20 && (
          <LoadMoreNoteButton type="older" noteID={notes.at(-1)!.id} />
        )}
      </div>
    </div>
  );
};
