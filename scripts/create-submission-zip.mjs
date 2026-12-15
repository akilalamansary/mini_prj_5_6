import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outZip = path.join(rootDir, "campus-workspace-mp5-6.zip");
const stagingDir = path.join(rootDir, ".tmp-zip-staging");

const EXCLUDED_DIRS = new Set([
  "node_modules",
  "dist",
  ".git",
  ".firebase",
  ".tmp-zip-staging",
]);

function isExcludedFile(name) {
  if (name === ".env") return true;
  if (name.startsWith(".env.") && name !== ".env.example") return true;
  if (name.endsWith(".zip")) return true;
  return false;
}

function copyFiltered(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        copyFiltered(path.join(srcDir, entry.name), path.join(destDir, entry.name));
      }
    } else if (!isExcludedFile(entry.name)) {
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

try {
  fs.rmSync(stagingDir, { recursive: true, force: true });
  fs.rmSync(outZip, { force: true });

  copyFiltered(rootDir, stagingDir);

  if (process.platform === "win32") {
    execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        `$ProgressPreference = 'SilentlyContinue'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${stagingDir}', '${outZip}', [System.IO.Compression.CompressionLevel]::Optimal, $false)`,
      ],
      { stdio: "inherit" }
    );
  } else {
    execFileSync("zip", ["-r", outZip, "."], { cwd: stagingDir, stdio: "inherit" });
  }

  console.log(`Created clean submission archive: ${outZip}`);
} finally {
  fs.rmSync(stagingDir, { recursive: true, force: true });
}
