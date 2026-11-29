import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ShieldAlert, AlertTriangle, PhoneCall, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function SafetyPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 md:py-16 space-y-10">
        <div>
          <div className="text-primary font-bold text-[13px] uppercase tracking-[0.14em] mb-2">
            SAFETY & GUIDELINES
          </div>
          <h1 className="text-[36px] sm:text-[48px] font-[800] text-ink tracking-[-0.03em] leading-[1.1]">
            Safety, Limitations & Emergency Protocol
          </h1>
          <p className="text-muted text-[18px] mt-3 leading-relaxed">
            Essential guidelines for citizens encountering animals in distress. Human and animal safety must always come first.
          </p>
        </div>

        {/* Key Safety Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary-tint flex items-center justify-center text-primary mb-4">
              <ShieldAlert className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-[18px] text-ink mb-2">Do Not Put Yourself in Danger</h3>
            <p className="text-muted text-[15px] leading-relaxed">
              Never step into oncoming highway traffic, climb high electric structures, or enter deep drains. If an animal is in a high-risk zone, wait for equipped responders.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary-tint flex items-center justify-center text-primary mb-4">
              <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-[18px] text-ink mb-2">Aggressive or Frightened Animals</h3>
            <p className="text-muted text-[15px] leading-relaxed">
              Injured animals often bite out of fear or severe pain. Keep children and onlookers at a safe distance. Do not corner, cornering triggers aggressive defense.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary-tint flex items-center justify-center text-primary mb-4">
              <HelpCircle className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-[18px] text-ink mb-2">Wildlife Protocol (WPA 1972)</h3>
            <p className="text-muted text-[15px] leading-relaxed">
              Snakes, monkeys, leopards, deer, and raptors must never be captured or handled by unauthorized citizens. All wildlife cases are automatically referred to the Forest Department.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary-tint flex items-center justify-center text-primary mb-4">
              <PhoneCall className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-[18px] text-ink mb-2">No Medical Advice Guarantee</h3>
            <p className="text-muted text-[15px] leading-relaxed">
              This platform provides logistical coordination only. We do not diagnose illness or prescribe medication. Only registered veterinary practitioners can advise on medical care.
            </p>
          </div>
        </div>

        {/* Warning Banner */}
        <div className="p-6 rounded-card bg-[#fff7e6] border border-[#e6cf9c] text-[#5b4710] space-y-2">
          <h3 className="font-bold text-[17px]">Notice on Platform Limitations</h3>
          <p className="text-[15px] leading-relaxed">
            Animal Rescue Assistant operates as an advisory coordination portal connecting reports to volunteer networks and local rescue partners in India. We cannot guarantee immediate field dispatch or outcome timing.
          </p>
          <div className="pt-2">
            <Link
              href="/directory"
              className="text-primary font-bold underline underline-offset-4 text-[15px]"
            >
              View verified rescue directory for direct calling →
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
