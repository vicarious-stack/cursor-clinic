import { deriveReplay, type ReplayBranch } from "./replay.js";
import { projectAccount, transactionUrl, type Operation, type SampleId } from "./sample.js";
import type { SourceResult } from "./source.js";

const entities: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
};
const h = (text: string): string => text.replace(/[&<>"']/g, (mark) => entities[mark]);
const code = (text: string): string => "<code>" + h(text) + "</code>";
const link = (href: string, text: string): string => '<a href="' + h(href) + '">' + h(text) + "</a>";

function table(caption: string, rows: ReadonlyArray<{
  operation: Operation; marker: string
}>): string {
  const body = rows.map(({ operation, marker }) => {
    const rowId = operation.id;
    const transaction = link(transactionUrl(operation.transaction_hash), "Source transaction for " + rowId);
    return '<tr data-operation="' + h(rowId) + '"><th scope="row">' + code(rowId) +
      "</th><td>" + h(operation.type) + "</td><td>" + transaction +
      (marker ? '<span class="marker">' + h(marker) + "</span>" : "") + "</td></tr>";
  }).join("");
  return "<table><caption>" + h(caption) + "</caption><thead><tr>" +
    '<th scope="col">Operation ID</th><th scope="col">Type</th><th scope="col">Source and status</th>' +
    "</tr></thead><tbody>" + body + "</tbody></table>";
}

function branch(title: string, resume: ReplayBranch, publicId: string): string {
  return '<article id="' + publicId + '"><h3>' + h(title) + "</h3><p>Saved after " +
    (publicId === "older" ? "row 2" : "row 3") + ": " + code(resume.cursor) + "</p>" +
    table(title + " returned operations", resume.rows.map(({ operation, repeated, first, initialRow }) => ({
      operation,
      marker: repeated ? "Repeated · row " + initialRow :
        first && publicId === "last-completed" && initialRow !== null ? "Starts at row " + initialRow :
        first ? "First result" : ""
    }))) + "</article>";
}

function status(source: SourceResult): string {
  const label = source.mode === "live" ? "Live Testnet responses" : "Captured Testnet responses";
  const reason = source.mode === "captured" ? source.fallbackReason : undefined;
  return '<p class="provenance">' + label + "</p>" +
    (reason ? '<p id="fallback-reason">' +
    (reason === "sample-mismatch" ? "Live Testnet did not match this fixed sample." :
      "Live Testnet could not be read within this attempt.") +
    " Showing the complete captured sample.</p>" : "");
}

function address(sample: SampleId, extra: string): string {
  const query = [extra, sample === "third-party" ? "sample=third-party" : ""].filter(Boolean).join("&");
  return query ? "/?" + query : "/";
}

function sampleNote(sample: SampleId): string {
  if (sample === "project") {
    return '<p id="sample-note">These are Manage Data operations this project signed with its own Testnet burner, ' +
      link("https://stellar.expert/explorer/testnet/account/" + projectAccount, "account " + projectAccount.slice(0, 4) +
        "…" + projectAccount.slice(-4)) + ". " +
      link("/?sample=third-party", "View the third-party ledger sample") + "</p>";
  }
  return '<p id="sample-note"><strong>Third-party sample.</strong> Other people signed these operations on public ' +
    "Testnet; this project did not create them. " + link("/", "Back to the project sample") + "</p>";
}

export function renderPage(source: SourceResult, showReplay: boolean): string {
  const model = deriveReplay(source.cohort);
  const initial = table("Initial window", model.initial.records.map((operation, index) => ({
    operation, marker: index === model.stopAfter - 1 ? "Simulated stop after row 3" : ""
  })));
  const initialLink = link(model.initial.url, "Initial Horizon request");
  const panel = showReplay ? '<section id="comparison" tabindex="-1" aria-labelledby="comparison-title">' +
    '<h2 id="comparison-title">Compare the two resumes</h2>' + status(source) +
    '<p class="result" id="result-summary">The older save returns ' + code(model.older.firstId) +
    " again. The last-completed save starts with " + code(model.lastCompleted.firstId) + ".</p>" +
    '<p class="sources">' + initialLink + " · " +
    link(model.older.page.url, "Older-resume Horizon request") + " · " +
    link(model.lastCompleted.page.url, "Last-completed-resume Horizon request") + "</p>" +
    '<div class="branches">' + branch("Older save", model.older, "older") +
    branch("Last-completed save", model.lastCompleted, "last-completed") + "</div>" +
    '<p class="actions">' + link(address(source.sample, "view=replay&source=live") + "#comparison", "Try live Testnet") +
    " · " + link(address(source.sample, ""), "Reset exercise") + "</p></section>" : "";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Cursor Clinic</title><link rel="stylesheet" href="/clinic.css"></head><body><main>' +
    '<header><p class="eyebrow">STELLAR TESTNET · ' +
    (source.sample === "project" ? "PROJECT ACCOUNT" : "LEDGER 6389159 · THIRD-PARTY SAMPLE") +
    '</p><h1>Cursor Clinic</h1>' +
    '<p>See which operation is read again after a simulated restart.</p>' +
    sampleNote(source.sample) + (showReplay ? "" : status(source)) + "</header>" +
    '<section aria-labelledby="initial-title"><h2 id="initial-title">Before the restart</h2>' +
    '<p><strong>Simulated reader stopped after row 3.</strong> The operations are from a fixed Testnet sample.</p>' +
    '<dl class="cursors"><div><dt>Older save · after row 2</dt><dd>' + code(model.older.cursor) +
    '</dd></div><div><dt>Last-completed save · after row 3</dt><dd>' + code(model.lastCompleted.cursor) +
    '</dd></div></dl><form method="get" action="/#comparison">' +
    '<input type="hidden" name="view" value="replay">' +
    (source.sample === "third-party" ? '<input type="hidden" name="sample" value="third-party">' : "") +
    '<button type="submit">Resume both</button></form>' +
    initial + "<p>" + initialLink + "</p></section>" + panel +
    "<footer><p>Reader behavior was simulated. These responses are not a full ledger inventory or a reliability guarantee.</p></footer>" +
    "</main></body></html>";
}
