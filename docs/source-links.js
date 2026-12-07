"use strict";

// A citation can point into either the main index or the supporting records.
function revealCitation() {
  const record = document.getElementById(location.hash.slice(1));
  if (!record || !record.matches("details.source-row")) return;
  for (
    let section = record;
    section;
    section = section.parentElement?.closest("details")
  ) {
    section.open = true;
  }
  record.scrollIntoView({ block: "start" });
}

window.addEventListener("hashchange", revealCitation);
revealCitation();
