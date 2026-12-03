import { keepInList, uiList } from "../storage/ui-state";
import type { DocTab } from "./doc-tabs";

/** The documents left read-only, and those left editable by hand, by path. */
function readOnlyPaths(): string[] {
  return uiList("readOnlyPaths");
}
function editablePaths(): string[] {
  return uiList("editablePaths");
}

/** Whether the tab is read-only: as set on it, else as its file was left. */
export function tabReadOnly(tab: DocTab): boolean {
  // The licenses are a record, not a guide to try things in.
  if (tab.helpDoc === "licenses") return true;
  if (tab.readOnly !== undefined) return tab.readOnly;
  return tab.path !== null && readOnlyPaths().includes(tab.path);
}

/** Remembers whether the file at `path` is read-only, for when it opens
 *  again - the other way too, so Settings' reading mode doesn't take a file
 *  the writer opened to edit. */
export function keepReadOnly(path: string, on: boolean): void {
  keepInList("readOnlyPaths", path, on);
  keepInList("editablePaths", path, !on);
}

/** Whether the file at `path` was left read-only or editable by hand (View ›
 *  Reading mode, or the title bar's padlock); null when it never was. */
export function keptReadOnly(path: string): boolean | null {
  if (readOnlyPaths().includes(path)) return true;
  if (editablePaths().includes(path)) return false;
  return null;
}

/** What a file opens as: the way it was left, else - for a Markdown
 *  document - Settings' default (settings-values.ts's MarkdownOpenMode).
 *  Pure, so a test can give it its own choices. */
export function openReadOnly(
  kept: boolean | null,
  markdown: boolean,
  markdownDefaultRead: boolean,
): boolean {
  if (kept !== null) return kept;
  return markdown && markdownDefaultRead;
}
