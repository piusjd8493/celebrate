# Celebrate – Events & Memories

Plan engagements, weddings, birthdays, graduations, send-offs, baby showers, anniversaries and every other celebration in one place, together with your committee.
One app for **the web, Android phones and Windows computers**, plus **Celebrate Admin** for the owner. Design: champagne gold, ivory white and soft beige.
Languages: English, Kiswahili, Français, Español, Português, العربية (right-to-left).

## What it does

| Feature | What it does |
| --- | --- |
| Accounts | Log in with a phone number (any country code) or email. Online accounts sync on every phone and computer (Firebase, same project as Tanza, collections named `cel_*`). Works offline and sends changes when the internet returns. |
| Committee | Organiser, chairperson, secretary, treasurer, finance, food, decoration, transport and entertainment committees, members. Join by code or link. Each role has its own permissions. |
| Michango (contributions) | Pledges with deadlines, payments in installments, balance per person, M-Pesa, Airtel Money, Mixx by Yas, HaloPesa, bank, cash, card. Transaction codes checked for duplicates, receipt photos, payments by members wait for the treasurer, thank-you receipts, statements, import from contacts/guests/a pasted list. |
| Money history | Payments can never be deleted, only cancelled with a reason. Every money change and committee action goes into a history that can't be edited (enforced by the database rules). |
| Budget | Categories with limits, estimated vs actual, paid and still to pay, supplier phone and due dates, receipts and contracts, approval of large expenses, overspend alerts. |
| Progress | Tasks with the responsible person, deadline, estimated and actual cost, status, notes and photo; achievements; a readiness score (tasks, money, invitations, suppliers). |
| Reminders & reports | Payment reminders (before the deadline, repeated, after the deadline), task reminders, supplier payments, quiet hours, message wording in English/Kiswahili/French, weekly/monthly committee report by WhatsApp, full report to print/PDF, CSV. Each message opens WhatsApp or SMS ready to send. |
| Invitations & RSVP | 8 designs, photo, QR code, PNG/PDF, personal RSVP links; replies come back into the app live (online) or by WhatsApp/SMS code. |
| Plans | Free, Standard, Premium, Business. Pay by mobile money and send the transaction code, or use a code. Prices and payment instructions are set in Celebrate Admin. |
| Help | News from the team, messages to support with replies, WhatsApp support, common questions. |
| Celebrate Admin | Approve or reject payments (opens the plan), make codes, users and their plans, events summary, news, support messages, prices and payment instructions. |

## Fully automatic WhatsApp

Today every reminder opens in WhatsApp or SMS ready to send with one tap. Sending with no tap at all needs the official WhatsApp Business Platform (a Meta business account, a business phone number and approved templates) and a small server. When those exist, the same messages can be sent automatically.

## Set-up for the owner

1. **Firestore rules**: paste `firebase/celebrate.rules` into the Tanza rules in the Firebase console (just above the last two closing braces), or publish `firebase/firestore.rules`, which is Tanza's rules plus the Celebrate block.
2. **Sign-in methods** (Firebase console → Authentication): Email/Password (already on for Tanza) and **Anonymous** (for guests' RSVP replies).
3. **Admin**: Celebrate Admin uses the same admin account as Tanza Admin (`admins/<uid>`).
4. **Android signing**: add repository secrets `ANDROID_KEYSTORE_B64` and `ANDROID_KEYSTORE_PASSWORD` so every APK updates over the old one.

## Download

Open **Releases**: `Celebrate.apk`, `Celebrate-Setup.exe`, `Celebrate-Portable.exe`, `Celebrate-Admin.apk`, `Celebrate-Admin-Setup.exe`, or open the website (`admin.html` for the admin).

## For developers

```bash
npm install
npm run build            # www/ (website, Android and Windows use it) + www/celebrate-single.html (offline preview)
npx serve www            # open http://localhost:3000 (add ?local=1 to keep data on the device only)
npm run pc               # Windows/Mac/Linux app
python3 scripts/i18n-build.py   # rebuild src/i18n/*.js from scripts/i18n-src/*.txt
```

Files: `src/store.js` (accounts and data), `src/app.js` (screens), `src/team.js` (committee, tasks, readiness), `src/michango.js` (contributions), `src/budget.js`, `src/reports.js` (reminders and reports), `src/account.js` (plans and help), `src/invite.js` (invitation drawing), `src/admin.js` (Celebrate Admin), `firebase/` (rules).
