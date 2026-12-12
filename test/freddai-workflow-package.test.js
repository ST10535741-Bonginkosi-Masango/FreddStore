import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflows = JSON.parse(readFileSync(
  new URL("../products/freddai/v1.0/Workflow-Library.json", import.meta.url),
  "utf8"
));

test("FreddAI package has the 20 specified workflows across all four categories", () => {
  assert.equal(workflows.length, 20);
  assert.equal(new Set(workflows.map(({ id }) => id)).size, 20);
  assert.deepEqual(
    Object.fromEntries(
      ["Productivity", "Small business", "Study and learning", "Content and creativity"]
        .map((category) => [category, workflows.filter((item) => item.category === category).length])
    ),
    {
      Productivity: 5,
      "Small business": 5,
      "Study and learning": 5,
      "Content and creativity": 5,
    }
  );
});

test("every workflow includes safe inputs, a usable instruction, examples and QA", () => {
  const required = [
    "title", "problem", "bestFor", "inputs", "privacyWarning", "instruction",
    "exampleInput", "exampleOutput", "verification", "failureCorrection",
    "platformTesting",
  ];

  for (const workflow of workflows) {
    for (const key of required) {
      assert.ok(workflow[key], `${workflow.id} is missing ${key}`);
    }
    assert.ok(workflow.instruction.length >= 100, `${workflow.id} instruction is too short`);
    assert.ok(workflow.verification.length >= 2, `${workflow.id} needs verification checks`);
    assert.equal(workflow.platformTesting.status, "not-run");
    assert.equal(workflow.platformTesting.testedAt, null);
  }
});

test("FA-03 example reconciles the weekly capacity arithmetic", () => {
  const workflow = workflows.find(({ id }) => id === "FA-03");
  assert.ok(workflow);
  assert.match(workflow.exampleOutput, /Eight hours remain unallocated/);
});
