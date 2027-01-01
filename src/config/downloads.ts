export const releasesUrl =
  "https://github.com/TomasSorgetti/axial-releases/releases";

interface Installer {
  url: string;
  size?: string;
}

type Download =
  // command: how to install the file. alternative: a second format
  | ({
      available: true;
      command?: string;
      alternative?: Installer;
    } & Installer)
  | { available: false };

const latest = `${releasesUrl}/latest/download`;

export const downloads: Record<"windows" | "linux", Download> = {
  windows: { available: true, url: `${latest}/Axial-Setup.exe`, size: "123 MB" },
  linux: {
    available: true,
    url: `${latest}/Axial-Setup.deb`,
    size: "104 MB",
    command: "sudo apt install ./Axial-Setup.deb",
    alternative: { url: `${latest}/Axial-Setup.AppImage`, size: "121 MB" },
  },
};
