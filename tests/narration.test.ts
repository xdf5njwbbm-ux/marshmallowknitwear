import assert from "node:assert/strict";
import { test } from "node:test";
import { toSpeech } from "../src/narration/speech.ts";

// The narrator reads the page's own words; toSpeech only rewrites shorthand the way a presenter would say it.

test("measurements are read out in full", () => {
  assert.equal(toSpeech('42"W x 76"D x 31"H'), "42 inches wide by 76 inches deep by 31 inches high");
  assert.equal(toSpeech('Overall size: 60" W x 28" D x 31" H'), "Overall size: 60 inches wide by 28 inches deep by 31 inches high");
  assert.equal(toSpeech('A 12" leaf'), "A 12-inch leaf");
  assert.equal(toSpeech('Holds most 72" TVs'), "Holds most 72-inch TVs");
  assert.equal(toSpeech("Weight: 129 lbs"), "Weight: 129 pounds");
  assert.equal(toSpeech('Queen: 60" x 80"'), "Queen: 60 inches by 80 inches");
  assert.equal(toSpeech("Queen: 60 x 80"), "Queen: 60 by 80");
});

test("abbreviations and symbols are spoken naturally", () => {
  assert.equal(toSpeech("Pine solids w/ white oak tops"), "Pine solids with white oak tops");
  assert.equal(toSpeech("Rest & relax"), "Rest and relax");
  assert.equal(toSpeech("Dresser vs. chest"), "Dresser versus chest");
  assert.equal(toSpeech("Item 417 · Allyson Park"), "Item 417, Allyson Park");
  assert.equal(toSpeech("Turns 270°"), "Turns 270 degrees");
});

test("formatting marks and extra spaces are dropped, words are kept", () => {
  assert.equal(toSpeech("**Lead with seating.**   The set  comes with 4 chairs"), "Lead with seating. The set comes with 4 chairs");
  assert.equal(toSpeech("Left-arm facing (LAF) means the arm is on your left."), "Left-arm facing (LAF) means the arm is on your left.");
});
