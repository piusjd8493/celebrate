# Celebrate – Events & Memories

Plan engagements, weddings, birthdays, graduations, baby showers, anniversaries and every other celebration in one place.
One app for **the web, Android phones and Windows computers**. Design: champagne gold, ivory white and soft beige.

## Phase 1 (this version)

| Feature | What it does |
| --- | --- |
| Accounts | Register and log in with phone number or email. Choose *I'm planning a celebration* or *I offer services* (service providers get a business profile ready for the Phase 2 marketplace). |
| Dashboard | Welcome, next celebration with live countdown, upcoming events, guests invited, confirmed, planning progress, budget overview, recent invitations, reminders. |
| Events | Create, edit and delete: type, name, host, date, time, location, theme, expected guests, budget, description. |
| Invitation designer | 8 designs (4 free, 4 premium), your photo, names, message, Bible verse (English and Kiswahili), 6 fonts, 8 colours + your own, QR code to the RSVP page, download as **PNG** or **PDF**, share by **WhatsApp**, **SMS** or any app. |
| Guests & RSVP | Add guests, import (phone contacts, .vcf/.csv file, or paste a list), groups (family, friends, colleagues…), accompanying guests, send one by one by WhatsApp/SMS with a personal RSVP link, track *not sent / sent / delivered*, record replies, attendance report (print/PDF or Excel/CSV). |
| RSVP page | Guests open the link or scan the QR code, see the details and countdown, answer Yes / Maybe / No and how many are coming; the reply goes to the host by WhatsApp or SMS with a code. The host pastes replies in **Record replies** and the guest list updates. |
| Countdown | Days, hours, minutes and seconds on the dashboard, the event and the RSVP page. |
| Budget | Categories (venue, catering, decoration, photography, clothing, entertainment, transport, miscellaneous); estimated, actual, paid, still to pay, remaining budget, spending by category. |
| Checklist | A ready planning checklist for each type of event, with suggested dates; add your own tasks. |
| Reminders | Days to the event, guests not invited or not replied, payments due, overdue tasks. Alerts on the phone (even when the app is closed) and on the computer. |
| Plans | Free, Standard, Premium and Business. Payments are not connected yet: during testing every plan can be tried for free. |

Data is kept on each device in this version (with Backup/Restore in Profile). Online accounts that sync between devices and live RSVP come with the online backend.

## Download

Open **Releases** and download `Celebrate.apk` (Android), `Celebrate-Setup.exe` or `Celebrate-Portable.exe` (Windows), or open the website.

## For developers

```bash
npm ci
npm run build     # makes www/ from src/ (also www/celebrate-single.html, the whole app in one file)
npm run serve     # website on http://localhost:8080
npm run pc        # computer app (Electron)
npm run icons     # PNG icons from src/logo.svg
```

- `src/index.html`, `src/app.css`, `src/app.js` – the app screens.
- `src/store.js` – accounts and data (local now; the only file to change for an online backend).
- `src/invite.js` – invitation designs, QR code, PNG/PDF export.
- `src/config.js` – the website address used in RSVP links and QR codes from the phone and PC apps.
- `electron/` – the Windows app. `capacitor.config.json` – the Android app.
- `.github/workflows/build.yml` – on every push to `main`: website to GitHub Pages, APK and .exe to Releases.
- Fonts: Great Vibes, Playfair Display, Cormorant Garamond, Dancing Script, Montserrat, Cinzel (SIL Open Font License). QR code: qrcode-generator by Kazuhiko Arase (MIT).
