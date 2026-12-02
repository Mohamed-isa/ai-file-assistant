const fsTools = require("../tools/fs_tools");

const toolDefinitions = [
  {
    type: "function",
    name: "list_files",
    description: "List supported resume documents in a directory. Paths are relative to the project root, for example resumes.",
    parameters: {
      type: "object",
      properties: {
        directory: { type: "string", description: "Directory relative to the project root." },
        extension: { type: ["string", "null"], description: "Optional extension: .pdf, .txt or .docx. Use null for all supported files." }
      },
      required: ["directory", "extension"],
      additionalProperties: false
    },
    strict: true
  },
  {
    type: "function",
    name: "read_file",
    description: "Read and extract text and metadata from a PDF, TXT or DOCX file. Use a project-relative path.",
    parameters: {
      type: "object",
      properties: { filepath: { type: "string" } },
      required: ["filepath"],
      additionalProperties: false
    },
    strict: true
  },
  {
    type: "function",
    name: "search_in_file",
    description: "Search case-insensitively for a keyword in one supported document and return matching text with surrounding context.",
    parameters: {
      type: "object",
      properties: {
        filepath: { type: "string" },
        keyword: { type: "string" }
      },
      required: ["filepath", "keyword"],
      additionalProperties: false
    },
    strict: true
  },
  {
    type: "function",
    name: "write_file",
    description: "Write generated text to a .txt or .md file inside the project directory. Use output/ for summaries.",
    parameters: {
      type: "object",
      properties: {
        filepath: { type: "string" },
        content: { type: "string" }
      },
      required: ["filepath", "content"],
      additionalProperties: false
    },
    strict: true
  }
];

const toolHandlers = {
  list_files: fsTools.listFiles,
  read_file: fsTools.readFile,
  search_in_file: fsTools.searchInFile,
  write_file: fsTools.writeFile
};

async function executeTool(name, args) {
  const handler = toolHandlers[name];
  if (!handler) {
    return { success: false, error: `Unknown tool: ${name}` };
  }

  try {
    // Pass arguments by name rather than relying on JSON property order.
    switch (name) {
      case "list_files":
        return await handler(args.directory, args.extension);
      case "read_file":
        return await handler(args.filepath);
      case "search_in_file":
        return await handler(args.filepath, args.keyword);
      case "write_file":
        return await handler(args.filepath, args.content);
      default:
        return { success: false, error: `Unknown tool: ${name}` };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = { toolDefinitions, executeTool };
