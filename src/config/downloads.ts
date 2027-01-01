export const releasesUrl =
  "https://github.com/TomasSorgetti/axial-releases/releases";

type Download =
  | { available: true; url: string; size?: string }
  | { available: false };

export const downloads: Record<"windows" | "linux", Download> = {
  windows: { available: true, url: `${releasesUrl}/latest/download/Axial-Setup.exe`, size: "123 MB" },
  linux: { available: false },
};
