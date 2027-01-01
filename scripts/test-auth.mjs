// Unit checks for password hashing, session tokens and validation helpers.
// No database needed: _lib only connects when getSql()/requireDb() is called.
import assert from "node:assert";
import {
  hashPassword, verifyPassword, newSessionToken, hashToken,
  validUsername, validPassword, validAge, validLessonId, LESSON_ORDER
} from "../api/_lib.js";

const hash = await hashPassword("correct horse battery");
assert.ok(hash.startsWith("scrypt$"), "hash format");
assert.ok(!hash.includes("correct"), "hash must not contain the password");
assert.equal(await verifyPassword("correct horse battery", hash), true, "right password verifies");
assert.equal(await verifyPassword("wrong password", hash), false, "wrong password rejected");
const hash2 = await hashPassword("correct horse battery");
assert.notEqual(hash, hash2, "random salt per hash");

const token = newSessionToken();
assert.ok(token.length >= 40, "session token length");
assert.notEqual(hashToken(token), token, "only the token hash is stored");
assert.equal(hashToken(token), hashToken(token), "token hash is deterministic");

assert.equal(validUsername("ahmed_11"), true);
assert.equal(validUsername("أحمد"), false);
assert.equal(validUsername("a b"), false);
assert.equal(validPassword("1234567"), false);
assert.equal(validPassword("12345678"), true);
assert.equal(validAge(11), true);
assert.equal(validAge(3), false);
assert.equal(validLessonId("t1-l19"), true);
assert.equal(validLessonId("t1-l20"), false);
assert.equal(validLessonId("t4-l08"), true);
assert.equal(validLessonId("x"), false);
assert.equal(LESSON_ORDER.length, 50, "50 lessons in order");
assert.equal(new Set(LESSON_ORDER).size, 50, "lesson ids unique");

console.log("✓ auth helpers: scrypt hashing, session tokens, validation, 50 lesson ids");
