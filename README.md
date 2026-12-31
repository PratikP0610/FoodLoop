# FoodLoop — Surplus Food Redistribution Platform

**Tagline:** *Share Food, Reduce Waste*

## 1. Project Introduction

**FoodLoop** is a browser-based surplus food redistribution web application built with **HTML5, CSS3, and Vanilla JavaScript**. It connects surplus food **Providers** (such as college cafeterias, hostel messes, and campus event organisers) with **Recipients** (students and staff) so excess food can be discovered, reserved, and collected before it goes to waste.

All application data—user profiles, food listings, reservations, and dashboard statistics—is stored locally in the browser using `localStorage`, requiring no backend server or external framework.

---

## 2. Real-World Problem Statement

College cafeterias, hostel dining halls, and campus event venues frequently prepare surplus meals that remain unconsumed at the end of meal hours or seminars. Without a quick local coordination tool, fresh edible food is often discarded while nearby students or recipients are unaware that surplus portions are available for pickup.

FoodLoop addresses this gap by giving providers a simple way to publish remaining portions with a pickup location and deadline, while allowing recipients to browse, reserve, and collect portions before expiration.

---

## 3. Project Objectives

- Reduce campus food waste through a clear, easy-to-use redistribution workflow.
- Demonstrate practical mastery of **HTML5 semantics**, **CSS3 responsive layout**, **Vanilla JavaScript**, **DOM manipulation**, **event handling**, **arrays & objects**, and **browser `localStorage`**.
- Maintain accurate real-time stock quantities, reservation lifecycle statuses, and automatic deadline expiry handling.
- Provide role-aware views for both **Providers** and **Recipients** using a local profile switching system.

---

## 4. Features Implemented in MVP 1

1. **Food Listing Creation (`createFoodListing`)**
   - Form fields for food name, food category, available quantity (portions), collection location, collection deadline (`datetime-local`), and description.
   - Validates all required fields, ensures quantity is a positive whole number (`>= 1`), and checks that the deadline is strictly in the future.
   - Associates each new listing with the active **Provider** profile and shows inline validation or success feedback.
2. **Dynamic Food Listing Display (`renderFoodListings`)**
   - Renders food cards dynamically using safe DOM creation (`document.createElement`, `textContent`, `appendChild`, `replaceChildren`).
   - Displays food name, category badge, description, remaining vs. total portions, collection location, formatted deadline with remaining countdown, availability status badge, provider name, and role-appropriate action button.
   - Includes helpful empty states when no listings exist or when filters return zero results.
3. **Search and Filtering (`filterFoodListings`, `clearAllFilters`)**
   - Live search by food name.
   - Filter by food category and by availability status (`Available`, `Reserved`, `Collected`, `Expired`).
   - **Clear Filters** button to reset all filters and restore the full list.
4. **Food Reservation System (`openReserveDialog`, `reserveFood`)**
   - Opens an accessible modal (`<dialog>`) for recipients to enter the number of portions to reserve.
   - Rejects zero, negative, non-integer, or over-stock quantities, as well as expired or out-of-stock listings.
   - Automatically decreases available portions, records the reservation under the active **Recipient** profile, and recalculates listing status.
5. **LocalStorage Persistence & Demo Data (`loadData`, `saveData`, `createDefaultDemoData`)**
   - Saves profiles, food listings, reservations, and the active profile ID in `localStorage`.
   - Seeds realistic initial sample data (1 Provider, 1 Recipient, 4 sample food listings, and 2 sample reservations) only when `localStorage` is empty, without overwriting user changes on reload.

---

## 5. Features Implemented in MVP 2

1. **Provider and Recipient Profiles (`createProfile`, `switchProfile`, `renderProfiles`)**
   - Create local profiles by entering a display name and selecting a role (`Provider` or `Recipient`), without password authentication.
   - View all existing profiles, identify the currently active profile in both the header and Profiles view, and switch profiles with one click.
   - Enforces role-based UI and logic: only Providers can create listings; only Recipients can reserve, cancel, or mark pickups as collected.
2. **My Activity — Reservation & Collection Tracking (`renderActivity`)**
   - **Recipient View:** Displays personal reservations grouped into *Pending Collections*, *Collected Food*, and *Cancelled & Expired Reservations*, with **Mark as Collected** and **Cancel Reservation** controls on pending pickups.
   - **Provider View:** Displays the provider's published listings, portion progress bars (Collected vs. Pending vs. Available), and a table of recipient reservations for each listing.
3. **Cancellation Logic (`cancelReservation`)**
   - Allows cancelling a `Pending` reservation only before the listing's collection deadline.
   - Updates status to `Cancelled`, restores reserved portions back into `availableQuantity`, recalculates listing availability, and updates dashboard statistics.
   - Blocks cancellation of `Collected` or `Expired` reservations and never restores stock once a listing has expired.
4. **Listing Lifecycle Statuses & Automatic Expiry (`calculateListingStatus`, `updateExpiredListings`)**
   - Calculates and updates four statuses: `Available`, `Reserved`, `Collected`, and `Expired`.
   - Runs automatically on page load, before rendering views, before reservation/cancellation/collection operations, and on a periodic 15-second check.
   - When a listing expires, sets `availableQuantity` to `0`, converts `Pending` reservations on that listing to `Expired`, preserves already `Collected` records, and blocks new reservations or cancellations—even if the browser was closed past the deadline.
5. **Dynamic Dashboard & Redistribution Statistics (`calculateStatistics`, `renderDashboard`)**
   - Dynamically computes **Total Food Listings**, **Active Food Listings**, **Total Reservations**, **Total Portions Collected**, and **Available Food Portions** from live stored arrays.
   - Includes pure CSS visual breakdown bars for portion distribution and listing statuses, plus a **Reset Demo Data** confirmation dialog.

---

## 6. Technologies Used

- **HTML5:** Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<section>`, `<article>`, `<footer>`), accessible forms, and native `<dialog>` modals.
- **CSS3:** Custom properties (`:root`), Flexbox, CSS Grid, responsive media queries (`960px`, `720px`, `pointer: coarse`), soft gradients, and high-contrast accessible badges.
- **Vanilla JavaScript (ES6+):** Modular functions, arrays, objects, loops, DOM manipulation (`createElement`, `textContent`, `replaceChildren`), `addEventListener`, `Date`, and `localStorage` (`JSON.stringify` / `JSON.parse`).

---

## 7. Folder Structure

```text
FoodLoop/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   └── app.js
│
├── images/
│   └── foodloop-logo.svg
│
└── README.md
```

---

## 8. Instructions to Run the Application

### Recommended Method: Python Local Development Server

Running FoodLoop through a local web server ensures consistent `localStorage` persistence and standard browser behaviour:

1. Open **Terminal** (macOS/Linux) or **Command Prompt / PowerShell** (Windows).
2. Navigate into the `FoodLoop` project folder:
   ```bash
   cd path/to/FoodLoop
   ```
   *(If you are already in the parent folder, run `cd FoodLoop`.)*
3. Start Python's built-in HTTP server on port `8000`:
   ```bash
   python3 -m http.server 8000
   ```
4. Open a modern browser (Chrome, Safari, Firefox, or Edge) and visit:
   ```text
   http://localhost:8000/
   ```

> **Note:** Avoid opening `index.html` directly from your file manager (`file://` URL), because browsers apply stricter origin rules to `file://` pages that can cause `localStorage` data inconsistencies across sessions.

### Alternative Local Server Option

- **VS Code Live Server:** Open the `FoodLoop` folder in Visual Studio Code, right-click `index.html`, and choose **Open with Live Server**.

---

## 9. How `localStorage` Is Used

FoodLoop uses four dedicated keys in browser `localStorage`:

| Key | Purpose |
| :--- | :--- |
| `foodloop_profiles` | JSON array of Provider and Recipient profile objects |
| `foodloop_listings` | JSON array of surplus food listing objects |
| `foodloop_reservations` | JSON array of reservation records and their statuses |
| `foodloop_active_profile_id` | ID string of the currently active profile |

- `loadData()` reads these keys when the page loads. Only when required keys are missing (e.g., first visit or after clearing browser storage) does it call `createDefaultDemoData()` and `saveData()`.
- Whenever any profile, listing, reservation, cancellation, collection, or expiry update occurs, `saveData()` serializes the updated arrays via `JSON.stringify()` and persists them immediately.
- Clicking **Reset Demo Data** in the **Profiles** view opens a confirmation modal and restores the original default sample records.

---

## 10. How to Create and Switch Profiles

1. Click **Profiles** in the top navigation bar (or **Switch** next to the active profile badge in the header).
2. Under **Create New Profile**, enter a **Display name**, choose **Provider** or **Recipient**, and click **Create Profile**.
3. In the **Available Profiles** list on the right, click **Switch Active** on any profile card.
4. The header chip, Overview quick actions, Browse Food creation controls, and My Activity view immediately adapt to the selected profile's role.

---

## 11. Known Limitations

- **Local-only browser storage:** All data lives inside the current browser's `localStorage`. There is no backend server, cloud database, or real-time multi-user synchronization across different devices or browsers.
- **No password authentication:** Profile switching is a local demonstration mechanism intended for testing Provider and Recipient workflows without login credentials.
- **Storage cleared on site data reset:** Clearing browser site data removes custom listings and profiles, reverting to default demo data on next load.

---

## 12. Future Improvements

- Add a lightweight backend REST API and database so multiple campuses or devices share live inventory.
- Add optional role authentication and email/push reminders before pickup deadlines expire.
- Support editing or deleting unpublished/unreserved listings for providers and exporting redistribution summary reports.
