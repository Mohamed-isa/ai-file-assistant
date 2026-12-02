const fs = require("fs/promises");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const path = require("path");
const { validateSupportedExtension } = require("../utils/validators");

async function extractText(filepath) {
  const extension = validateSupportedExtension(filepath);

  if (extension === ".txt") {
    return fs.readFile(filepath, "utf8");
  }

  if (extension === ".pdf") {
    const buffer = await fs.readFile(filepath);
    const result = await pdfParse(buffer);
    return result.text || "";
  }

  if (extension === ".docx") {
    const result = await mammoth.extractRawText({ path: filepath });
    return result.value || "";
  }

  throw new Error(`No parser available for ${path.extname(filepath)}.`);
}

module.exports = { extractText };
