type RoomProps = {
  title: string;
  children: React.ReactNode;
};

/** 窓辺以外の部屋の佇まい。見出しと紙面を置く余白を揃える */
export function Room({ title, children }: RoomProps) {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-10 sm:px-10">
      <h1 className="text-center font-serif text-2xl tracking-[0.4em] indent-[0.4em]">{title}</h1>
      {children}
    </main>
  );
}
