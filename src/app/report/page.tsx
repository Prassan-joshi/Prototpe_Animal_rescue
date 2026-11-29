"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Upload, Check, AlertTriangle, MapPin, Loader2 } from "lucide-react";
import { URGENCY_HINTS } from "@/types";

export default function ReportWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("dog");
  const [description, setDescription] = useState<string>("");
  const [selectedHints, setSelectedHints] = useState<string[]>([]);
  const [locationText, setLocationText] = useState<string>("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [urgencyLevel, setUrgencyLevel] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [reporterContact, setReporterContact] = useState<string>("");
  const [consentGiven, setConsentGiven] = useState<boolean>(true);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  // Status & Errors
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isLocating, setIsLocating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize idempotency key and restore draft if any
  useEffect(() => {
    let key = sessionStorage.getItem("report_idempotency_key");
    if (!key) {
      key = "idem_" + Math.random().toString(36).substring(2) + "_" + Date.now();
      sessionStorage.setItem("report_idempotency_key", key);
    }
    setIdempotencyKey(key);

    const savedDraft = localStorage.getItem("report_draft");
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.locationText) setLocationText(parsed.locationText);
        if (parsed.selectedHints) setSelectedHints(parsed.selectedHints);
        if (parsed.urgencyLevel) setUrgencyLevel(parsed.urgencyLevel);
        if (parsed.reporterContact) setReporterContact(parsed.reporterContact);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Save draft locally
  useEffect(() => {
    localStorage.setItem(
      "report_draft",
      JSON.stringify({
        category,
        description,
        locationText,
        selectedHints,
        urgencyLevel,
        reporterContact,
      })
    );
  }, [category, description, locationText, selectedHints, urgencyLevel, reporterContact]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("File exceeds the 5 MB maximum size limit.");
      return;
    }

    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
    setErrorMessage(null);
  };

  const toggleHint = (id: string) => {
    setSelectedHints((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        if (!locationText) {
          setLocationText(`GPS: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
        }
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setErrorMessage("Could not obtain location. You can type the location manually.");
      },
      { timeout: 10000 }
    );
  };

  const validateStep2 = () => {
    if (!description.trim() || description.trim().length < 5) {
      setErrorMessage("Please describe what seems to be wrong (at least 5 characters).");
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setFieldErrors({});

    if (!locationText.trim() || locationText.trim().length < 3) {
      setErrorMessage("Please enter a location or landmark (at least 3 characters).");
      return;
    }

    if (!consentGiven) {
      setErrorMessage("Please accept the agreement to coordinate this rescue.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      formData.append(
        "payload",
        JSON.stringify({
          category,
          description,
          locationText,
          lat,
          lng,
          urgencyHints: selectedHints,
          urgencyLevel,
          reporterContact: reporterContact || null,
          consentGiven: true,
          idempotencyKey,
        })
      );

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        throw new Error(data.error || "Failed to submit rescue ticket.");
      }

      // Clear draft & key on successful submission
      localStorage.removeItem("report_draft");
      sessionStorage.removeItem("report_idempotency_key");

      // Save ticket in session storage for the confirmation page
      sessionStorage.setItem("last_ticket", JSON.stringify(data.ticket));

      router.push(`/report/confirmation?ticketId=${data.caseId}`);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Network error. Please retry; your report will not be duplicated."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 w-full max-w-[840px] mx-auto px-6 py-8 md:py-12">
        {/* Top Back link and Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => {
                if (step === 1) router.push("/");
                else setStep((prev) => (prev - 1) as any);
              }}
              className="inline-flex items-center gap-1.5 text-muted hover:text-ink font-medium text-[15px] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>

          {/* 3-segment Progress bar */}
          <div className="grid grid-cols-3 gap-3 w-full">
            <div
              className={`h-[5px] rounded-full transition-colors ${
                step >= 1 ? "bg-primary" : "bg-progress-off"
              }`}
            />
            <div
              className={`h-[5px] rounded-full transition-colors ${
                step >= 2 ? "bg-primary" : "bg-progress-off"
              }`}
            />
            <div
              className={`h-[5px] rounded-full transition-colors ${
                step >= 3 ? "bg-primary" : "bg-progress-off"
              }`}
            />
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-btn bg-[#fff1f0] border border-[#ffccc7] text-[#a8071a] text-[15px] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#cf1322]" />
            <div className="flex-1">
              <p className="font-semibold">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* ================= STEP 1: PHOTO ================= */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <div className="text-primary font-bold text-[13px] uppercase tracking-[0.14em] mb-2">
                STEP 1 OF 3
              </div>
              <h1 className="text-[34px] sm:text-[44px] font-[800] text-ink tracking-[-0.03em] leading-[1.1]">
                Add a photo of the animal
              </h1>
              <p className="text-muted text-[17px] sm:text-[19px] mt-3 leading-relaxed">
                A clear photo helps coordinators understand the situation. Only take one if it is safe: never go close to an injured or aggressive animal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#9fb3a6] rounded-card p-8 text-center bg-surface hover:bg-[#fafbf9] cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[260px]"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoSelect}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                />
                <h3 className="font-bold text-[18px] text-ink mb-1">Upload a photo</h3>
                <p className="text-muted text-[14px] mb-6">JPG, PNG or WebP, up to 5 MB</p>

                <button
                  type="button"
                  className="bg-surface border border-border text-ink font-bold text-[15px] px-6 py-2.5 rounded-btn hover:border-primary transition-colors"
                >
                  Choose file
                </button>
              </div>

              {/* Preview Box */}
              <div className="w-full min-h-[260px] rounded-card bg-[#cfdad2] border border-[#b8c7bc] flex items-center justify-center p-4 relative overflow-hidden">
                {photoPreview ? (
                  <div className="relative w-full h-full min-h-[230px] flex items-center justify-center">
                    <img
                      src={photoPreview}
                      alt="Uploaded preview"
                      className="max-h-[240px] max-w-full object-contain rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhotoFile(null);
                        setPhotoPreview(null);
                      }}
                      className="absolute top-2 right-2 bg-ink/75 hover:bg-ink text-white text-xs px-2.5 py-1 rounded font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <p className="text-[16px] font-medium text-[#2f4a3c] text-center px-4">
                    [ Preview placeholder: uploaded animal photo ]
                  </p>
                )}
              </div>
            </div>

            {/* Step 1 Actions */}
            <div className="pt-8 flex items-center justify-between border-t border-border">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-primary hover:text-primary-deep font-semibold text-[16px] underline underline-offset-4"
              >
                Skip photo
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[17px] px-8 py-3.5 rounded-btn shadow-btn transition-colors"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: DETAILS ================= */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[34px] sm:text-[44px] font-[800] text-ink tracking-[-0.03em] leading-[1.1]">
                Tell us about the animal
              </h1>
              <p className="text-muted text-[17px] sm:text-[19px] mt-3 leading-relaxed">
                Add the basic information you know. You can skip anything you&apos;re unsure about.
              </p>
            </div>

            {/* Animal Type */}
            <div className="space-y-2">
              <label htmlFor="animal-type" className="block font-bold text-[17px] text-ink">
                Animal type
              </label>
              <select
                id="animal-type"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface border border-border-input rounded-btn px-4 py-3.5 text-ink text-[16px] font-medium focus:border-primary transition-colors cursor-pointer"
              >
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="cattle">Cattle (Cow / Buffalo / Calf)</option>
                <option value="bird">Bird</option>
                <option value="other_domestic">Other domestic (Horse, Goat, Rabbit)</option>
                <option value="wildlife">Wildlife (Snake, Monkey, Deer, etc.)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label htmlFor="description" className="block font-bold text-[17px] text-ink">
                What seems to be wrong?
              </label>
              <textarea
                id="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="The animal is injured and limping on the road..."
                className="w-full bg-surface border border-border-input rounded-btn p-4 text-ink text-[16px] placeholder:text-muted focus:border-primary transition-colors"
              />
            </div>

            {/* Urgency Hints */}
            <div className="space-y-3">
              <label className="block font-bold text-[17px] text-ink">
                What can you see? <span className="font-normal text-muted text-[15px]">(hints only, not a diagnosis)</span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                {URGENCY_HINTS.map((hint) => {
                  const isChecked = selectedHints.includes(hint.id);
                  return (
                    <button
                      key={hint.id}
                      type="button"
                      onClick={() => toggleHint(hint.id)}
                      className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-btn border text-[15px] font-medium transition-all ${
                        isChecked
                          ? "bg-primary-tint border-primary text-primary-deep font-bold"
                          : "bg-surface border-border-input text-ink hover:border-muted"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded accent-primary w-4 h-4"
                      />
                      <span>{hint.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amber Safety Guidance Panel */}
            <div className="p-4 rounded-btn bg-[#fff7e6] border border-[#e6cf9c] text-[#5b4710] text-[15px] leading-relaxed">
              Safety: do not touch, feed or move an injured animal if it is not safe. Never handle wildlife yourself.
            </div>

            {/* Step 2 Actions */}
            <div className="pt-8 flex items-center justify-between border-t border-border">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="bg-surface border border-border text-ink font-bold text-[16px] px-8 py-3.5 rounded-btn hover:border-primary transition-colors"
              >
                Back
              </button>

              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[17px] px-8 py-3.5 rounded-btn shadow-btn transition-colors"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: LOCATION & PRIORITY ================= */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[34px] sm:text-[44px] font-[800] text-ink tracking-[-0.03em] leading-[1.1]">
                Where is the animal?
              </h1>
              <p className="text-muted text-[17px] sm:text-[19px] mt-3 leading-relaxed">
                Add the location and tell us how urgent the situation feels to you.
              </p>
            </div>

            {/* Location / landmark */}
            <div className="space-y-2">
              <label htmlFor="location-landmark" className="block font-bold text-[17px] text-ink">
                Location / landmark
              </label>
              <input
                id="location-landmark"
                type="text"
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="e.g. Near Medipoint Hospital, Aundh, Pune"
                className="w-full bg-surface border border-border-input rounded-btn px-4 py-3.5 text-ink text-[16px] placeholder:text-muted focus:border-primary transition-colors"
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={isLocating}
                  className="bg-surface border border-border text-ink hover:border-primary font-semibold text-[14px] px-4 py-2 rounded-btn inline-flex items-center gap-1.5 transition-colors self-start"
                >
                  {isLocating ? (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  ) : (
                    <MapPin className="w-4 h-4 text-primary" />
                  )}
                  <span>Use my current location</span>
                </button>
                <span className="text-[13px] text-muted">
                  Optional. Asks your permission first. Exact location is never shown publicly.
                </span>
              </div>
            </div>

            {/* Reporter Priority Segmented Control */}
            <div className="space-y-2">
              <label className="block font-bold text-[17px] text-ink">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((lvl) => {
                  const isSelected = urgencyLevel === lvl;
                  const label = lvl === "LOW" ? "Low" : lvl === "MEDIUM" ? "Medium" : "High";
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setUrgencyLevel(lvl)}
                      className={`py-3.5 px-4 rounded-btn border text-[16px] text-center font-bold transition-all ${
                        isSelected
                          ? "bg-primary-tint border-primary text-primary-deep shadow-sm"
                          : "bg-surface border-border-input text-ink hover:border-muted"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact details */}
            <div className="space-y-2">
              <label htmlFor="contact" className="block font-bold text-[17px] text-ink">
                Your phone or email <span className="font-normal text-muted text-[15px]">(kept private)</span>
              </label>
              <input
                id="contact"
                type="text"
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                placeholder="name@example.com or 9876543210"
                className="w-full bg-surface border border-border-input rounded-btn px-4 py-3.5 text-ink text-[16px] placeholder:text-muted focus:border-primary transition-colors"
              />
            </div>

            {/* Consent Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="rounded accent-primary w-4 h-4 mt-1 shrink-0"
                />
                <span className="text-[15px] text-ink leading-snug">
                  I agree that my details are used only to coordinate this rescue request.
                </span>
              </label>
            </div>

            {/* Step 3 Actions */}
            <div className="pt-8 flex items-center justify-between border-t border-border">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={submitting}
                className="bg-surface border border-border text-ink font-bold text-[16px] px-8 py-3.5 rounded-btn hover:border-primary transition-colors"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-primary hover:bg-primary-deep disabled:opacity-75 text-on-primary font-bold text-[17px] px-8 py-3.5 rounded-btn shadow-btn transition-colors inline-flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Submitting ticket...</span>
                  </>
                ) : (
                  <span>Submit rescue ticket →</span>
                )}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
