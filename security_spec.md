# Security Specification — CompanyDocx Firestore Rules

## 1. Data Invariants
1. **Services (`/services/{serviceId}`)**: Public visitors can only `get` or `list` records where `active == true && deleted == false`. Only verified administrators (`isAdmin()`) can create, update, delete, or view inactive/deleted services. Document `id` must match the path `serviceId`, and `createdAt` is immutable.
2. **Offers (`/offers/{offerId}`)**: Public visitors can only `get` or `list` records where `active == true && deleted == false`. Only verified administrators can mutate or read inactive/deleted offers. `validUntil` must match `YYYY-MM-DD`.
3. **Enquiries (`/enquiries/{enquiryId}`)**: Contains customer PII (`customerName`, `mobileNumber`, `whatsappNumber`, `email`). Public visitors can only `create` new enquiries with `status == 'new'`, `adminNotes == ''`, and server timestamps (`request.time`). Reading, listing, updating (`status`, `adminNotes`), and deleting enquiries are strictly restricted to `isAdmin()`.
4. **Site Settings (`/site_settings/global`)**: Only the singleton document `global` is readable publicly. Only `isAdmin()` can write or update customization fields (colors, logos, hero text, contact details).
5. **Admins (`/admins/{uid}`)**: Only verified administrators (`logaprasath@companydocx.com`, `admin@companydocx.com`, or UIDs in `/admins`) can view or add admin records. No self-assignment or privilege escalation is permitted.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected with PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: "logaprasath@companydocx.com"`, `email_verified: false` attempts `update` on `/site_settings/global` → Denied (`isVerified()` gate).
2. **Public PII Read**: Unauthenticated visitor sends `get` on `/enquiries/enq-1` → Denied (`isAdmin()` required).
3. **Non-Admin List Scraping**: Signed-in non-admin user runs `list` on `/enquiries` → Denied (`isAdmin()` required).
4. **Shadow Field Injection on Enquiry**: Public creates enquiry with extra field `isAdmin: true` → Denied (`keys().hasOnly(...)`).
5. **Enquiry Status Pre-Completion**: Public creates enquiry with `status: "completed"` → Denied (`incoming().status == 'new'`).
6. **Admin Notes Injection on Create**: Public creates enquiry with `adminNotes: "approved"` → Denied (`incoming().adminNotes == ''`).
7. **Forged Timestamp**: Public creates enquiry with client `createdAt` in 2020 → Denied (`incoming().createdAt == request.time`).
8. **ID Poisoning**: Client writes to `/services/${'a'.repeat(300)}` → Denied (`isValidId()`).
9. **Public Service Price Tampering**: Non-admin attempts `update` on `/services/private-limited-company` setting `totalPrice: 0` → Denied (`isAdmin()` required).
10. **Self-Assigned Admin Role**: Signed-in non-admin writes `/admins/{theirUid}` with `role: "admin"` → Denied (`isAdmin()` required).
11. **Value Poisoning on Offer**: Admin updates `/offers/off-1` with invalid `validUntil: "next-month"` → Denied (`isValidOffer()` regex gate).
12. **Hidden Service Leak**: Unauthenticated user sends `get` on `/services/secret-service` where `active == false` → Denied.
