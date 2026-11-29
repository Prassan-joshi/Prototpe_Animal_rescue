import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";

export default function DirectoryPage() {
  const contacts = [
    {
      name: "Karma Foundation",
      type: "Rescue organisation",
      status: "Verified",
      area: "Aundh, Pune",
      address:
        "Bungalow No. 1, Jacinta Villa, Ward No. 8, Aundh, Pune 411007 (opposite Sandalwood Society, near Ambedkar Chowk and Medipoint Hospital)",
      phone: "+91 83909 44337",
      tel: "+918390944337",
    },
    {
      name: "Hope For Paws",
      type: "Rescue organisation",
      status: "Verified",
      area: "Baner, Pashan, Pune",
      registeredAddress:
        "M9, Kumar Kubera Bahaar CHS, Baner Pashan Link Road, Pashan, Pune 411021",
      email: "hopeforpaws@gmail.com",
      phone: "9604222666",
      tel: "9604222666",
    },
    {
      name: "Paws Trust",
      type: "Rescue organisation",
      status: "Verified",
      area: "Bopodi, Pune",
      phone: "7947416461",
      tel: "7947416461",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-16">
        <h1 className="text-[36px] sm:text-[48px] md:text-[54px] font-[800] text-ink tracking-[-0.03em] leading-[1.08] mb-4">
          Rescue contacts in Pune
        </h1>

        <p className="text-muted text-[17px] sm:text-[19px] max-w-4xl leading-relaxed mb-10">
          Verified animal-welfare organisations you can contact directly. Please confirm availability by phone, since the platform cannot guarantee a rescue.
        </p>

        {/* 3 Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {contacts.map((contact) => (
            <div
              key={contact.name}
              className="bg-surface border border-border rounded-card p-7 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="bg-primary-tint text-primary-deep text-[13px] font-semibold px-3 py-1 rounded-full">
                    {contact.type}
                  </span>
                  <span className="text-[#1f5a38] text-[13px] font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{contact.status}</span>
                  </span>
                </div>

                <h2 className="text-[24px] font-[800] text-ink mb-4 tracking-tight">
                  {contact.name}
                </h2>

                <div className="space-y-3 text-[15px] text-muted">
                  <p>
                    <strong className="text-ink font-bold">Area:</strong> {contact.area}
                  </p>

                  {contact.address && (
                    <p className="leading-relaxed">
                      <strong className="text-ink font-bold">Address:</strong> {contact.address}
                    </p>
                  )}

                  {contact.registeredAddress && (
                    <p className="leading-relaxed">
                      <strong className="text-ink font-bold">Registered address:</strong>{" "}
                      {contact.registeredAddress}
                    </p>
                  )}

                  {contact.email && (
                    <p>
                      <strong className="text-ink font-bold">Email:</strong>{" "}
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-primary hover:underline"
                      >
                        {contact.email}
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border">
                <a
                  href={`tel:${contact.tel}`}
                  className="block font-bold text-[17px] text-ink hover:text-primary transition-colors"
                >
                  Phone: {contact.phone}
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Warning Panel */}
        <div className="p-5 rounded-card bg-[#fff7e6] border border-[#e6cf9c] text-[#5b4710] text-[15px] leading-relaxed shadow-sm">
          <strong className="font-bold">For immediate danger:</strong> call the organisation directly instead of waiting for an online status update. This directory does not guarantee a rescue.
        </div>
      </main>

      <Footer />
    </>
  );
}
