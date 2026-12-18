/* ─────────────────────────────────────────────────────────────
   2026 BILLBOARD KOREA NIGHT : COUNTDOWN — page configuration
   Edit this file only; no build step is needed.

   formEndpoint : where an RSVP is POSTed.
                  "" (empty) = RSVP works as a preview only and tells
                  the guest their info was NOT submitted.
                  Examples:
                    Formspree      "https://formspree.io/f/xxxxxxxx"       (formMode: "form")
                    Google Apps Script "https://script.google.com/macros/s/AKfy.../exec" (formMode: "no-cors")
                    FormSubmit     "https://formsubmit.co/ajax/you@example.com" (formMode: "json")
   formMode     : "json"    JSON body, response readable              (default)
                  "form"    application/x-www-form-urlencoded, response readable
                  "no-cors" urlencoded, fire-and-forget (Apps Script / Tally webhook)
   ───────────────────────────────────────────────────────────── */
window.INVITE_CONFIG = {
  eventStart: "2026-12-31T19:00:00+09:00",
  formEndpoint: "https://script.google.com/macros/s/AKfycbwFl0wUPHaq9nNbHwGbOy2QDVJOA-wnQ9OQPGM7FcXvTH3T6pfvQrJnp9yDjcIfCVw_/exec",
  formMode: "no-cors"
};
