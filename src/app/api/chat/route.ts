import { NextRequest, NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { messages, message } = await req.json();

    const userQuery = (message || (messages && messages[messages.length - 1]?.content) || "").trim();

    if (!userQuery) {
      return NextResponse.json({ success: false, error: "Query is required" }, { status: 400 });
    }

    const lower = userQuery.toLowerCase();

    // Check if external Gemini API key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `You are the AI triage assistant for "Animal Rescue Assistant" in Pune, India. 
You provide calm, practical, and safe guidance for citizens encountering animals in distress.
RULES:
1. Always prioritize human safety: never advise touching aggressive dogs or handling wildlife (snakes, monkeys, raptors).
2. Never give prescription medication or veterinary diagnosis.
3. Guide the user to submit a rescue report on the platform or call verified Pune organisations directly for emergencies:
   - Karma Foundation (Aundh): +91 83909 44337
   - Hope For Paws (Baner/Pashan): 9604222666
   - Paws Trust (Bopodi): 7947416461
4. Ask helpful triage questions (e.g. location, species, bleeding, mobility, traffic danger) to help assess urgency.
Keep responses concise, clear, and reassuring.

User query: ${userQuery}`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ success: true, reply });
          }
        }
      } catch (e) {
        console.warn("External AI call failed, falling back to offline triage assistant:", e);
      }
    }

    // Comprehensive Offline Intelligent Animal Triage & Rescue Assistant
    let reply = "";

    if (lower.includes("dog") || lower.includes("puppy") || lower.includes("indie") || lower.includes("stray")) {
      if (lower.includes("bleeding") || lower.includes("blood") || lower.includes("cut") || lower.includes("wound") || lower.includes("injury")) {
        reply = `**Immediate Action for Injured / Bleeding Dog:**

1. **Keep Distance & Safety First:** An injured dog in pain may bite out of fear. Approach slowly, speak softly, and do not corner the animal.
2. **Do Not Administer Human Medicine:** Never give human painkillers (like Paracetamol/Crocin, which are lethal to dogs).
3. **If Safe, Control Severe Bleeding:** You can apply gentle pressure with a clean cloth only if the dog is calm and not snapping.
4. **Report the Ticket:** Please click **"Report an animal"** above to log a ticket with exact location so nearby Pune coordinators can triage it.

**Quick Questions to Help Assess:**
• Can the dog stand or walk on its own?
• Is the animal in immediate traffic danger?
• Would you like direct phone numbers for Pune rescue helplines?`;
      } else if (lower.includes("hit") || lower.includes("accident") || lower.includes("car") || lower.includes("bike") || lower.includes("vehicle")) {
        reply = `**Emergency: Vehicle Accident / Hit & Run**

1. **Traffic Safety:** Signal oncoming traffic to slow down or place a temporary barrier (cone/stone) if safe, to avoid further injury.
2. **Do Not Move Abruptly:** If you suspect a spinal or pelvis fracture, avoid dragging the dog. If necessary to move from road, gently slide onto a flat cardboard sheet or firm blanket.
3. **Emergency Numbers in Pune:**
   • **Karma Foundation (Aundh):** +91 83909 44337
   • **Hope For Paws (Baner/Pashan):** 9604222666
   • **Paws Trust (Bopodi):** 7947416461
4. **Submit a Rescue Ticket:** Use the **"Report an animal"** form immediately. High urgency cases are prioritized by dispatchers.`;
      } else {
        reply = `**Guidance for Dog / Puppy in Distress:**

• **Assess the Situation:** Observe from a safe distance of 4–5 paces.
• **Food & Water:** Provide clean water in a shallow container. Avoid forcing food on an unconscious or vomiting animal.
• **File a Rescue Request:** You can file a ticket in under 2 minutes through the **"Report an animal"** wizard on this site.

**To help you better, please answer:**
1. What seems to be wrong (limping, illness, trapped, or dehydration)?
2. Where is the dog located (landmark/area in Pune)?
3. Is the dog friendly or displaying signs of fear/aggression?`;
      }
    } else if (lower.includes("cat") || lower.includes("kitten")) {
      if (lower.includes("stuck") || lower.includes("trapped") || lower.includes("tree") || lower.includes("drain") || lower.includes("pipe")) {
        reply = `**Kitten / Cat Trapped in Small Space:**

1. **Do Not Panic or Crowd:** Crowds of people will make the cat burrow deeper out of fear. Speak in a gentle, calm tone.
2. **Food Lure:** Place strong-smelling food (like wet food or fish) near the opening and step back 10–15 feet to see if they venture out.
3. **If Stuck in Deep Drain / Engine:** Do not attempt dangerous climbing. Submit a report specifying the exact location and landmark.
4. **Emergency Helpline:** Contact **Hope For Paws (Baner/Pashan)** at **9604222666** or **Karma Foundation** at **+91 83909 44337**.

Can you see if the cat has any visible injuries or is purely trapped?`;
      } else {
        reply = `**Cat / Kitten Assistance:**

• **For Young Kittens:** If eyes are closed and mother is not visible, wait 2–3 hours from a distance—the mother cat frequently hunts and returns.
• **Warmth is Critical:** Young kittens cannot regulate body temperature; keep them dry and away from rain/cold winds.
• **File a Ticket:** Submit a report with photo so coordinators can assign an experienced feline foster or trauma responder.`;
      }
    } else if (lower.includes("snake") || lower.includes("wildlife") || lower.includes("monkey") || lower.includes("owl") || lower.includes("deer") || lower.includes("peacock")) {
      reply = `⚠️ **CRITICAL: Wildlife Protocol (Wildlife Protection Act 1972)**

1. **NEVER Attempt to Catch or Handle Wildlife:** Snakes, monkeys, deer, and birds of prey are legally protected and must only be handled by authorized forest personnel.
2. **Maintain a 20+ Foot Safe Distance:** Keep children, onlookers, and domestic pets away.
3. **Do Not Corner or Threaten the Animal.**
4. **Pune Wildlife Rescue Clearance:**
   • **ResQ Wildlife Transit Centre / Forest Dept Pune:** Inform the local forest range office immediately.
   • Submit a report on this platform under animal type **"Wildlife"**; our coordinators automatically issue a formal authority referral.`;
    } else if (lower.includes("bird") || lower.includes("pigeon") || lower.includes("kite") || lower.includes("manja")) {
      reply = `**Bird in Distress / Entangled in Thread (Manja):**

1. **Gentle Containment:** If the bird is grounded and unable to fly, gently place a light cotton towel over it to calm it, then place it into a ventilated cardboard box.
2. **Do Not Pull Entangled Manja Forcefully:** Pulling strings can lacerate wings or tendons. Let an experienced rescuer or vet clip it cleanly.
3. **Warmth & Darkness:** Keep the box in a quiet, warm room away from cats and direct sunlight.
4. **Contact Rescuers:** You can file a rescue ticket or call the directory contacts in Pune for specialized avian assistance.`;
    } else if (lower.includes("cow") || lower.includes("cattle") || lower.includes("buffalo") || lower.includes("calf")) {
      reply = `**Injured Cattle Assistance:**

1. **Road Danger:** Cattle on roads present heavy collision hazards. Place hazard indicators or stones around the animal if safe.
2. **Do Not Attempt Single-Handed Moving:** Cattle weigh several hundred kilograms; moving requires specialized ambulances with hydraulic lifts.
3. **Direct Contact:** Contact **Paws Trust (Bopodi)** at **7947416461** or PMC Cattle Welfare Desk.
4. Submit a ticket with landmark details so the cattle rescue van can locate the animal.`;
    } else if (lower.includes("contact") || lower.includes("phone") || lower.includes("number") || lower.includes("helpline") || lower.includes("call")) {
      reply = `**Verified Emergency Rescue Contacts in Pune:**

1. **Karma Foundation**
   • **Area:** Aundh, Pune (opposite Sandalwood Society, near Medipoint Hospital)
   • **Phone:** [+91 83909 44337](tel:+918390944337)
2. **Hope For Paws**
   • **Area:** Baner / Pashan, Pune (Kumar Kubera Bahaar CHS)
   • **Phone:** [9604222666](tel:9604222666) | Email: hopeforpaws@gmail.com
3. **Paws Trust**
   • **Area:** Bopodi, Pune
   • **Phone:** [7947416461](tel:7947416461)

*Note: Please confirm availability directly by phone if the animal is in immediate mortal danger.*`;
    } else if (lower.includes("how to report") || lower.includes("submit") || lower.includes("file") || lower.includes("ticket")) {
      reply = `**How to Report an Animal in Need:**

1. Click **"Report an animal"** in the top navigation.
2. **Step 1 (Photo):** Upload an image of the animal (optional, max 5 MB).
3. **Step 2 (Details):** Select animal category, describe what is wrong, and check any observed urgency hints (e.g. bleeding, immobile, trapped).
4. **Step 3 (Location):** Provide landmark or address in Pune, select priority, and submit.
5. You will instantly receive a **Ticket ID** (e.g., \`TKT-61823\`) that you can track anytime under **"Track a ticket"**!`;
    } else if (lower.includes("track") || lower.includes("status")) {
      reply = `**Tracking Your Rescue Ticket:**

• Head over to **"Track a ticket"** on the top menu.
• Enter your Ticket ID (format \`TKT-XXXXX\`, e.g. \`TKT-61823\`).
• You will see real-time status: Submitted → Under review → Verified → Assigned → In progress → Resolved, along with permitted milestone updates.`;
    } else {
      reply = `**Hello! I am your AI Rescue & Triage Assistant.** 🐾

I can help guide you through handling animal emergencies safely and coordinating rescue in Pune.

**How can I assist you right now?**
• Tell me what animal you found (e.g. dog, cat, cattle, bird, wildlife)
• Ask for first-aid precautions or safety steps
• Inquire about emergency rescue helplines in Pune
• Get help submitting or tracking a rescue ticket

*If an animal is injured, what species is it and where did you spot it?*`;
    }

    return NextResponse.json({ success: true, reply });
  } catch (err: any) {
    console.error("Chat API error:", err);
    return NextResponse.json({ success: false, error: "Failed to generate reply" }, { status: 500 });
  }
}
