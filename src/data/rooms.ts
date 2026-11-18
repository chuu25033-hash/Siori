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
