import { notFound } from "next/navigation";
import { ScenePreview } from "@/app/dev/scenery/ScenePreview";

// 開発時だけの確認用ページ。全章の風景（ネタバレを含む）を見られるため本番では 404 にする
export default function SceneryPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ScenePreview />;
}
