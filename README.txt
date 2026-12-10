QUICK INSTALL V2.5 - OWNER BUSINESS MANAGEMENT SYSTEM
====================================================

WHAT'S INCLUDED
---------------
- Existing QUICK INSTALL public website and customer booking form.
- Existing customer reviews moderation workflow.
- Existing before photo: images/pc-before.webp.
- Owner-only Admin Dashboard at /admin.html.
- Business overview metrics.
- Booking management, replies, WhatsApp hand-off and live booking/review updates.
- Customer list derived from booking history.
- Booking calendar grouped by requested date.
- Finance ledger: income and expenses recorded in RWF.
- Inventory list with low-stock indicator.
- Before & After project manager (stores image URLs in Firestore).
- Recent activity / notifications panel.
- CSV exports for bookings, finance, inventory and customers.

OWNER ACCESS / SECURITY
----------------------
Only the existing owner Firebase UID is authorized:
zGeGhqpSJXaa453QZj6IaSgOmC12
No staff accounts or staff roles are included.
The finance, inventory and gallery Firestore collections are readable/writable
only by the owner UID. Bookings and reviews retain their existing customer
submission and owner moderation workflows.

IMPORTANT DATA NOTES
--------------------
- Finance totals are based only on transactions entered by the owner. They are
  not automatically inferred from bookings or payments.
- Inventory quantities must be updated by the owner. This version does not
  automatically deduct stock when a booking is completed.
- Customer profiles are derived from booking records (phone number grouping).
- The Before & After manager stores image URLs in Firestore. Upload images to
  Firebase Storage or your website hosting first, then paste their public URLs.
  It does not yet automatically publish these projects to the public homepage.
- CSV files are exports, not automatic scheduled backups.
- Notifications panel displays recent bookings and reviews after dashboard load;
  bookings and reviews themselves receive live Firestore updates.

DEPLOYMENT
----------
1. Make a backup of your current website folder.
2. Extract this ZIP.
3. Open the extracted quick_install_v2 folder in VS Code.
4. Confirm firebase-config.js still contains your existing QUICK INSTALL config.
5. In the VS Code terminal run:

   firebase use quick-install-17059
   firebase deploy --only firestore:rules,hosting

   This version includes new owner-only Firestore rules for finance, inventory,
   and gallery, so deploy Firestore Rules as well as Hosting.

6. Open:
   https://quick-install-17059.web.app/admin.html
7. Sign in with the existing owner Firebase Authentication account.

FIREBASE RULES
--------------
The supplied firestore.rules preserves public pending booking submissions and
public review submissions (approved reviews are publicly readable), while
restricting booking management, review moderation, finance, inventory and
internal gallery records to the owner UID.
Do not replace these rules with allow read, write: if true.

TESTING CHECKLIST
-----------------
- Test a customer booking from the public website.
- Confirm it appears in Admin > Bookings.
- Test saving a reply and opening WhatsApp.
- Test review approval/rejection.
- Add one finance income and one expense, then check the net balance.
- Add an inventory item and test the low-stock indicator.
- Add Before and After image URLs and confirm previews load.
- Download CSV reports.

This package has been checked for JavaScript syntax and HTML structure. It has
not been deployed to or live-tested against your Firebase project from here.

INSTALLABLE PHONE APP (PWA)
---------------------------
This website now includes Progressive Web App support.
After deploying the updated files to Firebase Hosting (HTTPS):
- Android/Chrome: open the website and tap the Install App button, or Chrome menu > Install app.
- iPhone/iPad: open the website in Safari > Share > Add to Home Screen > Add.
The app icon and standalone app window will appear on the phone home screen.
The public homepage and selected images are cached for basic offline viewing.
Bookings, reviews, WhatsApp, maps, translation and Firebase dashboard actions
still require an internet connection. Admin dashboard remains available at
/admin.html and should be used online.

PWA DEPLOYMENT
--------------
Run the existing Firebase Hosting deployment command after extracting this ZIP:
  firebase use quick-install-17059
  firebase deploy --only hosting
The site must be served over HTTPS for phone installation and service workers.
