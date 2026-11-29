import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...");

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.aiSuggestion.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.outcome.deleteMany();
  await prisma.statusHistory.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.fosterInquiry.deleteMany();
  await prisma.fosterListing.deleteMany();
  await prisma.rescueReport.deleteMany();
  await prisma.user.deleteMany();
  await prisma.partner.deleteMany();

  const saltRounds = 10;
  const adminHash = await bcrypt.hash("AdminPass123!", saltRounds);
  const coordHash = await bcrypt.hash("CoordPass123!", saltRounds);
  const partnerHash = await bcrypt.hash("PartnerPass123!", saltRounds);

  // 1. Create the 3 REAL Pune Partner Organizations
  const karma = await prisma.partner.create({
    data: {
      organisationName: "Karma Foundation",
      type: "Rescue organisation",
      serviceAreas: "Aundh, Baner, Pune",
      capabilities: "Dogs, Cats, Small Animals, Veterinary Treatment, Ambulance",
      approvedContacts: "Phone: +91 83909 44337 | Address: Bungalow No. 1, Jacinta Villa, Ward No. 8, Aundh, Pune 411007",
      verificationStatus: "Verified",
      lastVerifiedDate: new Date("2026-11-29"),
      active: true,
      availabilityStatus: "AVAILABLE",
      capacity: 8,
    },
  });

  const hopeForPaws = await prisma.partner.create({
    data: {
      organisationName: "Hope For Paws",
      type: "Rescue organisation",
      serviceAreas: "Baner, Pashan, Pune",
      capabilities: "Dogs, Cats, Trauma Care, Sterilization & Post-Op",
      approvedContacts: "Phone: 9604222666 | Email: hopeforpaws@gmail.com | Address: M9, Kumar Kubera Bahaar CHS, Baner Pashan Link Road, Pashan, Pune 411021",
      verificationStatus: "Verified",
      lastVerifiedDate: new Date("2026-11-29"),
      active: true,
      availabilityStatus: "AVAILABLE",
      capacity: 6,
    },
  });

  const pawsTrust = await prisma.partner.create({
    data: {
      organisationName: "Paws Trust",
      type: "Rescue organisation",
      serviceAreas: "Bopodi, Khadki, Pune",
      capabilities: "Dogs, Street Cattle, Emergency First Aid",
      approvedContacts: "Phone: 7947416461",
      verificationStatus: "Verified",
      lastVerifiedDate: new Date("2026-11-29"),
      active: true,
      availabilityStatus: "AVAILABLE",
      capacity: 4,
    },
  });

  console.log("Created 3 real partner organisations.");

  // 2. Create Users
  // Admin
  const admin = await prisma.user.create({
    data: {
      displayName: "System Administrator",
      email: "admin@animalrescue.local",
      phone: "+91 98000 00001",
      passwordHash: adminHash,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  // Coordinators
  const coord1 = await prisma.user.create({
    data: {
      displayName: "Rohan Shinde (Lead Coordinator)",
      email: "coordinator1@animalrescue.local",
      phone: "+91 98000 00002",
      passwordHash: coordHash,
      role: "COORDINATOR",
      status: "ACTIVE",
    },
  });

  const coord2 = await prisma.user.create({
    data: {
      displayName: "Ananya Deshmukh (Triage Specialist)",
      email: "coordinator2@animalrescue.local",
      phone: "+91 98000 00003",
      passwordHash: coordHash,
      role: "COORDINATOR",
      status: "ACTIVE",
    },
  });

  // Partner Demo Accounts linked to the 3 real orgs
  const partnerUser1 = await prisma.user.create({
    data: {
      displayName: "Karma Foundation Dispatch",
      email: "karma@animalrescue.local",
      passwordHash: partnerHash,
      role: "PARTNER",
      status: "ACTIVE",
      partnerId: karma.id,
    },
  });

  const partnerUser2 = await prisma.user.create({
    data: {
      displayName: "Hope For Paws Dispatch",
      email: "hopeforpaws@animalrescue.local",
      passwordHash: partnerHash,
      role: "PARTNER",
      status: "ACTIVE",
      partnerId: hopeForPaws.id,
    },
  });

  const partnerUser3 = await prisma.user.create({
    data: {
      displayName: "Paws Trust Volunteer Desk",
      email: "pawstrust@animalrescue.local",
      passwordHash: partnerHash,
      role: "PARTNER",
      status: "ACTIVE",
      partnerId: pawsTrust.id,
    },
  });

  console.log("Created users (1 Admin, 2 Coordinators, 3 Partner demo logins).");

  // Helper for tracking token hash
  const demoTokenHash = "token_hash_demo_sample";

  // 3. Create 15 Demo Cases across all statuses
  const demoCases = [
    {
      caseId: "TKT-61823",
      category: "dog",
      description: "DEMO: Stray indie dog limping with open wound on left hind leg near tea stall.",
      locationText: "Opposite Medipoint Hospital, Aundh, Pune",
      landmark: "Near Medipoint Hospital",
      urgencyHints: JSON.stringify(["heavy_bleeding"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "ASSIGNED",
      createdAt: new Date(Date.now() - 3 * 3600 * 1000),
      assignedPartner: karma.id,
    },
    {
      caseId: "TKT-10492",
      category: "dog",
      description: "DEMO: Injured brown dog sitting by tea stall near Medipoint. Hind leg bleeding.",
      locationText: "Medipoint Hospital vicinity, Aundh, Pune",
      landmark: "Beside Chai Point",
      urgencyHints: JSON.stringify(["heavy_bleeding"]),
      urgencyLevel: "MEDIUM",
      officialUrgency: null,
      status: "UNDER_REVIEW",
      possibleDuplicateOf: "TKT-61823", // Duplicate pair
      createdAt: new Date(Date.now() - 2 * 3600 * 1000),
    },
    {
      caseId: "TKT-44912",
      category: "wildlife",
      description: "DEMO: Barn owl trapped in discarded plastic netting on a banyan branch.",
      locationText: "Pashan Lake Nature Trail, Pashan, Pune",
      landmark: "Near observation tower 2",
      urgencyHints: JSON.stringify(["trapped"]),
      urgencyLevel: "HIGH",
      officialUrgency: "CRITICAL",
      status: "REFERRED", // Wildlife referral
      createdAt: new Date(Date.now() - 6 * 3600 * 1000),
    },
    {
      caseId: "TKT-82103",
      category: "cat",
      description: "DEMO: Small kitten stuck behind electrical junction box, crying since morning.",
      locationText: "Baner Road, Near Balewadi Phata, Pune",
      landmark: "Behind Axis Bank ATM",
      urgencyHints: JSON.stringify(["trapped", "cannot_move"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "IN_PROGRESS",
      createdAt: new Date(Date.now() - 4 * 3600 * 1000),
      assignedPartner: hopeForPaws.id,
    },
    {
      caseId: "TKT-30918",
      category: "cattle",
      description: "DEMO: Injured cow with deep hoof laceration obstructing narrow road.",
      locationText: "Bopodi Main Bazaar, Pune",
      landmark: "Near Railway Crossing",
      urgencyHints: JSON.stringify(["traffic_danger", "cannot_move"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "ASSIGNED",
      createdAt: new Date(Date.now() - 8 * 3600 * 1000),
      assignedPartner: pawsTrust.id,
    },
    {
      caseId: "TKT-90142",
      category: "dog",
      description: "DEMO: Female dog nursing four pups under open construction shed exposed to cold rain.",
      locationText: "Pashan Sus Road, Pune",
      landmark: "Near Sai temple",
      urgencyHints: JSON.stringify([]),
      urgencyLevel: "LOW",
      officialUrgency: "LOW",
      status: "VERIFIED",
      createdAt: new Date(Date.now() - 12 * 3600 * 1000),
    },
    {
      caseId: "TKT-77341",
      category: "bird",
      description: "DEMO: Black kite with entangled manja string hanging from street lamp wire.",
      locationText: "Aundh DP Road, Pune",
      landmark: "Opposite Westend Mall entrance",
      urgencyHints: JSON.stringify(["trapped"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "SUBMITTED",
      createdAt: new Date(Date.now() - 1 * 3600 * 1000),
    },
    {
      caseId: "TKT-55120",
      category: "dog",
      description: "DEMO: Old dog with severe skin infection, losing fur, lethargic but calm.",
      locationText: "Khadki Cantonment Gate 4, Pune",
      landmark: "Near Military Hospital outer wall",
      urgencyHints: JSON.stringify([]),
      urgencyLevel: "LOW",
      officialUrgency: null,
      status: "SUBMITTED",
      createdAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      caseId: "TKT-23847",
      category: "cat",
      description: "DEMO: Ginger cat rescued from storm drain, stabilized and treated on-site.",
      locationText: "Sandalwood Society, Aundh, Pune",
      landmark: "Gate 1",
      urgencyHints: JSON.stringify(["trapped"]),
      urgencyLevel: "MEDIUM",
      officialUrgency: "MEDIUM",
      status: "RESOLVED",
      createdAt: new Date(Date.now() - 24 * 3600 * 1000),
      assignedPartner: karma.id,
      outcome: {
        category: "Treated On Site",
        note: "DEMO: Partner team cleared debris from drain, recovered kitten safely, hydrated and administered basic antiseptic.",
      },
    },
    {
      caseId: "TKT-11984",
      category: "dog",
      description: "DEMO: Caller reported aggressive dog barking at pedestrians; inspection showed territorial mother guarding pups.",
      locationText: "Kumar Kubera Bahaar Lane, Pashan, Pune",
      landmark: "Near Society Garden",
      urgencyHints: JSON.stringify(["aggressive_animal"]),
      urgencyLevel: "MEDIUM",
      officialUrgency: "LOW",
      status: "CLOSED",
      createdAt: new Date(Date.now() - 48 * 3600 * 1000),
      assignedPartner: hopeForPaws.id,
      outcome: {
        category: "False Alarm",
        note: "DEMO: Volunteer visited area. Dog was not rabid or hostile; feeder present. Situation resolved calmly.",
      },
    },
    {
      caseId: "TKT-65431",
      category: "other_domestic",
      description: "DEMO: Escaped pet rabbit spotted in community park, risk from stray dogs.",
      locationText: "Sindh Society, Aundh, Pune",
      landmark: "Central Lawn",
      urgencyHints: JSON.stringify(["traffic_danger"]),
      urgencyLevel: "MEDIUM",
      officialUrgency: "MEDIUM",
      status: "UNDER_REVIEW",
      createdAt: new Date(Date.now() - 5 * 3600 * 1000),
    },
    {
      caseId: "TKT-89210",
      category: "bird",
      description: "DEMO: Dehydrated pigeon unable to fly, sitting under parked scooter.",
      locationText: "Bopodi Bazaar Road, Pune",
      landmark: "Near Ganesh Mandir",
      urgencyHints: JSON.stringify([]),
      urgencyLevel: "LOW",
      officialUrgency: null,
      status: "SUBMITTED",
      createdAt: new Date(Date.now() - 45 * 60 * 1000),
    },
    {
      caseId: "TKT-41098",
      category: "dog",
      description: "DEMO: Dog suspected of ingesting rodenticide poison, foaming mildly.",
      locationText: "Baner Road, Near Pan Card Club, Pune",
      landmark: "Near Pan Card Club Road junction",
      urgencyHints: JSON.stringify(["suspected_poisoning"]),
      urgencyLevel: "HIGH",
      officialUrgency: "CRITICAL",
      status: "IN_PROGRESS",
      createdAt: new Date(Date.now() - 2 * 3600 * 1000),
      assignedPartner: hopeForPaws.id,
    },
    {
      caseId: "TKT-73215",
      category: "cattle",
      description: "DEMO: Calf stranded on divider during heavy evening traffic.",
      locationText: "Old Mumbai-Pune Highway, Khadki Section, Pune",
      landmark: "Opposite Khadki Railway Station",
      urgencyHints: JSON.stringify(["traffic_danger"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "RESOLVED",
      createdAt: new Date(Date.now() - 36 * 3600 * 1000),
      assignedPartner: pawsTrust.id,
      outcome: {
        category: "Rescued & Safe",
        note: "DEMO: Volunteer guided calf safely to adjacent pasture and notified local cattle caretaker.",
      },
    },
    {
      caseId: "TKT-58472",
      category: "dog",
      description: "DEMO: Pup with fractured forelimb after vehicle brush; sheltered by shopkeeper.",
      locationText: "Aundh-Ravet Road junction, Pune",
      landmark: "Near Reliance Fresh",
      urgencyHints: JSON.stringify(["cannot_move"]),
      urgencyLevel: "HIGH",
      officialUrgency: "HIGH",
      status: "VERIFIED",
      createdAt: new Date(Date.now() - 7 * 3600 * 1000),
    },
  ];

  for (const item of demoCases) {
    const report = await prisma.rescueReport.create({
      data: {
        caseId: item.caseId,
        category: item.category,
        description: item.description,
        locationText: item.locationText,
        landmark: item.landmark,
        trackingTokenHash: demoTokenHash,
        urgencyHints: item.urgencyHints,
        urgencyLevel: item.urgencyLevel,
        officialUrgency: item.officialUrgency,
        status: item.status,
        possibleDuplicateOf: item.possibleDuplicateOf || null,
        createdAt: item.createdAt,
      },
    });

    // Add initial status history
    await prisma.statusHistory.create({
      data: {
        caseId: item.caseId,
        oldStatus: "NONE",
        newStatus: "SUBMITTED",
        timestamp: item.createdAt,
        updatedByUserId: null,
        role: "CITIZEN",
        note: "Rescue ticket submitted via public portal.",
      },
    });

    if (item.status !== "SUBMITTED") {
      await prisma.statusHistory.create({
        data: {
          caseId: item.caseId,
          oldStatus: "SUBMITTED",
          newStatus: item.status,
          timestamp: new Date(item.createdAt.getTime() + 15 * 60 * 1000),
          updatedByUserId: coord1.id,
          role: "COORDINATOR",
          note: `Case transitioned to ${item.status} during coordinator review.`,
        },
      });
    }

    if (item.assignedPartner) {
      await prisma.assignment.create({
        data: {
          caseId: item.caseId,
          partnerId: item.assignedPartner,
          assignedAt: new Date(item.createdAt.getTime() + 20 * 60 * 1000),
          acceptanceState: item.status === "IN_PROGRESS" || item.status === "RESOLVED" || item.status === "CLOSED" ? "ACCEPTED" : "PENDING",
          notes: "Assigned by lead coordinator based on geographic proximity and partner capabilities.",
        },
      });
    }

    if (item.outcome) {
      await prisma.outcome.create({
        data: {
          caseId: item.caseId,
          category: item.outcome.category,
          authorisedNote: item.outcome.note,
          closedAt: new Date(item.createdAt.getTime() + 2 * 3600 * 1000),
        },
      });
    }

    // Add AI suggestion for wildlife or duplicate
    if (item.category === "wildlife") {
      await prisma.aiSuggestion.create({
        data: {
          caseId: item.caseId,
          type: "REFERRAL_RECOMMENDATION",
          payload: JSON.stringify({
            recommendedAction: "REFER_TO_AUTHORITY",
            authorityType: "Forest Department / ResQ Wildlife Transit Centre",
            reason: "Wildlife species detected in report. Handling requires forest authority clearance under Wildlife Protection Act 1972.",
            safetyWarning: "Do not touch or approach wildlife. Maintain safe perimeter.",
          }),
          confidence: 0.92,
          provider: "rule-based-offline",
          humanDecision: "ACCEPTED",
          decidedBy: coord1.id,
        },
      });
    }

    if (item.possibleDuplicateOf) {
      await prisma.aiSuggestion.create({
        data: {
          caseId: item.caseId,
          type: "DUPLICATE_DETECTION",
          payload: JSON.stringify({
            targetCaseId: item.possibleDuplicateOf,
            similarity: 0.84,
            reason: "High location token overlap ('Medipoint', 'Aundh') and same animal category ('dog').",
          }),
          confidence: 0.84,
          provider: "rule-based-offline",
          humanDecision: "PENDING",
        },
      });
    }
  }

  // 4. Create J4 Foster Listing Demo data
  await prisma.fosterListing.create({
    data: {
      partnerId: karma.id,
      animalName: "Bruno (Gentle Indie)",
      category: "dog",
      description: "2-year-old rescued male indie dog, fully vaccinated, dewormed, and house-trained. Looking for a patient home.",
      status: "APPROVED",
    },
  });

  await prisma.fosterListing.create({
    data: {
      partnerId: hopeForPaws.id,
      animalName: "Mittens (Playful Calico)",
      category: "cat",
      description: "6-month-old rescued kitten, sterilized, litter-trained, very affectionate.",
      status: "APPROVED",
    },
  });

  console.log("Seeded 15 demo cases and 2 foster listings successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
