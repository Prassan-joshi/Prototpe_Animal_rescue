import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-16 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Headline and Call-to-Action */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-primary font-bold text-[13px] md:text-[14px] uppercase tracking-[0.14em]">
              ANIMAL RESCUE REPORTING
            </div>

            <h1 className="text-[44px] sm:text-[56px] md:text-[68px] font-[800] text-ink tracking-[-0.035em] leading-[1.06]">
              Help an animal get the right attention, sooner.
            </h1>

            <p className="text-muted text-[18px] md:text-[20px] leading-[1.6] max-w-xl">
              Report an animal that needs help by sharing a photo, a few details, and where it was found. Every detail helps create a clear rescue request.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Link
                href="/report"
                className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[18px] px-8 py-4 rounded-btn shadow-btn transition-all duration-150 flex items-center gap-2 group"
              >
                <span>Report an animal</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>

            <p className="text-[14px] text-muted font-normal">
              Takes about 2 minutes
            </p>

            {/* Tip Card */}
            <div className="pt-4 max-w-md">
              <div className="bg-surface border border-border rounded-card p-5 flex items-start gap-4 shadow-sm">
                <div className="w-9 h-9 rounded-full bg-primary-tint flex items-center justify-center shrink-0 text-primary">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="font-bold text-[16px] text-ink">Every detail helps</h2>
                  <p className="text-muted text-[14px] mt-0.5 leading-relaxed">
                    A photo, location, and description make the request easier to understand.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Dog Photo */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[480px] aspect-[4/4.2] rounded-[32px] border border-border overflow-hidden shadow-sm relative">
              <img
                src="/hero-dog.jpg"
                alt="Friendly rescue dog"
                className="w-full h-full object-cover rounded-[32px]"
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
