"use strict";

// Small shared script for the Just Sneaks starter pages.
// The shop script (size selection, inventory and cart) comes in the Build stage.
(() => {
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
