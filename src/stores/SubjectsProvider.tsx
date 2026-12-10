"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_SUBJECTS } from "@/data/subjects";
import {
  activeSubjects,
  addSubject,
  archiveSubject,
  isSubjectList,
  renameSubject,
  restoreSubject,
  type SubjectEditResult,
} from "@/features/subjects/subjects";
import { readJson, writeJson } from "@/lib/storage";
import type { ID, Subject } from "@/types";

const ENTITY = "subjects";

/** 失敗時は添え書き、成功時は null */
type EditOutcome = string | null;

type SubjectsContextValue = {
  /** LocalStorage からの復元が済んだか。済むまで科目は出さない */
  ready: boolean;
  /** しまった科目も含む（過去の記録の名前を引くため） */
  subjects: Subject[];
  /** 窓辺で選べる科目 */
  active: Subject[];
  add: (name: string) => EditOutcome;
  rename: (id: ID, name: string) => EditOutcome;
  archive: (id: ID) => EditOutcome;
  restore: (id: ID) => EditOutcome;
  /** 一覧をまるごと置き換える（アカウントと同期したとき） */
  replaceAll: (subjects: Subject[]) => void;
};

const SubjectsContext = createContext<SubjectsContextValue | null>(null);

export function SubjectsProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>(() => [...DEFAULT_SUBJECTS]);
  const [ready, setReady] = useState(false);
  // 結果（添え書き）を呼び出し側へ同期的に返すため、最新の一覧を ref でも持つ
  const subjectsRef = useRef(subjects);

  useEffect(() => {
    const stored = readJson<unknown>(ENTITY);
    if (isSubjectList(stored)) {
      subjectsRef.current = stored;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- LocalStorage はマウント後にしか読めない
      setSubjects(stored);
    }
    setReady(true);
  }, []);

  const apply = useCallback((result: SubjectEditResult): EditOutcome => {
    if (!result.ok) return result.note;
    subjectsRef.current = result.subjects;
    setSubjects(result.subjects);
    writeJson(ENTITY, result.subjects);
    return null;
  }, []);

  const add = useCallback(
    (name: string) => apply(addSubject(subjectsRef.current, name, crypto.randomUUID())),
    [apply],
  );
  const rename = useCallback((id: ID, name: string) => apply(renameSubject(subjectsRef.current, id, name)), [apply]);
  const archive = useCallback((id: ID) => apply(archiveSubject(subjectsRef.current, id)), [apply]);
  const restore = useCallback((id: ID) => apply(restoreSubject(subjectsRef.current, id)), [apply]);

  const replaceAll = useCallback((next: Subject[]) => {
    subjectsRef.current = next;
    setSubjects(next);
    writeJson(ENTITY, next);
  }, []);

  const value = useMemo(
    () => ({ ready, subjects, active: activeSubjects(subjects), add, rename, archive, restore, replaceAll }),
    [ready, subjects, add, rename, archive, restore, replaceAll],
  );

  return <SubjectsContext value={value}>{children}</SubjectsContext>;
}

export function useSubjects() {
  const ctx = useContext(SubjectsContext);
  if (!ctx) throw new Error("useSubjects は SubjectsProvider の内側で使うこと");
  return ctx;
}
