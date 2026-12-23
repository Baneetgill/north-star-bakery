/* North Star Bakery — client-side product preferences and form validation. */
"use strict";

const PRODUCTS = [
  { id: "bread", label: "Breads" },
  { id: "pastry", label: "Pastries and cookies" },
  { id: "cake", label: "Cakes" }
];
const CATEGORIES = ["all", ...PRODUCTS.map(product => product.id)];
const STORAGE_KEYS = {
  favorites: "northStarBakery.favorites",
  category: "northStarBakery.category"
};

function readPreference(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function writePreference(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function loadFavorites() {
  const saved = readPreference(STORAGE_KEYS.favorites, []);
  if (!Array.isArray(saved)) return [];
  return [...new Set(saved.filter(id => PRODUCTS.some(product => product.id === id)))];
}

function loadCategory() {
  const saved = readPreference(STORAGE_KEYS.category, "all");
  return CATEGORIES.includes(saved) ? saved : "all";
}

function favoriteLabels(ids) {
  return PRODUCTS.filter(product => ids.includes(product.id)).map(product => product.label);
}

function initProducts() {
  const tools = document.getElementById("product-tools");
  if (!tools) return;
  const filter = document.getElementById("category-filter");
  const summary = document.getElementById("favorites-summary");
  const storageStatus = document.getElementById("storage-status");
  const preorderLink = document.getElementById("favorites-preorder");
  const cards = document.querySelectorAll("[data-product]");
  const buttons = document.querySelectorAll("[data-favorite]");
  const state = { favorites: loadFavorites(), category: loadCategory() };

  function renderProducts() {
    filter.value = state.category;
    cards.forEach(card => {
      card.hidden = state.category !== "all" && card.dataset.product !== state.category;
    });
    buttons.forEach(button => {
      const product = PRODUCTS.find(item => item.id === button.dataset.favorite);
      const saved = state.favorites.includes(product.id);
      button.hidden = false;
      button.setAttribute("aria-pressed", String(saved));
      button.textContent = saved ? "Remove " + product.label : "Save " + product.label;
    });
    const labels = favoriteLabels(state.favorites);
    summary.textContent = labels.length
      ? labels.length + " saved: " + labels.join(", ")
      : "No favorites saved yet.";
    preorderLink.hidden = labels.length === 0;
  }

  function saveAndRender(key, value) {
    const saved = writePreference(key, value);
    storageStatus.textContent = saved
      ? "Preference saved in this browser."
      : "Browser storage is unavailable. This choice may not persist.";
    renderProducts();
  }

  filter.addEventListener("change", () => {
    state.category = CATEGORIES.includes(filter.value) ? filter.value : "all";
    saveAndRender(STORAGE_KEYS.category, state.category);
  });
  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.favorite;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter(savedId => savedId !== id);
      } else {
        state.favorites.push(id);
      }
      saveAndRender(STORAGE_KEYS.favorites, state.favorites);
    });
  });
  renderProducts();
  if (state.category !== "all" || state.favorites.length) {
    storageStatus.textContent = "Saved preferences restored from this browser.";
  }
  tools.hidden = false;
}

function todayDate() {
  const date = new Date();
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

function validateRequest(values, today = todayDate()) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Enter your full name.";
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }
  if (!["preorder", "question"].includes(values.request)) {
    errors.request = "Choose a request type.";
  }
  if (values.request === "preorder" && !values.pickup) {
    errors.pickup = "Choose a pickup date for your preorder.";
  } else if (values.pickup && values.pickup < today) {
    errors.pickup = "Choose today or a future pickup date.";
  }
  if (values.details.trim().length < 10) {
    errors.details = "Enter at least 10 characters describing your request.";
  }
  return errors;
}

function initRequestForm() {
  const form = document.getElementById("request-form");
  if (!form) return;
  const fieldNames = ["name", "email", "request", "pickup", "details"];
  const fields = Object.fromEntries(fieldNames.map(name => [name, document.getElementById(name)]));
  const status = document.getElementById("form-status");
  const prefill = document.getElementById("prefill-message");
  form.noValidate = true; // Custom validation provides consistent field-specific feedback.
  fields.pickup.min = todayDate();

  if (new URLSearchParams(window.location.search).get("favorites") === "1") {
    const labels = favoriteLabels(loadFavorites());
    if (labels.length && !fields.details.value.trim()) {
      fields.request.value = "preorder";
      fields.details.value = "I am interested in: " + labels.join(", ") + ".";
      prefill.textContent = "Your saved favorites were added to the request. You can edit the details.";
      prefill.hidden = false;
    }
  }

  function getValues() {
    return Object.fromEntries(fieldNames.map(name => [name, fields[name].value]));
  }

  function showFieldError(name, message) {
    document.getElementById(name + "-error").textContent = message || "";
    if (message) fields[name].setAttribute("aria-invalid", "true");
    else fields[name].removeAttribute("aria-invalid");
  }

  function updatePickupRequirement() {
    fields.pickup.required = fields.request.value === "preorder";
  }

  fieldNames.forEach(name => {
    const field = fields[name];
    field.addEventListener("input", () => {
      status.hidden = true;
      if (name === "request") updatePickupRequirement();
      const errors = validateRequest(getValues());
      if (field.hasAttribute("aria-invalid")) showFieldError(name, errors[name]);
      if (name === "request" && fields.pickup.hasAttribute("aria-invalid")) {
        showFieldError("pickup", errors.pickup);
      }
    });
  });
  updatePickupRequirement();

  form.addEventListener("submit", event => {
    event.preventDefault(); // The class project has no order-processing backend.
    updatePickupRequirement();
    const errors = validateRequest(getValues());
    fieldNames.forEach(name => showFieldError(name, errors[name]));
    const firstInvalid = fieldNames.find(name => errors[name]);
    status.hidden = false;
    status.className = "form-status " + (firstInvalid ? "error" : "success");
    if (firstInvalid) {
      status.textContent = "Please correct the highlighted fields before submitting.";
      fields[firstInvalid].focus();
    } else {
      status.textContent = "Your request passed validation. This is a demo; no order or message was sent.";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initProducts();
  initRequestForm();
});
