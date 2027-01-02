import CarrierPacket from "@/components/CarrierPacket";

export default function CarrierPacketPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6" data-testid="carrier-packet-page">
      <h1 className="font-condensed text-4xl font-extrabold uppercase text-white">Carrier packet</h1>
      <p className="mt-4 text-slate-300">
        Majha Wala Transportation Inc. USDOT 4163476 · MC 1600290. Request the carrier packet below or call dispatch at (269) 325-1241.
      </p>
      <div className="mt-8">
        <CarrierPacket />
      </div>
    </div>
  );
}
