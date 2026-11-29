# 5-Minute Evaluation & Demo Walkthrough Script

This script guides evaluators through the complete end-to-end lifecycle in under 5 minutes.

---

## Step 1: Citizen Reporting Flow (1.5 minutes)
1. Open the homepage at `http://localhost:3000`.
2. Notice the clean, calm off-white aesthetic matching prototype screenshot 01, the "Takes about 2 minutes" indicator, and the safety disclaimer banner.
3. Click **"Report an animal →"** to enter the 3-step wizard:
   - **Step 1 (Photo)**: Click "Choose file" to attach an image (or click "Skip photo"). Click "Continue →".
   - **Step 2 (Details)**: Select "Dog" or "Cat", enter description: *"Injured indie puppy limping near bus stand"*, check "Heavy bleeding". Notice the amber safety panel. Click "Continue →".
   - **Step 3 (Location & Priority)**: Enter *"Near Aundh Post Office, Pune"*, select Priority *"High"*, enter optional contact. Check the consent box. Click **"Submit rescue ticket →"**.
4. **Confirmation Page**: Observe the green check badge, unique Ticket ID generated (e.g. `TKT-61823`), summary card, and honest safety disclaimer.
5. Click **"Track this ticket"** to view public progress trail (`Submitted` > `Under review` > ...). Note that rescuer and reporter details are shielded.

---

## Step 2: Coordinator Triage & Assignment (1.5 minutes)
1. Navigate to `http://localhost:3000/login`.
2. Click **"Lead Coordinator (Rohan)"** quick-fill button, then click "Sign in".
3. **Coordinator Dashboard**:
   - Inspect the 4 stat cards (New, Under review, Assigned, Closed).
   - View the incoming cases table with filter bars and duplicate/wildlife flags.
4. Click into the newly submitted ticket or `TKT-61823`:
   - Inspect report details, photo, and status history.
   - Note the **Lavender AI Suggestion panel** with "Accept" and "Override" buttons.
   - In "Coordinator actions", review the official urgency dropdown.
   - Select a verified partner (e.g. "Karma Foundation") and click **"Verify and assign"**.
   - Notice the status transition and audit history log update.

---

## Step 3: Partner Field Progress & Outcome (1.5 minutes)
1. Sign out and log in as **"Karma Foundation Partner"** (`karma@animalrescue.local`).
2. **Partner Dashboard**:
   - Observe the "Availability: Available" badge and the assigned case card.
   - Note that reporter contact is masked for privacy.
   - Click **"Accept"** to dispatch the field team (status updates to `In progress`).
   - In the "Add a progress update" input, type: *"Team arrived on site, stabilized puppy, dressing wound."* and click **"Save update"**.
   - Click **"Record outcome"**, select **"Rescued & Safe"**, enter closure note: *"Puppy safely transported to shelter clinic for recovery."*, and submit.
   - Case is concluded with outcome verified.

---

## Step 4: Admin Verification & Audit Log (30 seconds)
1. Sign out and log in as **"System Administrator"** (`admin@animalrescue.local`).
2. Navigate to `http://localhost:3000/admin`:
   - Inspect the **Partner Verification table** with real Pune partners (Karma Foundation, Hope For Paws, Paws Trust).
   - View the **Recent Audit Log** showing every actor, timestamp, and status transition.
   - View the **Summary panel** with aggregate statistics and the note: *"Reports received is not the same as animals rescued."*
