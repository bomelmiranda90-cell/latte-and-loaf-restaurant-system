/* Copy to shared/config.js on the private test project. Never commit secrets.
   Use the tested backend host name/IP if frontend is hosted on another machine. */
const TEAM_HOST = window.location.hostname || "localhost";
window.LATTE_CONFIG = Object.freeze({
  API_BASE: "http://" + TEAM_HOST + ":8000",
  FILES_BASE: "http://" + TEAM_HOST + ":8080",
  COMPANY: "Latte & Loaf",
  CUSTOMER: "Walk-in Customer",
  PRICE_LIST: "Standard Selling",
  PAYMENT_FIELD: "payment_status",
  KITCHEN_FIELD: "kitchen_status",
  POLL_MS: 4000
});
