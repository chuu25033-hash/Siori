"use client";

import { useState } from "react";
import { SubjectRow } from "@/components/study-book/SubjectRow";
import {
  SUBJECT_INPUT_CLASS,
  SUBJECT_NOTE_CLASS,
  SUBJECT_TEXT_BUTTON_CLASS,
} from "@/components/study-book/subjectEditorStyles";
import { MAX_SUBJECT_NAME_LENGTH } from "@/data/subjects";
import { canAddSubject, SUBJECT_NOTES } from "@/features/subjects/subjects";
import { useSubjects } from "@/stores/SubjectsProvider";

/**
 * 科目の整え（CLAUDE.md §3.3）。消さずに「しまう」ので、過去の記録の名前は失われない。
 */
export function SubjectEditor() {
  const { ready, subjects, active, add, rename, archive, restore } = useSubjects();
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);

  if (!ready) return null;

  const archived = subjects.filter((s) => s.archived);
  const addable = canAddSubject(subjects);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = add(draft);
    setNote(result);
    if (!result) setDraft("");
  };

  const report = (result: string | null) => setNote(result);

  return (
    <div className="flex flex-col gap-5">
      {active.length === 0 ? (
        <p className={SUBJECT_NOTE_CLASS}>いまは、どの科目も並べていません。科目なしでも、机に向かえます。</p>
      ) : (
        <ul className="flex flex-col divide-y divide-ink/8 dark:divide-kinari/8">
          {active.map((subject) => (
            <SubjectRow
              key={subject.id}
              subject={subject}
              onRename={(name) => rename(subject.id, name)}
              onArchive={() => report(archive(subject.id))}
            />
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="flex flex-col gap-1.5">
        <label htmlFor="new-subject" className="font-serif text-xs tracking-[0.2em] text-ink/70 dark:text-kinari/70">
          新しい科目
        </label>
        <div className="flex items-center gap-2">
          <input
            id="new-subject"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_SUBJECT_NAME_LENGTH}
            placeholder="たとえば、世界史"
            disabled={!addable}
            className={SUBJECT_INPUT_CLASS}
          />
          <button type="submit" disabled={!addable} className={SUBJECT_TEXT_BUTTON_CLASS}>
            加える
          </button>
        </div>
        {(note || !addable) && (
          <p role="status" className={SUBJECT_NOTE_CLASS}>
            {note ?? SUBJECT_NOTES.full}
          </p>
        )}
      </form>

      {archived.length > 0 && (
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xs tracking-[0.2em] text-ink/55 dark:text-kinari/55">しまった科目</h3>
          <ul className="flex flex-col">
            {archived.map((subject) => (
              <li key={subject.id} className="flex items-center gap-2 py-1.5">
                <span className="flex-1 truncate font-sans text-sm tracking-[0.15em] text-ink/55 dark:text-kinari/55">
                  {subject.name}
                </span>
                <button
                  type="button"
                  onClick={() => report(restore(subject.id))}
                  disabled={!addable}
                  className={SUBJECT_TEXT_BUTTON_CLASS}
                >
                  戻す
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
