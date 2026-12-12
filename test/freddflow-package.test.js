import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8').replace(/^\uFEFF/, '');
const csvRows = (relative) => read(relative).trim().split(/\r?\n/).map((line) => line.split(','));

test('FreddFlow includes the required import datasets and expected sample records', () => {
  const tasks = csvRows('products/freddflow/v1.0/Tasks.csv');
  const projects = csvRows('products/freddflow/v1.0/Projects.csv');
  const goals = csvRows('products/freddflow/v1.0/Goals.csv');

  assert.deepEqual(tasks[0], ['Task ID','Task','Project ID','Status','Priority','Due Date','Est. Hours','Next Action / Notes','Category']);
  assert.equal(tasks.length, 11);
  assert.deepEqual(projects[0], ['Project ID','Project','Desired Outcome','Status','Start Date','Target Date','Next Milestone','Owner']);
  assert.equal(projects.length, 5);
  assert.deepEqual(goals[0], ['Goal ID','Goal','Measure of Completion','Target Date','Project ID','Next Step','Status']);
  assert.equal(goals.length, 5);
});

test('FreddFlow documentation discloses product limits and Notion import status', () => {
  const readme = read('products/freddflow/v1.0/README.md');
  const notion = read('products/freddflow/v1.0/Notion-Setup-Guide.md');
  const quickStart = read('products/freddflow/v1.0/Quick-Start.md');
  const licence = read('products/freddflow/v1.0/License.txt');
  const builder = read('scripts/build-freddflow.py');

  assert.match(readme, /calendar sync/i);
  assert.match(readme, /python -m pip install -r products\/freddflow\/v1\.0\/requirements\.txt/);
  assert.match(readme, /python scripts\/build-freddflow\.py/);
  assert.match(readme, /not a published Notion template URL/i);
  assert.match(notion, /Project ID: \*\*Text\*\*/);
  assert.match(notion, /Priority.*\*\*High, Medium, Low\*\*/);
  assert.match(notion, /sort by Due Date ascending and Priority descending/i);
  assert.match(quickStart, /1,048,576/);
  assert.match(builder, /B2:B\{MAX_DATA_ROW\}/);
  assert.match(builder, /D2:D\{MAX_DATA_ROW\}/);
  assert.match(quickStart, /does not sync calendars/i);
  assert.match(licence, /proposed/i);
});
