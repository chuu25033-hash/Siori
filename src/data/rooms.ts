export type Room = {
  href: "/engawa" | "/study-book" | "/archive" | "/missions";
  label: string;
};

// 並び順が家の奥行き＝襖を引く向き（遷移方向）を決める。/engawa は旧名のまま据え置くが表記は「窓辺」
export const ROOMS: readonly Room[] = [
  { href: "/engawa", label: "窓辺" },
  { href: "/study-book", label: "書斎" },
  { href: "/archive", label: "蔵" },
  { href: "/missions", label: "お務め" },
];

/** 背景に冬の窓辺の風景を描く部屋。ヘッダー・フッターが窓枠の暗がりに載る */
export const SCENIC_ROUTES: readonly Room["href"][] = ["/engawa"];
