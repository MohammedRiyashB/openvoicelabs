// OpenVoiceLabs Firebase web app initialization.
// Firebase web config values are public identifiers; never put service-account keys here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAnalytics, isSupported, logEvent } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDFLkGWwFyk6W3ftV2Ga1WBlxS-ae0sNQ8",
  authDomain: "openvoicelabs.firebaseapp.com",
  projectId: "openvoicelabs",
  storageBucket: "openvoicelabs.firebasestorage.app",
  messagingSenderId: "945372586818",
  appId: "1:945372586818:web:cba981bacb9e53063b5edb",
  measurementId: "G-W3XHCFYR75"
};

const app = initializeApp(firebaseConfig);
window.openVoiceLabsFirebase = app;

isSupported()
  .then((supported) => {
    if (!supported) return;
    const analytics = getAnalytics(app);
    window.openVoiceLabsAnalytics = analytics;
    logEvent(analytics, "page_view", {
      page_path: window.location.pathname + window.location.hash,
      page_title: document.title
    });
    window.addEventListener("hashchange", () => {
      logEvent(analytics, "page_view", {
        page_path: window.location.pathname + window.location.hash,
        page_title: document.title
      });
    });
  })
  .catch((error) => {
    console.warn("Firebase Analytics is unavailable in this browser.", error);
  });
