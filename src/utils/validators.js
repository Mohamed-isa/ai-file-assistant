const path = require("path");
const fs = require("fs/promises");

const SUPPORTED_EXTENSIONS = new Set([".pdf", ".txt", ".docx"]);

function resolveInsideBase(baseDirectory, requestedPath) {
  if (typeof requestedPath !== "string" || requestedPath.trim() === "") {
    throw new Error("A non-empty path is required.");
  }

  const base = path.resolve(baseDirectory);
  const resolved = path.resolve(base, requestedPath);

  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    throw new Error("Access denied: path must remain inside the application directory.");
  }

  return resolved;
}

function validateSupportedExtension(filepath) {
  const extension = path.extname(filepath).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    throw new Error(`Unsupported file type '${extension || "(none)"}'. Supported: PDF, TXT, DOCX.`);
  }
  return extension;
}

async function ensureRegularFile(filepath) {
  const stats = await fs.stat(filepath);
  if (!stats.isFile()) throw new Error("The requested path is not a file.");
  return stats;
}

module.exports = {
  SUPPORTED_EXTENSIONS,
  resolveInsideBase,
  validateSupportedExtension,
  ensureRegularFile
};
