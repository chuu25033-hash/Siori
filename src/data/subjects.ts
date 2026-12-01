import type { Subject } from "@/types";

/** 既定の科目。保存された科目がないときはここから始める */
export const DEFAULT_SUBJECTS: readonly Subject[] = [
  { id: "math", name: "数学" },
  { id: "english", name: "英語" },
  { id: "japanese", name: "国語" },
  { id: "science", name: "理科" },
];

/** 並べられる科目（しまったものは数えない）。ピルが窓辺で溢れない数に留める */
export const MAX_SUBJECTS = 12;
/** 科目名の最大文字数。書斎の横棒の見出し幅に収まる長さ */
export const MAX_SUBJECT_NAME_LENGTH = 8;

export const NO_SUBJECT_LABEL = "科目なし";
