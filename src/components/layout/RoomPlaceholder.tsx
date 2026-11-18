type RoomPlaceholderProps = {
  title: string;
  note: string;
};

// Phase 2 以降で中身を作る部屋の仮の佇まい
export function RoomPlaceholder({ title, note }: RoomPlaceholderProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-12">
      <h1 className="font-serif text-2xl tracking-[0.4em]">{title}</h1>
      <p className="font-serif text-sm tracking-[0.2em] text-ink/60 dark:text-kinari/60">{note}</p>
    </main>
  );
}
