import { cn } from "@/lib/cn";

type GardenGrassProps = {
  className?: string;
};

const BLADES = [
  { d: "M10 60 C12 40 8 24 4 10 C12 26 16 42 16 60 Z", duration: 6.1, delay: 0 },
  { d: "M20 60 C22 36 24 20 30 4 C28 22 28 40 28 60 Z", duration: 7.4, delay: -2.2 },
  { d: "M32 60 C32 44 36 30 46 18 C40 32 38 46 38 60 Z", duration: 5.6, delay: -1.1 },
  { d: "M44 60 C46 46 52 36 62 30 C56 40 52 50 50 60 Z", duration: 6.8, delay: -3.5 },
  { d: "M54 60 C54 50 50 40 42 32 C52 38 58 48 60 60 Z", duration: 7.9, delay: -0.6 },
];

/** 縁側の縁からのぞく庭の草。根元を支点にゆっくりなびく */
export function GardenGrass({ className }: GardenGrassProps) {
  return (
    <svg className={cn("absolute h-auto w-[clamp(48px,5vw,84px)]", className)} viewBox="0 0 66 60">
      {BLADES.map((blade) => (
        <path
          key={blade.d}
          className="sc-grass sc-grass-blade sc-shape sc-w-midori"
          style={{ animationDuration: `${blade.duration}s`, animationDelay: `${blade.delay}s` }}
          d={blade.d}
        />
      ))}
    </svg>
  );
}
