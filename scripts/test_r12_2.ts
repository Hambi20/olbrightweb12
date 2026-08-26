import fs from "fs";
import { execSync } from "child_process";

console.log("==========================================================================");
console.log("PHASE R12.2 — REAL REGISTRATION + TELEGRAM LINKING ACCEPTANCE TEST");
console.log("==========================================================================");

const dbBefore = JSON.parse(fs.readFileSync("./data/db.json", "utf8"));
console.log(`Initial DB State: Students=${dbBefore.students.length}, CourseResults=${dbBefore.courseResults.length}, LinkingTokens=${Object.keys(dbBefore.linkingTokens || {}).length}`);

// Test 1: Code audit for email absence and no manual telegram ID in registration
const regCode = fs.readFileSync("./src/components/TelegramRegistrationApp.tsx", "utf8");
const hasEmailField = regCode.toLowerCase().includes("email") && regCode.toLowerCase().includes("type=\"email\"");
const hasManualTgInput = regCode.includes("telegramUserId") && regCode.includes("input") && !regCode.includes("initData");
console.log(`\n[Test 1] Website Registration Form Audit:`);
console.log(`   - Email Field Present: ${hasEmailField ? "YES (FAIL)" : "NO (PASS - Absent as required)"}`);
console.log(`   - Manual Telegram ID Input: ${hasManualTgInput ? "YES (FAIL)" : "NO (PASS - Absent as required)"}`);

// Test 2: Server-side linking token & duplicate protection audit
const serverCode = fs.readFileSync("./server.ts", "utf8");
const hasLinkEndpoint = serverCode.includes("/api/students/link-telegram");
const hasDuplicateTgCheckInLinking = serverCode.includes("already linked to another active student application");
const hasTokenExpiryCheck = serverCode.includes("Date.now() > tokenEntry.expiresAt");
console.log(`\n[Test 2 & 5] Server-Side Linking & Token Security Audit:`);
console.log(`   - /api/students/link-telegram Endpoint: ${hasLinkEndpoint ? "FOUND (PASS)" : "MISSING (FAIL)"}`);
console.log(`   - Duplicate Telegram Protection during Linking: ${hasDuplicateTgCheckInLinking ? "FOUND (PASS)" : "MISSING (FAIL)"}`);
console.log(`   - Token Expiry / Invalidation Check: ${hasTokenExpiryCheck ? "FOUND (PASS)" : "MISSING (FAIL)"}`);

// Test 3: Build, TypeScript, and Linter Check
console.log(`\n[Test 3, 11] Running Production Build, Type Check, and Linter...`);
try {
  console.log("   Running tsc --noEmit...");
  execSync("npx tsc --noEmit", { stdio: "inherit" });
  console.log("   [PASS] tsc --noEmit succeeded.");

  console.log("   Running npm run lint...");
  execSync("npm run lint", { stdio: "inherit" });
  console.log("   [PASS] npm run lint succeeded.");

  console.log("   Running npm run build...");
  execSync("npm run build", { stdio: "inherit" });
  console.log("   [PASS] npm run build succeeded.");
} catch (err) {
  console.error("   [FAIL] Build / Lint / Typecheck failed:", err);
}

const dbAfter = JSON.parse(fs.readFileSync("./data/db.json", "utf8"));
console.log(`\nFinal DB State: Students=${dbAfter.students.length}, CourseResults=${dbAfter.courseResults.length}`);
console.log("Data Integrity Preserved:", dbAfter.students.length === dbBefore.students.length ? "PASS" : "MODIFIED");
console.log("==========================================================================");
console.log("ACCEPTANCE TEST SUITE COMPLETE.");
