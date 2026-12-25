import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageHero from "@/components/PageHero";
import ApplicationForm from "@/components/ApplicationForm";
import { IMAGES } from "@/data/site";
import { useLang } from "@/i18n";

const ROLE_IMAGES = {
  driver: [IMAGES.fleetNight, IMAGES.fleetWinter, IMAGES.fleetPair],
  dispatcher: [IMAGES.aiSatellite, IMAGES.aiConvoy],
  mechanic: [IMAGES.aiDock, IMAGES.warehouse, IMAGES.aiFlatbed],
  shunter: [IMAGES.fleetForest, IMAGES.aiChassis],
};

export default function RoleApply() {
  const { role } = useParams();
  const { d } = useLang();
  const p = d.applyPage;
  const info = p.roles.find((r) => r.id === role);

  if (!info) return <Navigate to="/careers" replace />;

  return (
    <div data-testid={`role-apply-${role}`}>
      <PageHero images={ROLE_IMAGES[role]} eyebrow={p.rolesEyebrow} title={info.title} description={info.desc} />
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
        <Link
          to="/careers"
          data-testid="back-to-positions"
          className="font-mono-accent inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-500 transition-colors hover:text-orange-400"
        >
          <ArrowLeft size={14} /> {p.backToRoles}
        </Link>
        <div className="mt-6">
          <ApplicationForm role={role} />
        </div>
      </section>
    </div>
  );
}
