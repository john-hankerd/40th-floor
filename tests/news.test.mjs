import { readFile } from "node:fs/promises";
import { firstSentence, validateBriefing } from "../news/schema.mjs";

const sample = JSON.parse(await readFile(new URL("../news/sample.json", import.meta.url), "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const good = validateBriefing(sample);
assert(good.ok, `sample.json should validate: ${good.errors?.join("; ")}`);
assert(good.briefing.sections.national.length === 5, "sample should include 5 national stories");
assert(good.briefing.sections.business.length >= 1, "sample should include business placeholders");
assert(good.briefing.sections.sports.length >= 1, "sample should include sports placeholders");
assert(good.briefing.sections.science_tech.length >= 1, "sample should include science placeholders");

const legacy = structuredClone(sample);
delete legacy.sections.business;
const legacyOk = validateBriefing(legacy);
assert(legacyOk.ok, "briefings without business should still validate");
assert(legacyOk.briefing.sections.business.length === 0, "missing business should become an empty list");
assert(
  good.briefing.sections.national[0].summary_first_sentence.startsWith("A winter storm"),
  "first national story should keep its first sentence"
);

assert(firstSentence("Hello world. Next.") === "Hello world.", "firstSentence should stop at the first period");

const missing = validateBriefing({ updated_at: "nope", sections: {} });
assert(!missing.ok, "invalid briefing should fail");

const tooManySources = structuredClone(sample);
tooManySources.sections.national[0].sources.push({ label: "Extra", url: "https://example.com" });
assert(!validateBriefing(tooManySources).ok, "more than 2 sources should fail");

console.log("news schema tests passed");
