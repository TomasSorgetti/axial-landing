export type Platform = "windows" | "linux" | "mac" | "mobile" | null;

export function getPlatform(
  userAgent: string,
  maxTouchPoints: number,
): Platform {
  // Mobile goes first: Android also says Linux
  if (/Android|iPhone|iPad/.test(userAgent)) return "mobile";
  // An iPad can present itself as a Mac
  if (userAgent.includes("Macintosh")) {
    return maxTouchPoints > 1 ? "mobile" : "mac";
  }
  if (userAgent.includes("Windows")) return "windows";
  if (userAgent.includes("Linux")) return "linux";
  return null;
}
