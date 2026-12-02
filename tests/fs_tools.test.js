const fs = require("fs/promises");
const path = require("path");
const {
  readFile,
  listFiles,
  writeFile,
  searchInFile
} = require("../src/tools/fs_tools");

const root = path.resolve(__dirname, "..");

describe("File system tools", () => {
  const testDirectory = path.join(root, "output", "test-data");
  const testFile = path.join(testDirectory, "sample.txt");
  const relativeFile = "output/test-data/sample.txt";

  beforeAll(async () => {
    await fs.mkdir(testDirectory, { recursive: true });
    await fs.writeFile(testFile, "JavaScript developer with Python and Angular experience.");
  });

  afterAll(async () => {
    await fs.rm(testDirectory, { recursive: true, force: true });
  });

  test("readFile reads a TXT document", async () => {
    const result = await readFile(relativeFile);
    expect(result.success).toBe(true);
    expect(result.data.content).toContain("JavaScript");
  });

  test("listFiles filters by extension", async () => {
    const result = await listFiles("output/test-data", ".txt");
    expect(result.success).toBe(true);
    expect(result.files.some(file => file.name === "sample.txt")).toBe(true);
  });

  test("writeFile creates a text file", async () => {
    const result = await writeFile("output/test-data/new.txt", "Created by test");
    expect(result.success).toBe(true);
    const content = await fs.readFile(path.join(testDirectory, "new.txt"), "utf8");
    expect(content).toBe("Created by test");
  });

  test("searchInFile is case-insensitive", async () => {
    const result = await searchInFile(relativeFile, "python");
    expect(result.success).toBe(true);
    expect(result.matchCount).toBe(1);
  });

  test("readFile rejects path traversal", async () => {
    const result = await readFile("../../../../etc/passwd");
    expect(result.success).toBe(false);
  });
});
