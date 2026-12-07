// Usage: node tools/validate-lessons.ts [lessons-dir]
// Exits 1 if any lesson has an error. Warnings are printed but don't fail.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { checkLesson, type LessonFile } from "./lesson-checks.ts";

const dir = process.argv[2] ?? "content/lessons";

let errors = 0;
let warnings = 0;
const files: LessonFile[] = [];

// 1. Read every .json file in the folder
for (const fileName of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    try {
        files.push({ fileName, lesson: JSON.parse(readFileSync(join(dir, fileName), "utf8")) });
    } catch (e) {
        console.log(`ERROR    ${fileName}  could not be read as JSON: ${(e as Error).message}`);
        errors++;
    }
}

// 2. Collect all lesson ids (for the prerequisites rule)
const ctx = { knownLessonIds: new Set(files.map((f) => f.lesson.id)) };

// 3. Check each lesson and print what was found
for (const file of files) {
    const problems = checkLesson(file, ctx);
    if (problems.length === 0) {
        console.log(`ok       ${file.fileName}`);
        continue;
    }
    for (const p of problems) {
        const label = p.severity === "error" ? "ERROR  " : "warning";
        console.log(`${label}  ${file.fileName}  ${p.where}: ${p.message}  [${p.rule}]`);
        if (p.severity === "error") errors++;
        else warnings++;
    }
}

// 4. Summary + exit code (1 = CI fails)
console.log(`\n${files.length} lesson(s), ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors > 0 ? 1 : 0);
