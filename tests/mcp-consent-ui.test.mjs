import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../mcp-test-site/index.html", import.meta.url), "utf8");

test("MCP consent UI renders the exact requested scopes and access restrictions", () => {
  assert.match(html, /id="requested-scope"/);
  assert.match(html, /id="requested-access"/);
  assert.match(html, /id="requested-restrictions"/);
  assert.match(html, /d\?\.scope/);
  assert.match(html, /d\.data_access/);
  assert.match(html, /d\.restrictions/);
});

test("MCP consent approval requires an explicit acknowledgement", () => {
  assert.match(html, /id="consent-ack"/);
  assert.match(html, /consent-ack/);
  assert.match(html, /approve.*disabled|disabled.*approve/s);
});

test("the consent page does not claim every authorization is read-only", () => {
  assert.doesNotMatch(html, /Yalnızca kendi vardiya kayıtların ve vardiya ayarların okunabilir\. Kayıt ekleme, değiştirme veya silme izni verilmez\./);
});
