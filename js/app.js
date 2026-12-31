// FoodLoop — Surplus Food Redistribution Platform
// Clean, beginner-friendly Vanilla JavaScript (MVP 1 + MVP 2)

// ========================================
// 0. APPLICATION DATA AND CONSTANTS
// ========================================
const STORAGE_KEYS = {
  profiles: "foodloop_profiles",
  listings: "foodloop_listings",
  reservations: "foodloop_reservations",
  activeProfileId: "foodloop_active_profile_id"
};

let profiles = [];
let listings = [];
let reservations = [];
let activeProfileId = "";
let currentView = "overview";
let activeReservationListingId = "";
let toastTimer = null;

function generateId(prefix) {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return prefix + "-" + Date.now() + "-" + randomPart;
}

function getHoursFromNowIso(hours) {
  const futureTime = Date.now() + hours * 60 * 60 * 1000;
  return new Date(futureTime).toISOString();
}

function getMinutesAgoIso(minutes) {
  const pastTime = Date.now() - minutes * 60 * 1000;
  return new Date(pastTime).toISOString();
}

function createDefaultDemoData() {
  const nowIso = new Date().toISOString();

  const defaultProfiles = [
    {
      id: "prof-provider-1",
      name: "Campus Central Cafeteria",
      role: "provider",
      createdAt: getMinutesAgoIso(180)
    },
    {
      id: "prof-recipient-1",
      name: "Aarav Patel",
      role: "recipient",
      createdAt: getMinutesAgoIso(160)
    }
  ];

  const defaultListings = [
    {
      id: "food-demo-1",
      name: "Vegetable Pulao & Dal Bowl",
      category: "Cooked Meals",
      totalQuantity: 30,
      availableQuantity: 25,
      location: "Main Campus Cafeteria — Counter 2",
      deadline: getHoursFromNowIso(6),
      description: "Freshly prepared spiced vegetable pulao served with yellow dal tadka in sealed containers.",
      providerId: "prof-provider-1",
      providerName: "Campus Central Cafeteria",
      status: "Available",
      createdAt: getMinutesAgoIso(120)
    },
    {
      id: "food-demo-2",
      name: "Whole Wheat Sandwiches & Croissants",
      category: "Bakery & Bread",
      totalQuantity: 18,
      availableQuantity: 18,
      location: "Library Cafe — Ground Floor",
      deadline: getHoursFromNowIso(4),
      description: "Assorted grilled vegetable sandwiches and butter croissants packed in clean food-grade boxes.",
      providerId: "prof-provider-1",
      providerName: "Campus Central Cafeteria",
      status: "Available",
      createdAt: getMinutesAgoIso(90)
    },
    {
      id: "food-demo-3",
      name: "Seasonal Cut Fruit Cups",
      category: "Fruits & Produce",
      totalQuantity: 15,
      availableQuantity: 9,
      location: "North Hostel Dining Hall",
      deadline: getHoursFromNowIso(8),
      description: "Chilled bowls of freshly cut watermelon, papaya, and pineapple with mint leaves.",
      providerId: "prof-provider-1",
      providerName: "Campus Central Cafeteria",
      status: "Available",
      createdAt: getMinutesAgoIso(75)
    },
    {
      id: "food-demo-4",
      name: "Paneer Wrap Combo Boxes",
      category: "Cooked Meals",
      totalQuantity: 12,
      availableQuantity: 12,
      location: "Auditorium Lobby — Event Desk",
      deadline: getHoursFromNowIso(18),
      description: "Surplus seminar catering boxes containing warm paneer wraps and roasted potato wedges.",
      providerId: "prof-provider-1",
      providerName: "Campus Central Cafeteria",
      status: "Available",
      createdAt: nowIso
    }
  ];

  const defaultReservations = [
    {
      id: "res-demo-1",
      listingId: "food-demo-1",
      recipientId: "prof-recipient-1",
      recipientName: "Aarav Patel",
      quantity: 5,
      status: "Pending",
      createdAt: getMinutesAgoIso(35),
      updatedAt: getMinutesAgoIso(35)
    },
    {
      id: "res-demo-2",
      listingId: "food-demo-3",
      recipientId: "prof-recipient-1",
      recipientName: "Aarav Patel",
      quantity: 6,
      status: "Collected",
      createdAt: getMinutesAgoIso(110),
      updatedAt: getMinutesAgoIso(50)
    }
  ];

  return {
    profiles: defaultProfiles,
    listings: defaultListings,
    reservations: defaultReservations,
    activeProfileId: "prof-recipient-1"
  };
}

// ========================================
// 1. GET DATA FROM LOCAL STORAGE
// ========================================
function loadData() {
  const storedProfiles = localStorage.getItem(STORAGE_KEYS.profiles);
  const storedListings = localStorage.getItem(STORAGE_KEYS.listings);
  const storedReservations = localStorage.getItem(STORAGE_KEYS.reservations);
  const storedActiveId = localStorage.getItem(STORAGE_KEYS.activeProfileId);

  // Seed initial demo data only when LocalStorage is missing required keys
  if (storedProfiles === null || storedListings === null || storedReservations === null) {
    const demoData = createDefaultDemoData();
    profiles = demoData.profiles;
    listings = demoData.listings;
    reservations = demoData.reservations;
    activeProfileId = demoData.activeProfileId;
    saveData();
  } else {
    try {
      const parsedProfiles = JSON.parse(storedProfiles);
      const parsedListings = JSON.parse(storedListings);
      const parsedReservations = JSON.parse(storedReservations);

      if (
        !Array.isArray(parsedProfiles) ||
        !Array.isArray(parsedListings) ||
        !Array.isArray(parsedReservations) ||
        parsedProfiles.length === 0
      ) {
        const demoData = createDefaultDemoData();
        profiles = demoData.profiles;
        listings = demoData.listings;
        reservations = demoData.reservations;
        activeProfileId = demoData.activeProfileId;
        saveData();
      } else {
        profiles = parsedProfiles;
        listings = parsedListings;
        reservations = parsedReservations;
        activeProfileId = storedActiveId || "";
      }
    } catch (error) {
      const demoData = createDefaultDemoData();
      profiles = demoData.profiles;
      listings = demoData.listings;
      reservations = demoData.reservations;
      activeProfileId = demoData.activeProfileId;
      saveData();
    }
  }

  // Ensure activeProfileId always matches an existing profile
  const activeProfile = getActiveProfile();
  if (!activeProfile && profiles.length > 0) {
    activeProfileId = profiles[0].id;
    saveData();
  }

  // Immediately evaluate expired listings on startup
  updateExpiredListings();
}

// ========================================
// 2. SAVE DATA TO LOCAL STORAGE
// ========================================
function saveData() {
  localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
  localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
  localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
  localStorage.setItem(STORAGE_KEYS.activeProfileId, activeProfileId);
}

function resetDemoData() {
  const demoData = createDefaultDemoData();
  profiles = demoData.profiles;
  listings = demoData.listings;
  reservations = demoData.reservations;
  activeProfileId = demoData.activeProfileId;
  saveData();
  updateExpiredListings();
  renderAll();
  showToast("Demo data restored to default sample records.", "success");
}

// ========================================
// HELPER FUNCTIONS FOR LOOKUPS & UI DOM
// ========================================
function getActiveProfile() {
  for (let i = 0; i < profiles.length; i += 1) {
    if (profiles[i].id === activeProfileId) {
      return profiles[i];
    }
  }
  return null;
}

function findListingById(listingId) {
  for (let i = 0; i < listings.length; i += 1) {
    if (listings[i].id === listingId) {
      return listings[i];
    }
  }
  return null;
}

function findReservationById(reservationId) {
  for (let i = 0; i < reservations.length; i += 1) {
    if (reservations[i].id === reservationId) {
      return reservations[i];
    }
  }
  return null;
}

function getReservationsForListing(listingId) {
  const matched = [];
  for (let i = 0; i < reservations.length; i += 1) {
    if (reservations[i].listingId === listingId) {
      matched.push(reservations[i]);
    }
  }
  return matched;
}

function createEl(tagName, className, textValue) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (textValue !== undefined && textValue !== null) {
    element.textContent = textValue;
  }
  return element;
}

function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatDeadlineCountdown(isoString) {
  const diffMs = new Date(isoString).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return "Deadline passed";
  }
  const totalMinutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return days + "d " + remHours + "h left";
  }
  if (hours > 0) {
    return hours + "h " + minutes + "m left";
  }
  return Math.max(1, minutes) + "m left";
}

function getStatusBadgeClass(status) {
  const lower = status.toLowerCase();
  return "status-badge status-" + lower;
}

function getStatusLabelWithSymbol(status) {
  if (status === "Available") {
    return "● Available";
  }
  if (status === "Reserved") {
    return "◐ Reserved";
  }
  if (status === "Collected") {
    return "✓ Collected";
  }
  if (status === "Pending") {
    return "◐ Pending";
  }
  if (status === "Cancelled") {
    return "✕ Cancelled";
  }
  return "! Expired";
}

function showToast(message, type) {
  const banner = document.getElementById("toast-banner");
  const iconEl = document.getElementById("toast-icon");
  const msgEl = document.getElementById("toast-message");

  banner.classList.remove("toast-success", "toast-error");
  if (type === "error") {
    banner.classList.add("toast-error");
    iconEl.textContent = "!";
  } else {
    banner.classList.add("toast-success");
    iconEl.textContent = "✓";
  }

  msgEl.textContent = message;
  banner.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(function () {
    banner.hidden = true;
  }, 5000);
}

function showFormFeedback(elementId, message, type) {
  const box = document.getElementById(elementId);
  box.classList.remove("feedback-success", "feedback-error");
  box.classList.add(type === "error" ? "feedback-error" : "feedback-success");
  box.textContent = message;
  box.hidden = false;
}

function clearFormFeedback(elementId) {
  const box = document.getElementById(elementId);
  box.hidden = true;
  box.textContent = "";
}

function setFieldError(inputId, errorId, message) {
  const inputEl = inputId ? document.getElementById(inputId) : null;
  const errorEl = document.getElementById(errorId);
  if (message) {
    if (inputEl) {
      inputEl.setAttribute("aria-invalid", "true");
      const describedBy = (inputEl.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter(function (id) {
          return id && id !== errorId;
        });
      describedBy.push(errorId);
      inputEl.setAttribute("aria-describedby", describedBy.join(" "));
    }
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    if (inputEl) {
      inputEl.setAttribute("aria-invalid", "false");
      const describedBy = (inputEl.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter(function (id) {
          return id && id !== errorId;
        });
      if (describedBy.length > 0) {
        inputEl.setAttribute("aria-describedby", describedBy.join(" "));
      } else {
        inputEl.removeAttribute("aria-describedby");
      }
    }
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

// ========================================
// 3. CREATE USER PROFILE
// ========================================
function createProfile(displayName, role) {
  const trimmedName = displayName.trim();
  let isValid = true;
  let firstInvalidEl = null;

  clearFormFeedback("profile-form-feedback");
  setFieldError("profile-name-input", "profile-name-error", "");
  setFieldError(null, "profile-role-error", "");

  if (trimmedName.length < 2) {
    setFieldError("profile-name-input", "profile-name-error", "Please enter a display name (at least 2 characters).");
    isValid = false;
    firstInvalidEl = document.getElementById("profile-name-input");
  }

  if (role !== "provider" && role !== "recipient") {
    setFieldError(null, "profile-role-error", "Please select either Provider or Recipient.");
    isValid = false;
    if (!firstInvalidEl) {
      firstInvalidEl = document.getElementById("role-provider");
    }
  }

  // Prevent exact duplicate name + role profiles
  if (isValid) {
    for (let i = 0; i < profiles.length; i += 1) {
      const sameName = profiles[i].name.toLowerCase() === trimmedName.toLowerCase();
      const sameRole = profiles[i].role === role;
      if (sameName && sameRole) {
        setFieldError("profile-name-input", "profile-name-error", "A profile with this name and role already exists.");
        isValid = false;
        firstInvalidEl = document.getElementById("profile-name-input");
        break;
      }
    }
  }

  if (!isValid) {
    if (firstInvalidEl) {
      firstInvalidEl.focus();
    }
    return false;
  }

  const newProfile = {
    id: generateId("prof"),
    name: trimmedName,
    role: role,
    createdAt: new Date().toISOString()
  };

  profiles.push(newProfile);
  saveData();
  renderProfiles();
  showFormFeedback(
    "profile-form-feedback",
    "Profile '" + newProfile.name + "' (" + (role === "provider" ? "Provider" : "Recipient") + ") created. Click 'Switch Active' in the profile list to use it.",
    "success"
  );
  showToast("Created " + role + " profile: " + newProfile.name, "success");
  return true;
}

// ========================================
// 4. SWITCH ACTIVE PROFILE
// ========================================
function switchProfile(profileId) {
  let targetProfile = null;
  for (let i = 0; i < profiles.length; i += 1) {
    if (profiles[i].id === profileId) {
      targetProfile = profiles[i];
      break;
    }
  }

  if (!targetProfile) {
    showToast("Selected profile could not be found.", "error");
    return false;
  }

  activeProfileId = targetProfile.id;
  saveData();
  updateExpiredListings();
  renderAll();
  showToast("Switched active profile to " + targetProfile.name + " (" + (targetProfile.role === "provider" ? "Provider" : "Recipient") + ").", "success");
  return true;
}

function renderHeaderProfile() {
  const activeProfile = getActiveProfile();
  if (!activeProfile) {
    return;
  }

  const avatarEl = document.getElementById("header-profile-avatar");
  const nameEl = document.getElementById("header-profile-name");
  const roleEl = document.getElementById("header-profile-role");

  avatarEl.textContent = activeProfile.name.charAt(0).toUpperCase();
  nameEl.textContent = activeProfile.name;

  roleEl.textContent = activeProfile.role === "provider" ? "Provider" : "Recipient";
  roleEl.classList.remove("role-provider", "role-recipient");
  roleEl.classList.add(activeProfile.role === "provider" ? "role-provider" : "role-recipient");
}

function renderProfiles() {
  const activeProfile = getActiveProfile();
  if (!activeProfile) {
    return;
  }

  // Update active profile banner
  document.getElementById("profiles-active-avatar").textContent = activeProfile.name.charAt(0).toUpperCase();
  document.getElementById("profiles-active-name").textContent = activeProfile.name;

  const activeRoleBadge = document.getElementById("profiles-active-role");
  activeRoleBadge.textContent = activeProfile.role === "provider" ? "Provider" : "Recipient";
  activeRoleBadge.classList.remove("role-provider", "role-recipient");
  activeRoleBadge.classList.add(activeProfile.role === "provider" ? "role-provider" : "role-recipient");

  const descEl = document.getElementById("profiles-active-description");
  if (activeProfile.role === "provider") {
    descEl.textContent = "Can publish surplus food listings and track reservations and collected portions.";
  } else {
    descEl.textContent = "Can browse available food, reserve portions, cancel pending pickups, and mark food as collected.";
  }

  // Update profile list count
  document.getElementById("profiles-count-pill").textContent =
    profiles.length + (profiles.length === 1 ? " profile" : " profiles");

  // Render list of all saved profiles
  const listEl = document.getElementById("profiles-list");
  const items = [];

  for (let i = 0; i < profiles.length; i += 1) {
    const profile = profiles[i];
    const isActive = profile.id === activeProfile.id;

    const li = createEl("li", isActive ? "profile-item profile-item-active" : "profile-item");

    const left = createEl("div", "profile-item-left");
    const avatar = createEl("span", "profile-avatar", profile.name.charAt(0).toUpperCase());
    avatar.setAttribute("aria-hidden", "true");

    const meta = createEl("div", "profile-item-meta");
    const nameEl = createEl("span", "profile-item-name", profile.name);
    const roleTag = createEl(
      "span",
      "role-badge " + (profile.role === "provider" ? "role-provider" : "role-recipient"),
      profile.role === "provider" ? "Provider" : "Recipient"
    );

    meta.appendChild(nameEl);
    meta.appendChild(roleTag);
    left.appendChild(avatar);
    left.appendChild(meta);
    li.appendChild(left);

    if (isActive) {
      const activePill = createEl("span", "status-badge status-available", "✓ Active");
      li.appendChild(activePill);
    } else {
      const switchBtn = createEl("button", "btn btn-secondary btn-sm", "Switch Active");
      switchBtn.type = "button";
      switchBtn.setAttribute("aria-label", "Switch active profile to " + profile.name);
      switchBtn.addEventListener("click", function () {
        switchProfile(profile.id);
      });
      li.appendChild(switchBtn);
    }

    items.push(li);
  }

  listEl.replaceChildren(...items);
}

// ========================================
// 5. CREATE FOOD LISTING
// ========================================
function createFoodListing(formValues) {
  const activeProfile = getActiveProfile();
  clearFormFeedback("listing-form-feedback");

  if (!activeProfile || activeProfile.role !== "provider") {
    showFormFeedback(
      "listing-form-feedback",
      "Only a Provider profile can publish food listings. Please switch to a Provider profile.",
      "error"
    );
    showToast("Switch to a Provider profile to publish food listings.", "error");
    return false;
  }

  const name = formValues.name.trim();
  const category = formValues.category.trim();
  const quantityRaw = formValues.quantity.trim();
  const location = formValues.location.trim();
  const deadlineRaw = formValues.deadline.trim();
  const description = formValues.description.trim();

  // Clear previous errors
  setFieldError("food-name", "food-name-error", "");
  setFieldError("food-category", "food-category-error", "");
  setFieldError("food-quantity", "food-quantity-error", "");
  setFieldError("food-location", "food-location-error", "");
  setFieldError("food-deadline", "food-deadline-error", "");
  setFieldError("food-description", "food-description-error", "");

  let isValid = true;
  let firstInvalidInput = null;

  if (!name) {
    setFieldError("food-name", "food-name-error", "Please enter the food name.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-name");
  }

  if (!category) {
    setFieldError("food-category", "food-category-error", "Please select a food category.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-category");
  }

  const quantityNumber = Number(quantityRaw);
  if (!quantityRaw || Number.isNaN(quantityNumber) || quantityNumber <= 0 || !Number.isInteger(quantityNumber)) {
    setFieldError("food-quantity", "food-quantity-error", "Please enter a positive whole number of portions (at least 1).");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-quantity");
  }

  if (!location) {
    setFieldError("food-location", "food-location-error", "Please enter a collection location.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-location");
  }

  const deadlineDate = new Date(deadlineRaw);
  if (!deadlineRaw || Number.isNaN(deadlineDate.getTime())) {
    setFieldError("food-deadline", "food-deadline-error", "Please choose a valid collection deadline.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-deadline");
  } else if (deadlineDate.getTime() <= Date.now()) {
    setFieldError("food-deadline", "food-deadline-error", "Collection deadline must be in the future.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-deadline");
  }

  if (!description) {
    setFieldError("food-description", "food-description-error", "Please add a short food description.");
    isValid = false;
    if (!firstInvalidInput) firstInvalidInput = document.getElementById("food-description");
  }

  if (!isValid) {
    showFormFeedback("listing-form-feedback", "Please fix the highlighted errors before publishing.", "error");
    if (firstInvalidInput) {
      firstInvalidInput.focus();
    }
    return false;
  }

  const newListing = {
    id: generateId("food"),
    name: name,
    category: category,
    totalQuantity: quantityNumber,
    availableQuantity: quantityNumber,
    location: location,
    deadline: deadlineDate.toISOString(),
    description: description,
    providerId: activeProfile.id,
    providerName: activeProfile.name,
    status: "Available",
    createdAt: new Date().toISOString()
  };

  listings.unshift(newListing);
  saveData();
  updateExpiredListings();
  renderAll();

  showFormFeedback(
    "listing-form-feedback",
    "Listing '" + newListing.name + "' (" + newListing.totalQuantity + " portions) published successfully!",
    "success"
  );
  showToast("Published listing: " + newListing.name, "success");
  return true;
}

// ========================================
// 6. DISPLAY FOOD LISTINGS
// ========================================
function buildFoodCardElement(listing, activeProfile) {
  const card = createEl("article", listing.status === "Expired" ? "food-card food-card-expired" : "food-card");

  const contentWrap = createEl("div");

  // Top badges row
  const topRow = createEl("div", "food-card-top");
  const categoryBadge = createEl("span", "category-badge", listing.category);
  const statusBadge = createEl("span", getStatusBadgeClass(listing.status), getStatusLabelWithSymbol(listing.status));
  topRow.appendChild(categoryBadge);
  topRow.appendChild(statusBadge);

  const titleEl = createEl("h3", "food-card-title", listing.name);
  const descEl = createEl("p", "food-card-desc", listing.description);

  contentWrap.appendChild(topRow);
  contentWrap.appendChild(titleEl);
  contentWrap.appendChild(descEl);
  card.appendChild(contentWrap);

  // Structured details list
  const metaList = createEl("dl", "food-meta-list");

  const metaRows = [
    ["Available portions", listing.availableQuantity + " of " + listing.totalQuantity + " left"],
    ["Collection location", listing.location],
    ["Collection deadline", formatDateTime(listing.deadline) + " (" + formatDeadlineCountdown(listing.deadline) + ")"],
    ["Provider", listing.providerName]
  ];

  for (let i = 0; i < metaRows.length; i += 1) {
    const row = createEl("div", "food-meta-row");
    const dt = createEl("dt", "", metaRows[i][0]);
    const dd = createEl("dd", "", metaRows[i][1]);
    row.appendChild(dt);
    row.appendChild(dd);
    metaList.appendChild(row);
  }

  card.appendChild(metaList);

  // Action footer according to role & listing status
  const footer = createEl("div", "food-card-footer");

  if (activeProfile && activeProfile.role === "recipient") {
    if (listing.status === "Available" && listing.availableQuantity > 0) {
      const reserveBtn = createEl("button", "btn btn-primary btn-sm", "Reserve Food");
      reserveBtn.type = "button";
      reserveBtn.setAttribute("aria-label", "Reserve portions of " + listing.name);
      reserveBtn.addEventListener("click", function () {
        openReserveDialog(listing.id);
      });
      footer.appendChild(reserveBtn);
      footer.appendChild(createEl("span", "food-card-note", listing.availableQuantity + " portions ready"));
    } else if (listing.status === "Reserved") {
      const disabledBtn = createEl("button", "btn btn-secondary btn-sm", "Fully Reserved");
      disabledBtn.type = "button";
      disabledBtn.disabled = true;
      footer.appendChild(disabledBtn);
      footer.appendChild(createEl("span", "food-card-note", "Awaiting collection"));
    } else if (listing.status === "Collected") {
      const disabledBtn = createEl("button", "btn btn-secondary btn-sm", "All Collected");
      disabledBtn.type = "button";
      disabledBtn.disabled = true;
      footer.appendChild(disabledBtn);
      footer.appendChild(createEl("span", "food-card-note", "Redistribution complete"));
    } else {
      const disabledBtn = createEl("button", "btn btn-secondary btn-sm", "Expired");
      disabledBtn.type = "button";
      disabledBtn.disabled = true;
      footer.appendChild(disabledBtn);
      footer.appendChild(createEl("span", "food-card-note", "Deadline has passed"));
    }
  } else {
    // Active profile is a Provider
    const isOwnListing = activeProfile && listing.providerId === activeProfile.id;
    if (isOwnListing) {
      const trackBtn = createEl("button", "btn btn-secondary btn-sm", "Track Pickups");
      trackBtn.type = "button";
      trackBtn.addEventListener("click", function () {
        switchView("activity");
      });
      footer.appendChild(trackBtn);
      footer.appendChild(createEl("span", "food-card-note", "Published by you"));
    } else {
      footer.appendChild(createEl("span", "food-card-note", "Switch to a Recipient profile to reserve food."));
    }
  }

  card.appendChild(footer);
  return card;
}

function renderBrowseRoleControls() {
  const activeProfile = getActiveProfile();
  const isProvider = activeProfile && activeProfile.role === "provider";

  const toggleBtn = document.getElementById("toggle-create-form-btn");
  const noticeEl = document.getElementById("provider-only-notice");
  const createSection = document.getElementById("create-listing-section");
  const providerNameEl = document.getElementById("listing-provider-name");

  if (isProvider) {
    toggleBtn.hidden = false;
    noticeEl.hidden = true;
    providerNameEl.textContent = activeProfile.name;
  } else {
    toggleBtn.hidden = true;
    toggleBtn.setAttribute("aria-expanded", "false");
    createSection.hidden = true;
    noticeEl.hidden = false;
  }
}

function renderFoodListings() {
  // Always refresh expiry status before displaying listings
  updateExpiredListings();
  renderBrowseRoleControls();

  const activeProfile = getActiveProfile();
  const filtered = filterFoodListings();
  const gridEl = document.getElementById("food-listings-grid");
  const countEl = document.getElementById("browse-results-count");

  countEl.textContent =
    "Showing " + filtered.length + " of " + listings.length + (listings.length === 1 ? " listing" : " listings");

  if (listings.length === 0) {
    const emptyBox = createEl("div", "empty-state");
    emptyBox.appendChild(createEl("h3", "", "No surplus food listings yet"));
    emptyBox.appendChild(
      createEl(
        "p",
        "",
        activeProfile && activeProfile.role === "provider"
          ? "Publish your first surplus food listing so recipients on campus can reserve and collect it."
          : "No food listings have been published yet. Switch to a Provider profile to add one, or check back soon."
      )
    );
    if (activeProfile && activeProfile.role === "provider") {
      const ctaBtn = createEl("button", "btn btn-primary", "+ Publish Surplus Food");
      ctaBtn.type = "button";
      ctaBtn.addEventListener("click", function () {
        openCreateListingForm();
      });
      emptyBox.appendChild(ctaBtn);
    }
    gridEl.replaceChildren(emptyBox);
    return;
  }

  if (filtered.length === 0) {
    const emptyBox = createEl("div", "empty-state");
    emptyBox.appendChild(createEl("h3", "", "No listings match your search or filters"));
    emptyBox.appendChild(createEl("p", "", "Try clearing your filters or searching for a different food item."));
    const clearBtn = createEl("button", "btn btn-secondary", "Clear All Filters");
    clearBtn.type = "button";
    clearBtn.addEventListener("click", function () {
      clearAllFilters();
    });
    emptyBox.appendChild(clearBtn);
    gridEl.replaceChildren(emptyBox);
    return;
  }

  const cards = [];
  for (let i = 0; i < filtered.length; i += 1) {
    cards.push(buildFoodCardElement(filtered[i], activeProfile));
  }
  gridEl.replaceChildren(...cards);
}

// ========================================
// 7. SEARCH AND FILTER FOOD
// ========================================
function filterFoodListings() {
  const searchInput = document.getElementById("search-food-input");
  const categorySelect = document.getElementById("filter-category-select");
  const statusSelect = document.getElementById("filter-status-select");

  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categorySelect.value;
  const selectedStatus = statusSelect.value;

  const result = [];
  for (let i = 0; i < listings.length; i += 1) {
    const item = listings[i];
    const matchesSearch = item.name.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;

    if (matchesSearch && matchesCategory && matchesStatus) {
      result.push(item);
    }
  }

  return result;
}

function clearAllFilters() {
  document.getElementById("search-food-input").value = "";
  document.getElementById("filter-category-select").value = "all";
  document.getElementById("filter-status-select").value = "all";
  renderFoodListings();
}

// ========================================
// 8. RESERVE FOOD
// ========================================
function openReserveDialog(listingId) {
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  if (!activeProfile || activeProfile.role !== "recipient") {
    showToast("Switch to a Recipient profile to reserve food.", "error");
    return;
  }

  const listing = findListingById(listingId);
  if (!listing) {
    showToast("Food listing could not be found.", "error");
    renderAll();
    return;
  }

  if (listing.status === "Expired" || isDeadlinePassed(listing.deadline)) {
    updateExpiredListings();
    renderAll();
    showToast("This food listing has expired and cannot be reserved.", "error");
    return;
  }

  if (listing.availableQuantity <= 0 || listing.status !== "Available") {
    renderAll();
    showToast("No portions remain available for this listing.", "error");
    return;
  }

  activeReservationListingId = listing.id;

  const summaryEl = document.getElementById("reserve-dialog-summary");
  const titleLine = createEl("strong", "", listing.name);
  const providerLine = createEl("span", "", "Provider: " + listing.providerName);
  const locationLine = createEl("span", "", "Location: " + listing.location);
  const deadlineLine = createEl("span", "", "Deadline: " + formatDateTime(listing.deadline));
  const stockLine = createEl("span", "", "Available portions: " + listing.availableQuantity);
  summaryEl.replaceChildren(titleLine, providerLine, locationLine, deadlineLine, stockLine);

  const qtyHint = document.getElementById("reserve-quantity-hint");
  qtyHint.textContent = "Enter a whole number between 1 and " + listing.availableQuantity + ".";

  const qtyInput = document.getElementById("reserve-quantity-input");
  qtyInput.value = "1";
  qtyInput.max = String(listing.availableQuantity);
  setFieldError("reserve-quantity-input", "reserve-quantity-error", "");

  const dialog = document.getElementById("reserve-dialog");
  dialog.showModal();
}

function reserveFood(listingId, quantityValue) {
  // Re-check expiry right before reservation
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  if (!activeProfile || activeProfile.role !== "recipient") {
    return {
      ok: false,
      message: "Only Recipient profiles can reserve food."
    };
  }

  const listing = findListingById(listingId);
  if (!listing) {
    return {
      ok: false,
      message: "Selected food listing does not exist."
    };
  }

  if (listing.status === "Expired" || isDeadlinePassed(listing.deadline)) {
    updateExpiredListings();
    renderAll();
    return {
      ok: false,
      message: "This listing has expired and cannot accept new reservations."
    };
  }

  if (listing.availableQuantity <= 0 || listing.status !== "Available") {
    return {
      ok: false,
      message: "Stock is unavailable for this listing."
    };
  }

  const quantity = Number(quantityValue);
  if (String(quantityValue).trim() === "" || Number.isNaN(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
    return {
      ok: false,
      message: "Please enter a valid positive whole number greater than 0."
    };
  }

  if (quantity > listing.availableQuantity) {
    return {
      ok: false,
      message: "Only " + listing.availableQuantity + " portions are available. You cannot reserve " + quantity + "."
    };
  }

  // Deduct available stock and create reservation record
  listing.availableQuantity -= quantity;

  const nowIso = new Date().toISOString();
  const newReservation = {
    id: generateId("res"),
    listingId: listing.id,
    recipientId: activeProfile.id,
    recipientName: activeProfile.name,
    quantity: quantity,
    status: "Pending",
    createdAt: nowIso,
    updatedAt: nowIso
  };

  reservations.unshift(newReservation);
  listing.status = calculateListingStatus(listing);

  saveData();
  renderAll();

  return {
    ok: true,
    message: "Reserved " + quantity + " portion(s) of " + listing.name + "."
  };
}

// ========================================
// 9. CANCEL RESERVATION
// ========================================
function cancelReservation(reservationId) {
  // Always evaluate expiry before allowing cancellation
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  const reservation = findReservationById(reservationId);

  if (!reservation) {
    showToast("Reservation could not be found.", "error");
    return false;
  }

  if (!activeProfile || reservation.recipientId !== activeProfile.id) {
    showToast("You can only cancel reservations belonging to the active recipient profile.", "error");
    return false;
  }

  if (reservation.status === "Collected") {
    showToast("Collected reservations cannot be cancelled.", "error");
    return false;
  }

  if (reservation.status === "Cancelled") {
    showToast("This reservation is already cancelled.", "error");
    return false;
  }

  const listing = findListingById(reservation.listingId);
  if (
    reservation.status === "Expired" ||
    !listing ||
    listing.status === "Expired" ||
    isDeadlinePassed(listing.deadline)
  ) {
    updateExpiredListings();
    renderAll();
    showToast("This listing has expired. Stock cannot be restored after the deadline.", "error");
    return false;
  }

  // Valid cancellation before deadline: restore reserved portions to stock
  reservation.status = "Cancelled";
  reservation.updatedAt = new Date().toISOString();
  listing.availableQuantity += reservation.quantity;
  listing.status = calculateListingStatus(listing);

  saveData();
  renderAll();
  showToast("Reservation cancelled and " + reservation.quantity + " portion(s) restored to stock.", "success");
  return true;
}

// ========================================
// 10. MARK FOOD AS COLLECTED
// ========================================
function markAsCollected(reservationId) {
  // Evaluate expiry before marking collected
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  const reservation = findReservationById(reservationId);

  if (!reservation) {
    showToast("Reservation could not be found.", "error");
    return false;
  }

  if (!activeProfile || reservation.recipientId !== activeProfile.id) {
    showToast("You can only mark reservations belonging to the active recipient profile.", "error");
    return false;
  }

  if (reservation.status !== "Pending") {
    showToast("Only pending reservations can be marked as collected.", "error");
    renderAll();
    return false;
  }

  const listing = findListingById(reservation.listingId);
  if (!listing || listing.status === "Expired" || isDeadlinePassed(listing.deadline)) {
    updateExpiredListings();
    renderAll();
    showToast("Collection deadline has passed; this reservation is now marked Expired.", "error");
    return false;
  }

  reservation.status = "Collected";
  reservation.updatedAt = new Date().toISOString();
  listing.status = calculateListingStatus(listing);

  saveData();
  renderAll();
  showToast("Marked " + reservation.quantity + " portion(s) of " + listing.name + " as Collected!", "success");
  return true;
}

// ========================================
// 11. HANDLE EXPIRED LISTINGS
// ========================================
function isDeadlinePassed(deadlineIso) {
  const deadlineTime = new Date(deadlineIso).getTime();
  if (Number.isNaN(deadlineTime)) {
    return true;
  }
  return Date.now() >= deadlineTime;
}

function calculateListingStatus(listing) {
  const relatedReservations = getReservationsForListing(listing.id);
  let pendingCount = 0;
  let collectedCount = 0;
  let collectedPortions = 0;
  let expiredResCount = 0;

  for (let i = 0; i < relatedReservations.length; i += 1) {
    const res = relatedReservations[i];
    if (res.status === "Pending") {
      pendingCount += 1;
    } else if (res.status === "Collected") {
      collectedCount += 1;
      collectedPortions += res.quantity;
    } else if (res.status === "Expired") {
      expiredResCount += 1;
    }
  }

  // Rule 3: All portions collected (no available stock, no pending pickups, all portions accounted for)
  if (
    listing.availableQuantity === 0 &&
    pendingCount === 0 &&
    collectedCount > 0 &&
    expiredResCount === 0 &&
    collectedPortions >= listing.totalQuantity
  ) {
    return "Collected";
  }

  // Rule 4: Collection deadline has passed
  if (isDeadlinePassed(listing.deadline)) {
    return "Expired";
  }

  // Rule 1: Portions still remain available
  if (listing.availableQuantity > 0) {
    return "Available";
  }

  // Rule 2: No portions remain available and at least one reservation is awaiting collection
  if (pendingCount > 0) {
    return "Reserved";
  }

  // Fallback when all portions are collected before deadline
  if (collectedCount > 0) {
    return "Collected";
  }

  return "Expired";
}

function updateExpiredListings() {
  let hasChanges = false;

  for (let i = 0; i < listings.length; i += 1) {
    const listing = listings[i];
    const previousStatus = listing.status;
    const previousQty = listing.availableQuantity;
    const deadlinePassed = isDeadlinePassed(listing.deadline);
    const currentCalculatedStatus = calculateListingStatus(listing);

    if (deadlinePassed && currentCalculatedStatus === "Expired") {
      if (listing.availableQuantity !== 0) {
        listing.availableQuantity = 0;
        hasChanges = true;
      }

      for (let j = 0; j < reservations.length; j += 1) {
        const res = reservations[j];
        if (res.listingId === listing.id && res.status === "Pending") {
          res.status = "Expired";
          res.updatedAt = new Date().toISOString();
          hasChanges = true;
        }
      }
    }

    const updatedStatus = calculateListingStatus(listing);
    if (updatedStatus !== previousStatus || listing.availableQuantity !== previousQty) {
      listing.status = updatedStatus;
      hasChanges = true;
    }
  }

  if (hasChanges) {
    saveData();
  }

  return hasChanges;
}

// ========================================
// 12. CALCULATE DASHBOARD STATISTICS
// ========================================
function calculateStatistics() {
  let availableListings = 0;
  let reservedListings = 0;
  let collectedListings = 0;
  let expiredListings = 0;
  let availablePortions = 0;
  let totalPublishedPortions = 0;

  for (let i = 0; i < listings.length; i += 1) {
    const listing = listings[i];
    totalPublishedPortions += listing.totalQuantity;

    if (listing.status === "Available") {
      availableListings += 1;
      availablePortions += listing.availableQuantity;
    } else if (listing.status === "Reserved") {
      reservedListings += 1;
    } else if (listing.status === "Collected") {
      collectedListings += 1;
    } else if (listing.status === "Expired") {
      expiredListings += 1;
    }
  }

  let pendingReservations = 0;
  let collectedReservations = 0;
  let cancelledReservations = 0;
  let expiredReservations = 0;
  let totalPortionsCollected = 0;
  let totalPortionsPending = 0;

  for (let i = 0; i < reservations.length; i += 1) {
    const res = reservations[i];
    if (res.status === "Pending") {
      pendingReservations += 1;
      totalPortionsPending += res.quantity;
    } else if (res.status === "Collected") {
      collectedReservations += 1;
      totalPortionsCollected += res.quantity;
    } else if (res.status === "Cancelled") {
      cancelledReservations += 1;
    } else if (res.status === "Expired") {
      expiredReservations += 1;
    }
  }

  const uncollectedExpiredPortions = Math.max(
    0,
    totalPublishedPortions - availablePortions - totalPortionsPending - totalPortionsCollected
  );

  return {
    totalListings: listings.length,
    activeListings: availableListings + reservedListings,
    availableListings: availableListings,
    reservedListings: reservedListings,
    collectedListings: collectedListings,
    expiredListings: expiredListings,
    totalReservations: reservations.length,
    pendingReservations: pendingReservations,
    collectedReservations: collectedReservations,
    cancelledReservations: cancelledReservations,
    expiredReservations: expiredReservations,
    totalPortionsCollected: totalPortionsCollected,
    totalPortionsPending: totalPortionsPending,
    availablePortions: availablePortions,
    totalPublishedPortions: totalPublishedPortions,
    uncollectedExpiredPortions: uncollectedExpiredPortions
  };
}

function buildBreakdownRow(label, countText, percentage, fillClass) {
  const item = createEl("div", "breakdown-item");
  const row = createEl("div", "breakdown-row");
  row.appendChild(createEl("span", "", label));
  row.appendChild(createEl("span", "", countText));

  const track = createEl("div", "breakdown-track");
  const fill = createEl("div", "breakdown-fill " + fillClass);
  fill.style.inlineSize = percentage + "%";
  track.appendChild(fill);

  item.appendChild(row);
  item.appendChild(track);
  return item;
}

function renderDashboard() {
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  const stats = calculateStatistics();

  // Update Hero welcome banner
  const rolePill = document.getElementById("overview-role-pill");
  const heroHeading = document.getElementById("heading-overview");
  const heroText = document.getElementById("overview-welcome-text");
  const heroNote = document.getElementById("overview-role-note");
  const actionsWrap = document.getElementById("overview-quick-actions");

  if (activeProfile) {
    const roleLabel = activeProfile.role === "provider" ? "Provider Workspace" : "Recipient Workspace";
    rolePill.textContent = roleLabel;
    heroHeading.textContent = "Welcome back, " + activeProfile.name;

    if (activeProfile.role === "provider") {
      heroText.textContent = "Publish surplus meals from your kitchen or event and monitor pickups in real time.";
      heroNote.textContent = "Signed in locally as Provider. Use Browse Food to add listings and My Activity to track reservations.";

      const publishBtn = createEl("button", "btn btn-primary", "+ Publish Surplus Food");
      publishBtn.type = "button";
      publishBtn.addEventListener("click", function () {
        switchView("browse");
        openCreateListingForm();
      });

      const activityBtn = createEl("button", "btn btn-secondary", "Track My Listings");
      activityBtn.type = "button";
      activityBtn.addEventListener("click", function () {
        switchView("activity");
      });

      const switchBtn = createEl("button", "btn btn-ghost", "Switch Profile");
      switchBtn.type = "button";
      switchBtn.addEventListener("click", function () {
        switchView("profiles");
      });

      actionsWrap.replaceChildren(publishBtn, activityBtn, switchBtn);
    } else {
      heroText.textContent = "Discover available campus surplus food, reserve portions, and help prevent food waste.";
      heroNote.textContent = "Signed in locally as Recipient. Reserve available portions in Browse Food and confirm collection in My Activity.";

      const browseBtn = createEl("button", "btn btn-primary", "Browse Available Food");
      browseBtn.type = "button";
      browseBtn.addEventListener("click", function () {
        switchView("browse");
      });

      const activityBtn = createEl("button", "btn btn-secondary", "My Reservations");
      activityBtn.type = "button";
      activityBtn.addEventListener("click", function () {
        switchView("activity");
      });

      const switchBtn = createEl("button", "btn btn-ghost", "Switch Profile");
      switchBtn.type = "button";
      switchBtn.addEventListener("click", function () {
        switchView("profiles");
      });

      actionsWrap.replaceChildren(browseBtn, activityBtn, switchBtn);
    }
  }

  // Update the 5 primary stat cards
  document.getElementById("stat-total-listings").textContent = String(stats.totalListings);
  document.getElementById("stat-active-listings").textContent = String(stats.activeListings);
  document.getElementById("stat-active-note").textContent =
    stats.availableListings + " available · " + stats.reservedListings + " reserved";
  document.getElementById("stat-total-reservations").textContent = String(stats.totalReservations);
  document.getElementById("stat-reservations-note").textContent =
    stats.pendingReservations + " pending · " + stats.collectedReservations + " collected";
  document.getElementById("stat-portions-collected").textContent = String(stats.totalPortionsCollected);
  document.getElementById("stat-available-portions").textContent = String(stats.availablePortions);

  // Update visual breakdown bars
  const portionWrap = document.getElementById("portion-breakdown");
  const portionTotal = Math.max(1, stats.totalPublishedPortions);
  portionWrap.replaceChildren(
    buildBreakdownRow(
      "Collected portions",
      stats.totalPortionsCollected + " / " + stats.totalPublishedPortions,
      Math.round((stats.totalPortionsCollected / portionTotal) * 100),
      "fill-sage"
    ),
    buildBreakdownRow(
      "Available to reserve",
      stats.availablePortions + " / " + stats.totalPublishedPortions,
      Math.round((stats.availablePortions / portionTotal) * 100),
      "fill-yellow"
    ),
    buildBreakdownRow(
      "Pending pickup",
      stats.totalPortionsPending + " / " + stats.totalPublishedPortions,
      Math.round((stats.totalPortionsPending / portionTotal) * 100),
      "fill-pale"
    ),
    buildBreakdownRow(
      "Expired uncollected",
      stats.uncollectedExpiredPortions + " / " + stats.totalPublishedPortions,
      Math.round((stats.uncollectedExpiredPortions / portionTotal) * 100),
      "fill-danger"
    )
  );

  const statusWrap = document.getElementById("status-breakdown");
  const listingTotal = Math.max(1, stats.totalListings);
  statusWrap.replaceChildren(
    buildBreakdownRow(
      "Available",
      stats.availableListings + " listings",
      Math.round((stats.availableListings / listingTotal) * 100),
      "fill-sage"
    ),
    buildBreakdownRow(
      "Reserved",
      stats.reservedListings + " listings",
      Math.round((stats.reservedListings / listingTotal) * 100),
      "fill-yellow"
    ),
    buildBreakdownRow(
      "Collected",
      stats.collectedListings + " listings",
      Math.round((stats.collectedListings / listingTotal) * 100),
      "fill-pale"
    ),
    buildBreakdownRow(
      "Expired",
      stats.expiredListings + " listings",
      Math.round((stats.expiredListings / listingTotal) * 100),
      "fill-danger"
    )
  );

  // Render up to 3 recently added food listings
  const recentGrid = document.getElementById("recent-listings-grid");
  if (listings.length === 0) {
    const emptyBox = createEl("div", "empty-state");
    emptyBox.appendChild(createEl("h3", "", "No surplus listings published yet"));
    emptyBox.appendChild(createEl("p", "", "Once a provider publishes food listings, the most recent items appear here."));
    recentGrid.replaceChildren(emptyBox);
    return;
  }

  const recentCards = [];
  const sortedListings = [...listings].sort(function (a, b) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  const limit = Math.min(3, sortedListings.length);
  for (let i = 0; i < limit; i += 1) {
    recentCards.push(buildFoodCardElement(sortedListings[i], activeProfile));
  }
  recentGrid.replaceChildren(...recentCards);
}

// ========================================
// MY ACTIVITY VIEW RENDERING (MVP 2)
// ========================================
function buildSummaryCard(label, value) {
  const card = createEl("article", "activity-summary-card");
  card.appendChild(createEl("span", "", label));
  card.appendChild(createEl("strong", "", String(value)));
  return card;
}

function buildRecipientReservationCard(reservation) {
  const listing = findListingById(reservation.listingId);
  const card = createEl("article", "activity-card");

  const header = createEl("div", "food-card-top");
  header.appendChild(createEl("span", "category-badge", listing ? listing.category : "Listing"));
  header.appendChild(createEl("span", getStatusBadgeClass(reservation.status), getStatusLabelWithSymbol(reservation.status)));
  card.appendChild(header);

  card.appendChild(createEl("h3", "food-card-title", listing ? listing.name : "Removed Listing"));

  const details = createEl("dl", "food-meta-list");
  const rows = [
    ["Reserved portions", String(reservation.quantity)],
    ["Reserved on", formatDateTime(reservation.createdAt)],
    ["Collection location", listing ? listing.location : "Unavailable"],
    ["Collection deadline", listing ? formatDateTime(listing.deadline) : "Unavailable"],
    ["Provider", listing ? listing.providerName : "Unavailable"]
  ];

  for (let i = 0; i < rows.length; i += 1) {
    const row = createEl("div", "food-meta-row");
    row.appendChild(createEl("dt", "", rows[i][0]));
    row.appendChild(createEl("dd", "", rows[i][1]));
    details.appendChild(row);
  }
  card.appendChild(details);

  const actions = createEl("div", "activity-card-actions");
  if (reservation.status === "Pending") {
    const collectBtn = createEl("button", "btn btn-sage btn-sm", "Mark as Collected");
    collectBtn.type = "button";
    collectBtn.addEventListener("click", function () {
      markAsCollected(reservation.id);
    });

    const cancelBtn = createEl("button", "btn btn-danger-outline btn-sm", "Cancel Reservation");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", function () {
      cancelReservation(reservation.id);
    });

    actions.appendChild(collectBtn);
    actions.appendChild(cancelBtn);
  } else if (reservation.status === "Collected") {
    actions.appendChild(createEl("span", "food-card-note", "Collected on " + formatDateTime(reservation.updatedAt)));
  } else if (reservation.status === "Cancelled") {
    actions.appendChild(createEl("span", "food-card-note", "Cancelled — portions returned to stock."));
  } else {
    actions.appendChild(createEl("span", "food-card-note", "Expired — deadline passed without collection."));
  }

  card.appendChild(actions);
  return card;
}

function renderRecipientActivity(activeProfile) {
  const myReservations = [];
  for (let i = 0; i < reservations.length; i += 1) {
    if (reservations[i].recipientId === activeProfile.id) {
      myReservations.push(reservations[i]);
    }
  }

  const pendingList = [];
  const collectedList = [];
  const closedList = [];
  let collectedPortions = 0;

  for (let i = 0; i < myReservations.length; i += 1) {
    const res = myReservations[i];
    if (res.status === "Pending") {
      pendingList.push(res);
    } else if (res.status === "Collected") {
      collectedList.push(res);
      collectedPortions += res.quantity;
    } else {
      closedList.push(res);
    }
  }

  const summaryWrap = document.getElementById("activity-summary-strip");
  summaryWrap.replaceChildren(
    buildSummaryCard("Total My Reservations", myReservations.length),
    buildSummaryCard("Pending Pickups", pendingList.length),
    buildSummaryCard("Collected Portions", collectedPortions),
    buildSummaryCard("Cancelled / Expired", closedList.length)
  );

  const contentWrap = document.getElementById("activity-content");
  if (myReservations.length === 0) {
    const emptyBox = createEl("div", "empty-state");
    emptyBox.appendChild(createEl("h3", "", "You have no reservations yet"));
    emptyBox.appendChild(createEl("p", "", "Browse available campus surplus food and reserve portions to track them here."));
    const browseBtn = createEl("button", "btn btn-primary", "Browse Available Food");
    browseBtn.type = "button";
    browseBtn.addEventListener("click", function () {
      switchView("browse");
    });
    emptyBox.appendChild(browseBtn);
    contentWrap.replaceChildren(emptyBox);
    return;
  }

  const sections = [];

  function createActivitySection(title, items, emptyText) {
    const group = createEl("section", "activity-group");
    const groupHeader = createEl("div", "activity-group-header");
    groupHeader.appendChild(createEl("h2", "", title));
    groupHeader.appendChild(createEl("span", "count-pill", String(items.length)));
    group.appendChild(groupHeader);

    if (items.length === 0) {
      group.appendChild(createEl("p", "panel-subtitle", emptyText));
    } else {
      const grid = createEl("div", "activity-cards-grid");
      for (let i = 0; i < items.length; i += 1) {
        grid.appendChild(buildRecipientReservationCard(items[i]));
      }
      group.appendChild(grid);
    }
    return group;
  }

  sections.push(
    createActivitySection("Pending Collections", pendingList, "No pending pickups right now."),
    createActivitySection("Collected Food", collectedList, "No collected reservations yet."),
    createActivitySection("Cancelled & Expired Reservations", closedList, "No cancelled or expired reservations.")
  );

  contentWrap.replaceChildren(...sections);
}

function renderProviderActivity(activeProfile) {
  const myListings = [];
  for (let i = 0; i < listings.length; i += 1) {
    if (listings[i].providerId === activeProfile.id) {
      myListings.push(listings[i]);
    }
  }

  let totalPublishedPortions = 0;
  let totalPendingPortions = 0;
  let totalCollectedPortions = 0;

  for (let i = 0; i < myListings.length; i += 1) {
    const listing = myListings[i];
    totalPublishedPortions += listing.totalQuantity;
    const listingRes = getReservationsForListing(listing.id);
    for (let j = 0; j < listingRes.length; j += 1) {
      if (listingRes[j].status === "Pending") {
        totalPendingPortions += listingRes[j].quantity;
      } else if (listingRes[j].status === "Collected") {
        totalCollectedPortions += listingRes[j].quantity;
      }
    }
  }

  const summaryWrap = document.getElementById("activity-summary-strip");
  summaryWrap.replaceChildren(
    buildSummaryCard("My Published Listings", myListings.length),
    buildSummaryCard("Total Portions Listed", totalPublishedPortions),
    buildSummaryCard("Pending Pickup Portions", totalPendingPortions),
    buildSummaryCard("Collected Portions", totalCollectedPortions)
  );

  const contentWrap = document.getElementById("activity-content");
  if (myListings.length === 0) {
    const emptyBox = createEl("div", "empty-state");
    emptyBox.appendChild(createEl("h3", "", "You haven't published any surplus food yet"));
    emptyBox.appendChild(createEl("p", "", "Create a surplus food listing so recipients can reserve and collect available portions."));
    const publishBtn = createEl("button", "btn btn-primary", "+ Publish Your First Listing");
    publishBtn.type = "button";
    publishBtn.addEventListener("click", function () {
      switchView("browse");
      openCreateListingForm();
    });
    emptyBox.appendChild(publishBtn);
    contentWrap.replaceChildren(emptyBox);
    return;
  }

  const cards = [];
  for (let i = 0; i < myListings.length; i += 1) {
    const listing = myListings[i];
    const listingRes = getReservationsForListing(listing.id);
    let pendingQty = 0;
    let collectedQty = 0;

    for (let j = 0; j < listingRes.length; j += 1) {
      if (listingRes[j].status === "Pending") {
        pendingQty += listingRes[j].quantity;
      } else if (listingRes[j].status === "Collected") {
        collectedQty += listingRes[j].quantity;
      }
    }

    const card = createEl("article", "provider-listing-card");

    const header = createEl("div", "provider-listing-header");
    const left = createEl("div");
    left.appendChild(createEl("span", "category-badge", listing.category));
    left.appendChild(createEl("h2", "food-card-title", listing.name));
    left.appendChild(
      createEl("p", "panel-subtitle", listing.location + " · Deadline: " + formatDateTime(listing.deadline))
    );
    header.appendChild(left);
    header.appendChild(createEl("span", getStatusBadgeClass(listing.status), getStatusLabelWithSymbol(listing.status)));
    card.appendChild(header);

    // Portion collection progress
    const progressBox = createEl("div", "provider-progress-box");
    const statsLine = createEl("div", "provider-progress-stats");
    statsLine.appendChild(createEl("span", "", "Collected: " + collectedQty + " / " + listing.totalQuantity));
    statsLine.appendChild(createEl("span", "", "Pending pickup: " + pendingQty));
    statsLine.appendChild(createEl("span", "", "Available: " + listing.availableQuantity));
    progressBox.appendChild(statsLine);

    const track = createEl("div", "breakdown-track");
    const collectedPercent = Math.round((collectedQty / Math.max(1, listing.totalQuantity)) * 100);
    const fill = createEl("div", "breakdown-fill fill-sage");
    fill.style.inlineSize = collectedPercent + "%";
    track.appendChild(fill);
    progressBox.appendChild(track);
    card.appendChild(progressBox);

    // Associated reservations table
    if (listingRes.length === 0) {
      card.appendChild(createEl("p", "panel-subtitle", "No reservations made for this listing yet."));
    } else {
      const tableWrap = createEl("div", "reservations-table-wrap");
      const table = createEl("table", "reservations-table");
      const thead = createEl("thead");
      const headRow = createEl("tr");
      const columns = ["Recipient", "Portions", "Reserved On", "Status"];
      for (let c = 0; c < columns.length; c += 1) {
        const th = createEl("th", "", columns[c]);
        th.scope = "col";
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = createEl("tbody");
      for (let r = 0; r < listingRes.length; r += 1) {
        const res = listingRes[r];
        const tr = createEl("tr");
        tr.appendChild(createEl("td", "", res.recipientName));
        tr.appendChild(createEl("td", "", String(res.quantity)));
        tr.appendChild(createEl("td", "", formatDateTime(res.createdAt)));
        const statusTd = createEl("td");
        statusTd.appendChild(createEl("span", getStatusBadgeClass(res.status), getStatusLabelWithSymbol(res.status)));
        tr.appendChild(statusTd);
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      card.appendChild(tableWrap);
    }

    cards.push(card);
  }

  contentWrap.replaceChildren(...cards);
}

function renderActivity() {
  updateExpiredListings();

  const activeProfile = getActiveProfile();
  if (!activeProfile) {
    return;
  }

  const subtitleEl = document.getElementById("activity-subtitle");
  const roleBadge = document.getElementById("activity-role-badge");
  roleBadge.classList.remove("role-provider", "role-recipient");

  if (activeProfile.role === "provider") {
    subtitleEl.textContent = "Monitoring listings and reservations for " + activeProfile.name;
    roleBadge.textContent = "Provider";
    roleBadge.classList.add("role-provider");
    renderProviderActivity(activeProfile);
  } else {
    subtitleEl.textContent = "Personal reservations and pickups for " + activeProfile.name;
    roleBadge.textContent = "Recipient";
    roleBadge.classList.add("role-recipient");
    renderRecipientActivity(activeProfile);
  }
}

// ========================================
// VIEW NAVIGATION AND FULL UI RENDER
// ========================================
function switchView(viewName) {
  currentView = viewName;

  const navButtons = document.querySelectorAll(".nav-btn");
  for (let i = 0; i < navButtons.length; i += 1) {
    const btn = navButtons[i];
    const isMatch = btn.dataset.view === viewName;
    btn.classList.toggle("is-active", isMatch);
    if (isMatch) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  }

  const panels = document.querySelectorAll(".view-panel");
  for (let i = 0; i < panels.length; i += 1) {
    const panel = panels[i];
    const isMatch = panel.dataset.viewPanel === viewName;
    panel.hidden = !isMatch;
  }

  // Re-evaluate expired listings and refresh active view
  updateExpiredListings();
  if (viewName === "overview") {
    renderDashboard();
  } else if (viewName === "browse") {
    renderFoodListings();
  } else if (viewName === "activity") {
    renderActivity();
  } else if (viewName === "profiles") {
    renderProfiles();
  }

  window.scrollTo(0, 0);
}

function setMinDeadlineHintOnInput() {
  const deadlineInput = document.getElementById("food-deadline");
  const now = new Date();
  // Format local YYYY-MM-DDTHH:MM for datetime-local min attribute
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  deadlineInput.min = year + "-" + month + "-" + day + "T" + hours + ":" + minutes;
}

function openCreateListingForm() {
  const activeProfile = getActiveProfile();
  if (!activeProfile || activeProfile.role !== "provider") {
    showToast("Switch to a Provider profile to publish surplus food listings.", "error");
    return;
  }
  const section = document.getElementById("create-listing-section");
  const toggleBtn = document.getElementById("toggle-create-form-btn");
  section.hidden = false;
  toggleBtn.setAttribute("aria-expanded", "true");
  setMinDeadlineHintOnInput();
  document.getElementById("food-name").focus();
}

function closeCreateListingForm() {
  const section = document.getElementById("create-listing-section");
  const toggleBtn = document.getElementById("toggle-create-form-btn");
  section.hidden = true;
  toggleBtn.setAttribute("aria-expanded", "false");
}

function renderAll() {
  renderHeaderProfile();
  renderDashboard();
  renderFoodListings();
  renderActivity();
  renderProfiles();
}

// ========================================
// 13. HANDLE BUTTONS AND FORM EVENTS
// ========================================
function setupEventListeners() {
  // Primary navigation tabs
  const navButtons = document.querySelectorAll(".nav-btn");
  for (let i = 0; i < navButtons.length; i += 1) {
    navButtons[i].addEventListener("click", function () {
      switchView(this.dataset.view);
    });
  }

  // Shortcuts to Profiles view
  document.getElementById("header-switch-profile-btn").addEventListener("click", function () {
    switchView("profiles");
  });

  document.getElementById("notice-switch-profile-btn").addEventListener("click", function () {
    switchView("profiles");
  });

  document.getElementById("overview-view-all-btn").addEventListener("click", function () {
    switchView("browse");
  });

  // Toast close button
  document.getElementById("toast-close-btn").addEventListener("click", function () {
    document.getElementById("toast-banner").hidden = true;
  });

  // Toggle Create Food Listing form
  document.getElementById("toggle-create-form-btn").addEventListener("click", function () {
    const section = document.getElementById("create-listing-section");
    if (section.hidden) {
      openCreateListingForm();
    } else {
      closeCreateListingForm();
    }
  });

  document.getElementById("close-create-form-btn").addEventListener("click", function () {
    closeCreateListingForm();
  });

  // Create Food Listing form submission
  const listingForm = document.getElementById("listing-form");
  listingForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const created = createFoodListing({
      name: document.getElementById("food-name").value,
      category: document.getElementById("food-category").value,
      quantity: document.getElementById("food-quantity").value,
      location: document.getElementById("food-location").value,
      deadline: document.getElementById("food-deadline").value,
      description: document.getElementById("food-description").value
    });

    if (created) {
      listingForm.reset();
    }
  });

  document.getElementById("reset-listing-form-btn").addEventListener("click", function () {
    listingForm.reset();
    clearFormFeedback("listing-form-feedback");
    setFieldError("food-name", "food-name-error", "");
    setFieldError("food-category", "food-category-error", "");
    setFieldError("food-quantity", "food-quantity-error", "");
    setFieldError("food-location", "food-location-error", "");
    setFieldError("food-deadline", "food-deadline-error", "");
    setFieldError("food-description", "food-description-error", "");
  });

  // Clear individual listing errors while user edits
  const listingFieldPairs = [
    ["food-name", "food-name-error"],
    ["food-category", "food-category-error"],
    ["food-quantity", "food-quantity-error"],
    ["food-location", "food-location-error"],
    ["food-deadline", "food-deadline-error"],
    ["food-description", "food-description-error"]
  ];
  for (let i = 0; i < listingFieldPairs.length; i += 1) {
    const inputId = listingFieldPairs[i][0];
    const errorId = listingFieldPairs[i][1];
    const el = document.getElementById(inputId);
    el.addEventListener("input", function () {
      setFieldError(inputId, errorId, "");
    });
    el.addEventListener("change", function () {
      setFieldError(inputId, errorId, "");
    });
  }

  // Search and Filter controls
  document.getElementById("filter-form").addEventListener("submit", function (event) {
    event.preventDefault();
    renderFoodListings();
  });

  document.getElementById("search-food-input").addEventListener("input", function () {
    renderFoodListings();
  });

  document.getElementById("filter-category-select").addEventListener("change", function () {
    renderFoodListings();
  });

  document.getElementById("filter-status-select").addEventListener("change", function () {
    renderFoodListings();
  });

  document.getElementById("clear-filters-btn").addEventListener("click", function () {
    clearAllFilters();
  });

  // Reserve Food modal form
  const reserveDialog = document.getElementById("reserve-dialog");
  const reserveForm = document.getElementById("reserve-form");

  reserveForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const qtyValue = document.getElementById("reserve-quantity-input").value;
    const outcome = reserveFood(activeReservationListingId, qtyValue);

    if (!outcome.ok) {
      setFieldError("reserve-quantity-input", "reserve-quantity-error", outcome.message);
      document.getElementById("reserve-quantity-input").focus();
      return;
    }

    reserveDialog.close();
    activeReservationListingId = "";
    showToast(outcome.message, "success");
  });

  document.getElementById("reserve-quantity-input").addEventListener("input", function () {
    setFieldError("reserve-quantity-input", "reserve-quantity-error", "");
  });

  document.getElementById("reserve-cancel-btn").addEventListener("click", function () {
    reserveDialog.close();
  });

  document.getElementById("reserve-close-x-btn").addEventListener("click", function () {
    reserveDialog.close();
  });

  reserveDialog.addEventListener("click", function (event) {
    if (event.target === reserveDialog) {
      reserveDialog.close();
    }
  });

  // Create Profile form
  const profileForm = document.getElementById("profile-form");
  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const nameValue = document.getElementById("profile-name-input").value;
    const selectedRoleInput = document.querySelector('input[name="profileRole"]:checked');
    const roleValue = selectedRoleInput ? selectedRoleInput.value : "";

    const created = createProfile(nameValue, roleValue);
    if (created) {
      profileForm.reset();
    }
  });

  document.getElementById("profile-name-input").addEventListener("input", function () {
    setFieldError("profile-name-input", "profile-name-error", "");
  });

  const roleRadios = document.querySelectorAll('input[name="profileRole"]');
  for (let i = 0; i < roleRadios.length; i += 1) {
    roleRadios[i].addEventListener("change", function () {
      setFieldError(null, "profile-role-error", "");
    });
  }

  // Reset Demo Data confirmation modal
  const resetDialog = document.getElementById("reset-demo-dialog");
  document.getElementById("open-reset-demo-btn").addEventListener("click", function () {
    resetDialog.showModal();
  });

  document.getElementById("reset-cancel-btn").addEventListener("click", function () {
    resetDialog.close();
  });

  document.getElementById("reset-confirm-btn").addEventListener("click", function () {
    resetDialog.close();
    resetDemoData();
  });

  resetDialog.addEventListener("click", function (event) {
    if (event.target === resetDialog) {
      resetDialog.close();
    }
  });

  // Periodic background check so live open sessions update when a deadline passes
  setInterval(function () {
    const changed = updateExpiredListings();
    if (changed) {
      renderAll();
    }
  }, 15000);
}

// Initialize application when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  loadData();
  setupEventListeners();
  renderAll();
  switchView("overview");
});
