import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routePathFor } from "../src/app-routes.js";
import { installPlatform } from "../src/install.js";

test("installation launches the five-activity home under both deployment paths", () => {
  const manifest = JSON.parse(readFileSync(new URL("../public/site.webmanifest", import.meta.url)));
  for (const base of ["/", "/flags/"]) {
    const url = new URL("site.webmanifest", "https://example.org" + base);
    for (const key of ["scope", "start_url", "id"]) {
      assert.equal(new URL(manifest[key], url).pathname, base);
    }
    assert.equal(routePathFor("home", base), base);
  }
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(({ sizes }) => sizes === `${size}x${size}`);
    const file = readFileSync(new URL("../public/" + icon.src, import.meta.url));
    assert.equal(file.readUInt32BE(16), size);
    assert.equal(file.readUInt32BE(20), size);
  }
});

test("install help follows the browser, including Chrome on Samsung phones and iPad desktop mode", () => {
  assert.equal(installPlatform("Linux Android 14 SM-S921 SamsungBrowser/27.0 Chrome/125"), "samsung");
  assert.equal(installPlatform("Linux Android 14 SM-S921 Chrome/125"), "android");
  assert.equal(installPlatform("iPhone Safari"), "ios");
  assert.equal(installPlatform("Macintosh Safari", 5), "ios");
  assert.equal(installPlatform("Macintosh Safari", 0), "desktop");
});
