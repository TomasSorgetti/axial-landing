import { describe, expect, it } from "vitest";
import { getPlatform } from "../src/utils/platform";

const webkit = "AppleWebKit/537.36 (KHTML, like Gecko)";
const apple = "AppleWebKit/605.1.15 (KHTML, like Gecko)";
const desktopSafari = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${apple} Version/17.5 Safari/605.1.15`;

describe("getPlatform", () => {
  it.each([
    [
      "Chrome on Windows",
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${webkit} Chrome/131.0.0.0 Safari/537.36`,
      0,
      "windows",
    ],
    [
      "Firefox on a Windows touch screen",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
      10,
      "windows",
    ],
    [
      "Chrome on an Android phone",
      `Mozilla/5.0 (Linux; Android 10; K) ${webkit} Chrome/131.0.0.0 Mobile Safari/537.36`,
      5,
      "mobile",
    ],
    [
      "Firefox on Android",
      "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
      5,
      "mobile",
    ],
    [
      "an iPhone",
      `Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) ${apple} Version/17.5 Mobile/15E148 Safari/604.1`,
      5,
      "mobile",
    ],
    [
      "an iPad",
      `Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) ${apple} Version/17.5 Mobile/15E148 Safari/604.1`,
      5,
      "mobile",
    ],
    ["an iPad that says it is a Mac", desktopSafari, 5, "mobile"],
    ["a Mac", desktopSafari, 0, "mac"],
    ["a Mac with one touch point", desktopSafari, 1, "mac"],
    [
      "Chrome on Linux",
      `Mozilla/5.0 (X11; Linux x86_64) ${webkit} Chrome/131.0.0.0 Safari/537.36`,
      0,
      "linux",
    ],
    [
      "Firefox on Ubuntu",
      "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
      0,
      "linux",
    ],
    [
      "ChromeOS",
      `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${webkit} Chrome/131.0.0.0 Safari/537.36`,
      0,
      null,
    ],
    ["a command line client", "curl/8.9.1", 0, null],
    ["an empty user agent", "", 0, null],
  ])("detects %s", (_, userAgent, maxTouchPoints, expected) => {
    expect(getPlatform(userAgent, maxTouchPoints)).toBe(expected);
  });
});
