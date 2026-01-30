// ==UserScript==
// @name         Check test 2 (refactor)
// @namespace    http://tampermonkey.net/
// @version      0.2
// @description  Getting past DVLA incompetency :-)
// @match        https://driverpracticaltest.dvsa.gov.uk/manage*
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const CURRENT_TEST_DATE = new Date("2024-02-02");
  const TESTS_BEFORE = new Date("2024-02-02");

  const alertSound = new Audio("data:audio/mp3;base64, //uQxAAAAAAAAAAAAAAAAAAAAAA...");

  const backUrl = "https://driverpracticaltest.dvsa.gov.uk/manage?execution=e1s1";

  const randomIntBetween = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const log = (msg) => {
    const ts = new Date().toLocaleString();
    console.log(`${ts}: ${msg}`);
  };

  const goBack = () => {
    document.location.href = backUrl;
  };

  const alertAfter50Min = () => {
    alert("50 minutes have passed. Please check the script's status.");
  };
  setTimeout(alertAfter50Min, 3_000_000);

  console.log("Tampermonkey script is running...");

  const title = document.title || "";
  const interval = randomIntBetween(60_000, 180_000);

  if (!title) {
    setTimeout(goBack, 3_000);
    return;
  }

  if (title.includes("Booking details")) {
    log("selecting 'change driving test booking'");
    const changeButton = document.getElementById("date-time-change");
    if (changeButton) changeButton.click();
    return;
  }

  if (title.includes("Test date - Change")) {
    log("selecting 'earliest date possible'");
    const earliest = document.getElementById("test-choice-earliest");
    if (earliest) earliest.checked = true;

    const submit = document.getElementById("driving-licence-submit");
    if (submit) submit.click();
    return;
  }

  if (title.includes("test times available")) {
    log("checking available driving test dates...");

    const link = document.querySelector(
      ".BookingCalendar-date--bookable > div > a"
    );

    if (!link) {
      log("no bookable date element found; sleeping then retrying");
      log(`sleeping for ${interval / 1000}s`);
      setTimeout(goBack, interval);
      return;
    }

    const dateStr = link.getAttribute("data-date");
    if (!dateStr) {
      log("bookable element missing data-date; sleeping then retrying");
      log(`sleeping for ${interval / 1000}s`);
      setTimeout(goBack, interval);
      return;
    }

    const available = new Date(dateStr);
    log(`date of booking available: ${available.toISOString().slice(0, 10)}`);

    if (available.getTime() === CURRENT_TEST_DATE.getTime()) {
      log("available booking is the same as your current booking");
      log(`sleeping for ${interval / 1000}s`);
      setTimeout(goBack, interval);
      return;
    }

    if (available.getTime() >= TESTS_BEFORE.getTime()) {
      log("still too long away");
      log(`sleeping for ${interval / 1000}s`);
      setTimeout(goBack, interval);
      return;
    }

    log("change detected!!!");
    alertSound.play();
    alertSound.play();
    alertSound.play();
    return;
  }
})();
