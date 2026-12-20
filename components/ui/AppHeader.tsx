import BrandLogo from "./BrandLogo";

export default function AppHeader() {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
      <BrandLogo size={38} />
      <span className="text-xs font-medium text-ink-400">تعلّم مهارة. اترك أثر.</span>
    </div>
  );
}
