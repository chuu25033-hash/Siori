"use client";

import { useState } from "react";
import {
  SUBJECT_INPUT_CLASS,
  SUBJECT_NOTE_CLASS,
  SUBJECT_TEXT_BUTTON_CLASS,
} from "@/components/study-book/subjectEditorStyles";
import { MAX_SUBJECT_NAME_LENGTH } from "@/data/subjects";
import type { Subject } from "@/types";

type SubjectRowProps = {
  subject: Subject;
  /** 失敗時は添え書き、成功時は null を返す */
  onRename: (name: string) => string | null;
  onArchive: () => void;
};

/** 並べている科目の一行。名を改める・しまう */
export function SubjectRow({ subject, onRename, onArchive }: SubjectRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(subject.name);
  const [note, setNote] = useState<string | null>(null);

  const startEditing = () => {
    setDraft(subject.name);
    setNote(null);
    setEditing(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onRename(draft);
    setNote(result);
    if (!result) setEditing(false);
  };

  if (editing) {
    return (
      <li className="flex flex-col gap-1.5 py-2.5">
        <form onSubmit={submit} className="flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
            maxLength={MAX_SUBJECT_NAME_LENGTH}
            aria-label={`${subject.name}の新しい名`}
            autoFocus
            className={SUBJECT_INPUT_CLASS}
          />
          <button type="submit" className={SUBJECT_TEXT_BUTTON_CLASS}>
            改める
          </button>
          <button type="button" onClick={() => setEditing(false)} className={SUBJECT_TEXT_BUTTON_CLASS}>
            やめる
          </button>
        </form>
        {note && (
          <p role="status" className={SUBJECT_NOTE_CLASS}>
            {note}
          </p>
        )}
      </li>
    );
  }

  return (
    <li className="flex items-center gap-2 py-2.5">
      <span className="flex-1 truncate font-sans text-sm tracking-[0.15em]">{subject.name}</span>
      <button type="button" onClick={startEditing} className={SUBJECT_TEXT_BUTTON_CLASS}>
        名を改める
      </button>
      <button
        type="button"
        onClick={onArchive}
        title="窓辺の選択からは外れますが、これまでの記録には残ります"
        className={SUBJECT_TEXT_BUTTON_CLASS}
      >
        しまう
      </button>
    </li>
  );
}
