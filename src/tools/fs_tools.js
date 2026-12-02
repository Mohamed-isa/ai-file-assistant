const fs = require("fs/promises");
const path = require("path");
const { extractText } = require("./document_parser");
const {
  resolveInsideBase,
  validateSupportedExtension,
  ensureRegularFile,
  SUPPORTED_EXTENSIONS
} = require("../utils/validators");

const BASE_DIRECTORY = path.resolve(__dirname, "../..");

function errorResult(error) {
  return { success: false, error: error.message };
}

async function readFile(filepath) {
  try {
    const absolutePath = resolveInsideBase(BASE_DIRECTORY, filepath);
    const stats = await ensureRegularFile(absolutePath);
    const extension = validateSupportedExtension(absolutePath);
    const content = await extractText(absolutePath);

    return {
      success: true,
      data: {
        name: path.basename(absolutePath),
        path: path.relative(BASE_DIRECTORY, absolutePath),
        extension,
        sizeBytes: stats.size,
        modifiedAt: stats.mtime.toISOString(),
        content
      },
      error: null
    };
  } catch (error) {
    return errorResult(error);
  }
}

async function listFiles(directory, extension = null) {
  try {
    const absoluteDirectory = resolveInsideBase(BASE_DIRECTORY, directory);
    const directoryStats = await fs.stat(absoluteDirectory);
    if (!directoryStats.isDirectory()) throw new Error("The supplied path is not a directory.");

    let normalizedExtension = null;
    if (extension !== null && extension !== undefined && extension !== "") {
      normalizedExtension = extension.startsWith(".")
        ? extension.toLowerCase()
        : `.${extension.toLowerCase()}`;

      if (!SUPPORTED_EXTENSIONS.has(normalizedExtension)) {
        throw new Error("Unsupported extension filter. Use .pdf, .txt or .docx.");
      }
    }

    const entries = await fs.readdir(absoluteDirectory, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const fullPath = path.join(absoluteDirectory, entry.name);
      const fileExtension = path.extname(entry.name).toLowerCase();

      if (!SUPPORTED_EXTENSIONS.has(fileExtension)) continue;
      if (normalizedExtension && fileExtension !== normalizedExtension) continue;

      const stats = await fs.stat(fullPath);
      files.push({
        name: entry.name,
        path: path.relative(BASE_DIRECTORY, fullPath),
        extension: fileExtension,
        sizeBytes: stats.size,
        modifiedAt: stats.mtime.toISOString()
      });
    }

    return { success: true, count: files.length, files, error: null };
  } catch (error) {
    return { success: false, count: 0, files: [], error: error.message };
  }
}

async function writeFile(filepath, content) {
  try {
    if (typeof content !== "string") throw new Error("Content must be a string.");

    const absolutePath = resolveInsideBase(BASE_DIRECTORY, filepath);
    const extension = path.extname(absolutePath).toLowerCase();

    if (extension !== ".txt" && extension !== ".md") {
      throw new Error("For safety, generated files must use .txt or .md extension.");
    }

    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, content, { encoding: "utf8", flag: "w" });

    const stats = await fs.stat(absolutePath);
    return {
      success: true,
      data: {
        path: path.relative(BASE_DIRECTORY, absolutePath),
        sizeBytes: stats.size,
        modifiedAt: stats.mtime.toISOString()
      },
      error: null
    };
  } catch (error) {
    return errorResult(error);
  }
}

async function searchInFile(filepath, keyword, contextChars = 60) {
  try {
    if (typeof keyword !== "string" || keyword.trim() === "") {
      throw new Error("Search keyword must be a non-empty string.");
    }

    const readResult = await readFile(filepath);
    if (!readResult.success) throw new Error(readResult.error);

    const content = readResult.data.content;
    const normalizedContent = content.toLowerCase();
    const normalizedKeyword = keyword.toLowerCase();
    const matches = [];
    let fromIndex = 0;

    while (true) {
      const index = normalizedContent.indexOf(normalizedKeyword, fromIndex);
      if (index === -1) break;

      const start = Math.max(0, index - contextChars);
      const end = Math.min(content.length, index + keyword.length + contextChars);

      matches.push({
        index,
        text: content.slice(index, index + keyword.length),
        context: content.slice(start, end)
      });

      fromIndex = index + Math.max(1, normalizedKeyword.length);
    }

    return {
      success: true,
      filepath: readResult.data.path,
      keyword,
      matchCount: matches.length,
      matches,
      error: null
    };
  } catch (error) {
    return { success: false, matchCount: 0, matches: [], error: error.message };
  }
}

module.exports = { readFile, listFiles, writeFile, searchInFile };
