"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Heart, CheckCircle2, ShieldAlert } from "lucide-react";

export default function FosterPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/foster")
      .then((res) => res.json())
      .then((data) => {
        if (data.listings) setListings(data.listings);
      });
  }, []);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;

    const res = await fetch("/api/foster", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: selectedListing.id,
        applicantName,
        contact,
        message,
      }),
    });

    if (res.ok) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setSelectedListing(null);
        setApplicantName("");
        setContact("");
        setMessage("");
      }, 3000);
    }
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-16">
        <div className="flex items-center justify-between mb-2">
          <div className="text-primary font-bold text-xs uppercase tracking-widest">
            NON-EMERGENCY ADOPTION & FOSTER
          </div>
          <span className="bg-primary-tint text-primary-deep text-xs font-bold px-3 py-1 rounded-full">
            Future-Scope Module J4
          </span>
        </div>

        <h1 className="text-[36px] sm:text-[48px] font-[800] text-ink tracking-tight mb-4">
          Adopt a Rescued Animal
        </h1>
        <p className="text-muted text-[18px] max-w-3xl mb-8 leading-relaxed">
          These rehabilitated animals are looking for safe, loving forever homes. Handled exclusively through verified partner welfare checks.
        </p>

        {/* Foster Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {listings.map((l) => (
            <div
              key={l.id}
              className="bg-surface border border-border rounded-card p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="w-full aspect-[4/3] rounded-[16px] bg-[#cfdad2] flex items-center justify-center text-[#2f4a3c] font-medium text-xs mb-4">
                  [ Photo: {l.animalName} ]
                </div>

                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-ink">{l.animalName}</h3>
                  <span className="text-xs bg-primary-tint text-primary-deep px-2.5 py-0.5 rounded-full capitalize font-semibold">
                    {l.category}
                  </span>
                </div>

                <p className="text-sm text-muted leading-relaxed mb-4">
                  {l.description}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted mb-4">
                  Shelter: <strong className="text-ink">{l.partner.organisationName}</strong> ({l.partner.serviceAreas.split(",")[0]})
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedListing(l)}
                  className="w-full bg-surface border border-border hover:border-primary text-ink font-bold text-sm py-2.5 rounded-btn transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-4 h-4 text-primary" />
                  <span>Express Interest</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Express Interest Form */}
        {selectedListing && (
          <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-card p-6 max-w-md w-full shadow-lg space-y-4">
              <h3 className="font-bold text-lg text-ink">
                Adoption Inquiry: {selectedListing.animalName}
              </h3>

              {submitted ? (
                <div className="p-4 bg-[#e4f0df] text-[#1f5a38] rounded-btn text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Your request has been forwarded to {selectedListing.partner.organisationName}. They will contact you after pre-screening!</span>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Phone or Email (Kept Private)</label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. 9820011223 or name@example.com"
                      className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">About Your Household / Pet Experience</label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell the shelter about your home, family, and past pet experience..."
                      className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedListing(null)}
                      className="bg-surface border border-border px-4 py-2 rounded-btn text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-primary text-white font-bold px-5 py-2 rounded-btn text-xs hover:bg-primary-deep"
                    >
                      Submit Application
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
