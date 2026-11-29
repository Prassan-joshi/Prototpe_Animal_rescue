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

          {/* Right Column: Hero Image / Photo Placeholder */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[480px] aspect-[4/4.2] rounded-[32px] bg-[#cfdad2] border border-[#b8c7bc] flex flex-col items-center justify-center p-8 text-center text-[#2f4a3c] relative overflow-hidden shadow-sm">
              {/* Illustrated dog silhouette watermark or friendly placeholder */}
              <div className="w-24 h-24 mb-4 rounded-full bg-[#bdccc0] flex items-center justify-center text-[#244d3b]">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0v-4m-4-5h8m-8-4h.01M16 8h.01" />
                </svg>
              </div>
              <p className="text-[17px] font-semibold text-[#233f30]">
                [ Photo placeholder: friendly dog, close-up ]
              </p>
              <p className="text-[13px] text-[#4a5f51] mt-2 max-w-xs">
                In production, replace with a royalty-free friendly dog image in /public/hero-dog.jpg
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
