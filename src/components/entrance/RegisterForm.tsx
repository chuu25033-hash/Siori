"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

type RegisterFormProps = {
  onSubmit: (displayName: string) => void;
  onCancel: () => void;
};

const MAX_NAME_LENGTH = 20;

export function RegisterForm({ onSubmit, onCancel }: RegisterFormProps) {
  const [name, setName] = useState("");
  const trimmed = name.trim();

  return (
    <form
      className="flex flex-col items-center gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (trimmed) onSubmit(trimmed);
      }}
    >
      <label className="flex flex-col items-center gap-3">
        <span className="font-serif text-sm tracking-[0.2em] indent-[0.2em] text-ink/70 dark:text-kinari/70">
          お名前を、ひとつ。
        </span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_NAME_LENGTH}
          autoFocus
          className="w-56 border-b border-ink/30 bg-transparent px-1 py-2 text-center font-serif tracking-[0.15em] outline-none focus:border-matcha dark:border-kinari/30"
        />
      </label>
      <div className="flex flex-col items-center gap-3">
        <Button type="submit" variant="primary" disabled={!trimmed}>
          縁側へ上がる
        </Button>
        <Button onClick={onCancel} className="border-transparent">
          戻る
        </Button>
      </div>
    </form>
  );
}
