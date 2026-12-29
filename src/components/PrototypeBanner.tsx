import { site } from "@/config/site";

export default function PrototypeBanner() {
  return site.prototype ? (
    <div className="wrap border-t border-white/20 py-6 text-[10px] font-semibold tracking-[.14em] text-white/75">
      PROTOTIPO CONCEPTUAL · WOLFIM / 57UD10
    </div>
  ) : null;
}
