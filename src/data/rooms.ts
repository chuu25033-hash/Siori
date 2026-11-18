export type Room = {
  href: "/engawa" | "/study-book" | "/archive" | "/missions";
  label: string;
};

// 並び順が古民家の奥行き＝襖を引く向き（遷移方向）を決める
export const ROOMS: readonly Room[] = [
  { href: "/engawa", label: "縁側" },
  { href: "/study-book", label: "書斎" },
  { href: "/archive", label: "蔵" },
  { href: "/missions", label: "お務め" },
];

/** 背景に縁側の風景を描く部屋。ヘッダー・フッターが軒と板の間（濃い木）に載る */
export const SCENIC_ROUTES: readonly Room["href"][] = ["/engawa"];
