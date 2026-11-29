# Safety & Privacy Compliance Checklist (DPDP Act 2023 Principles)

## 1. Privacy Safeguards
- [x] **Reporter Contact Shielding**: Citizen phone numbers and emails are never exposed publicly on the tracking page or public directory.
- [x] **Field Partner Contact Masking**: Assigned rescue partners see incident description and location but have citizen contacts masked unless elevated coordinator clearance is requested.
- [x] **EXIF GPS Metadata Scrubbing**: All uploaded JPEG/PNG/WebP images are stripped of camera GPS coordinates and device metadata via `sharp` before being written to disk.
- [x] **Randomized Filenames**: Image filenames use cryptographically random hex strings to prevent enumeration or information disclosure.
- [x] **Sanitized Public Tracking**: The public tracking page shows broad geographic areas (e.g. "Aundh, Pune") rather than exact private landmarks or phone numbers.
- [x] **Data Minimization**: Optional fields remain optional. No mandatory personal identification is required for emergency reporting.

## 2. Safety & Operational Safeguards
- [x] **Clear Platform Limitation Warnings**: Persistent banners state: "This is a coordination tool, not an emergency service. It cannot guarantee a rescue or replace a vet."
- [x] **No Veterinary Diagnosis**: AI assistance is labeled advisory ("rule-based assistant prototype"). No medical prescriptions or veterinary diagnoses are generated.
- [x] **Wildlife Protocol Compliance**: Automated detection flags wildlife species for official referral to the Forest Department under the Wildlife Protection Act 1972.
- [x] **Citizen Safety Guidance**: Report flow warns citizens: "Do not touch, feed or move an injured animal if it is not safe. Never handle wildlife yourself."
- [x] **PCA Act 1960 Context**: Severe animal abuse or poisoning cases are directed toward SPCA and authorized police animal protection desks.
