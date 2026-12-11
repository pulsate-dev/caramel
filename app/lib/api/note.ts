import { getV0NotesId } from "@pulsate-dev/exp-api-types";

import type { TimelineResponse } from "~/lib/api/timeline";

import { logger } from "../logger";
import type { ApiResult } from "./apiResult";
import { apiOptions } from "./client";

export const fetchOriginalNotes = async (
  notes: TimelineResponse[],
  token: string,
  basePath: string
): Promise<TimelineResponse[]> => {
  const renoteNotes = notes.filter((note) => note.original_note_id);
  const results = await Promise.all(
    renoteNotes.map((note) =>
      fetchNote(token, basePath, note.original_note_id!)
    )
  );
  return results.flatMap((result) => (result.ok ? [result.data] : []));
};

export const fetchNote = async (
  token: string,
  basePath: string,
  noteID: string
): Promise<
  ApiResult<
    TimelineResponse,
    "NOTE_NOT_FOUND" | "INTERNAL_SERVER_ERROR" | "UNKNOWN_ERROR"
  >
> => {
  try {
    const {
      data: note,
      error,
      response,
    } = await getV0NotesId({
      ...apiOptions(basePath, token, `/v0/notes/${encodeURIComponent(noteID)}`),
      path: { id: noteID },
    });
    if (error || !note) {
      logger.error("Fetch notes error:", error);
      switch (response?.status) {
        case 404:
          return { ok: false, err: "NOTE_NOT_FOUND" };
        case 500:
          return { ok: false, err: "INTERNAL_SERVER_ERROR" };
        default:
          return { ok: false, err: "UNKNOWN_ERROR" };
      }
    }
    return {
      ok: true,
      data: {
        ...note,
        created_at: new Date(note.created_at),
        visibility: note.visibility as TimelineResponse["visibility"],
      },
    };
  } catch (e) {
    logger.error("Unexpected Error:", e);
    return { ok: false, err: "UNKNOWN_ERROR" };
  }
};
