
const OpenAI = require("openai");
const { toolDefinitions, executeTool } = require("./tool_registry");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://openrouter.ai/api/v1"
});

const MODEL = process.env.OPENAI_MODEL;

class LLMFileAssistant {
  constructor() {
    this.messages = [
      {
        role: "system",
        content: `You are an AI Resume File Assistant.

Use the available tools to read, list, search and write files.

When asked to find resumes mentioning a skill:
1. List files in the resumes directory.
2. Read or search the relevant files.
3. Identify matching candidates.
4. Summarize their relevant experience.
5. Never invent information.`
      }
    ];
  }

  async ask(question) {
    this.messages.push({
      role: "user",
      content: question
    });

    try {
      for (let round = 0; round < 15; round++) {
        const response = await client.chat.completions.create({
          model: MODEL,
          messages: this.messages,
          tools: toolDefinitions.map(tool => ({
            type: "function",
            function: {
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters
            }
          })),
          tool_choice: "auto"
        });

        const message = response.choices[0].message;

        this.messages.push(message);

        if (!message.tool_calls || message.tool_calls.length === 0) {
          return message.content || "No response generated.";
        }

        for (const toolCall of message.tool_calls) {
          const toolName = toolCall.function.name;
          const args = JSON.parse(
            toolCall.function.arguments || "{}"
          );

          const result = await executeTool(toolName, args);

          this.messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result)
          });
        }
      }

      return "Maximum tool-calling rounds reached.";

    } catch (error) {
      this.messages.pop();
      throw error;
    }
  }
}

module.exports = LLMFileAssistant;