import fs from 'fs';
import path from 'path';

const docsToCheck = ['DESIGN.md', 'TESTING.md'];
const fileLineRegex = /`([a-zA-Z0-9_\-./\\]+\.[a-zA-Z0-9]+):(\d+)`/g;

let errors = 0;
let totalChecked = 0;

for (const docName of docsToCheck) {
  const docPath = path.resolve(docName);
  if (!fs.existsSync(docPath)) {
    console.error(`${docName} not found.`);
    process.exit(1);
  }

  const content = fs.readFileSync(docPath, 'utf8');
  let docChecked = 0;
  let match;
  while ((match = fileLineRegex.exec(content)) !== null) {
    const filePath = match[1];
    const lineNumber = parseInt(match[2], 10);
    totalChecked++;
    docChecked++;

    const resolved = path.resolve(filePath);
    if (!fs.existsSync(resolved)) {
      console.error(`❌ [${docName}] File not found: ${filePath}`);
      errors++;
      continue;
    }

    const lines = fs.readFileSync(resolved, 'utf8').split('\n');
    if (lineNumber < 1 || lineNumber > lines.length) {
      console.error(`❌ [${docName}] Line ${lineNumber} out of bounds in ${filePath} (total lines: ${lines.length})`);
      errors++;
    }
  }
  console.log(`✅ Checked ${docChecked} file:line references in ${docName}.`);
}

if (errors > 0) {
  console.error(`Failed: ${errors} file:line references were invalid.`);
  process.exit(1);
}

console.log(`✅ All ${totalChecked} file:line references across ${docsToCheck.join(' and ')} verified successfully.`);
process.exit(0);
