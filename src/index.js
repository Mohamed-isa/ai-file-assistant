require("dotenv").config();
const readline = require("readline");
const LLMFileAssistant = require("./llm/llm_file_assistant");

async function main() {
  let assistant;

  try {
    assistant = new LLMFileAssistant();
  } catch (error) {
    console.error(`Configuration error: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log("\nAI Resume File Assistant");
  console.log("Examples:");
  console.log("- Read all resumes in the resumes folder");
  console.log("- Find resumes mentioning Python experience");
  console.log("- Create a summary file for resumes/john_doe.txt");
  console.log("Type 'exit' to quit.\n");

  const prompt = () => {
    rl.question("You: ", async (query) => {
      if (query.trim().toLowerCase() === "exit") {
        rl.close();
        return;
      }

      if (!query.trim()) {
        prompt();
        return;
      }

      try {
        const answer = await assistant.ask(query);
        console.log(`\nAssistant: ${answer}\n`);
      } catch (error) {
        console.error(`\nError: ${error.message}\n`);
      }

      prompt();
    });
  };

  prompt();
}

main();
