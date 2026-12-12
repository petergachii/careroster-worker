// Removes the build output. Plain Node so it works in Windows Command Prompt,
// PowerShell, macOS and Linux alike.
require("node:fs").rmSync(require("node:path").join(__dirname, "..", "dist"), { recursive: true, force: true });
