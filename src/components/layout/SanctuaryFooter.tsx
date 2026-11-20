import { AmbientMixer } from "@/components/audio/AmbientMixer";
import { FrameTone } from "@/components/layout/FrameTone";
import { PowerSavingToggle } from "@/components/layout/PowerSavingToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function SanctuaryFooter() {
  return (
    <FrameTone as="footer" className="peripheral flex items-center justify-end gap-6 px-6 pb-6 sm:px-10">
      <AmbientMixer />
      <ThemeToggle />
      <PowerSavingToggle />
    </FrameTone>
  );
}
