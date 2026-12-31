# FoodLoop — Share Food, Reduce Waste

## Live Application
- **Live Website (GitHub Pages):** https://pratikp0610.github.io/FoodLoop/
- **GitHub Repository:** https://github.com/PratikP0610/FoodLoop

## Project Demo
YouTube video:
https://youtu.be/4TCNRxNSogg

## About the Project
College cafeterias, hostel dining halls, and campus event venues often end up with surplus prepared food that goes to waste, while nearby students and recipients are unaware that portions are still available for pickup.

**FoodLoop** is a frontend surplus food redistribution platform that connects campus **Providers** and **Recipients** in the browser. Providers can publish leftover food portions with pickup locations and collection deadlines, while Recipients can browse available listings, reserve portions, cancel pending pickups before the deadline, or mark reservations as collected—keeping stock counts and dashboard statistics up to date automatically.

## Features

### MVP 1
- Food listing creation with validation for required fields, positive integer quantities, and future collection deadlines.
- Dynamic food listing display with availability status badges, portion counts, pickup location, deadline countdown, and empty states.
- Search and filtering by food name, category, and availability status, plus Clear Filters.
- Food reservation modal that validates quantities against available stock and blocks expired or unavailable listings.
- LocalStorage persistence with automatic initial demo data seeding when browser storage is empty.

### MVP 2
- Provider and recipient profiles stored locally without passwords.
- Profile switching that adapts navigation actions, listing creation access, and activity views to the active role.
- Reservation management in **My Activity** for both Recipients and Providers.
- Cancellation and stock restoration for pending reservations prior to the collection deadline.
- Collection tracking (`Mark as Collected` for recipients and portion progress tables for providers).
- Automatic expiry management that zeroes expired stock, converts pending reservations on expired listings to `Expired`, and preserves `Collected` records.
- Dynamic dashboard statistics and visual progress bars calculated from live stored data, plus a **Reset Demo Data** option.

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript
- DOM Manipulation
- LocalStorage

## Project Structure

```text
FoodLoop/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── images/
│   └── foodloop-logo.svg
├── README.md
├── .gitignore
└── .nojekyll
```

## How to Run Locally

1. Open Terminal and navigate into the `FoodLoop` folder:
   ```bash
   cd path/to/FoodLoop
   ```
2. Start Python's built-in local HTTP server:
   ```bash
   python3 -m http.server 8000
   ```
3. Open in your browser:
   `http://localhost:8000/`

> **Note:** Running through a local server (`http://localhost:8000/`) is recommended instead of opening `index.html` directly via `file://`, because direct file URLs can cause browser `localStorage` inconsistencies.

## Limitations
- `localStorage` provides browser-local persistence on the current device and browser only; it does not synchronise data across different users, browsers, or devices.
- Profile switching is a local client-side demonstration rather than password-authenticated multi-user access.
