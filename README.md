# AI Resume File Assistant

A JavaScript/Node.js application that exposes file-system functions as LLM tools. A user can ask questions in natural language, and the LLM can request the application to list, read, search, or write supported files.

## Features

- Read and extract text from PDF, TXT, and DOCX files.
- List supported files with extension filtering and metadata.
- Write generated summaries to TXT or Markdown files.
- Search case-insensitively and return matching text with surrounding context.
- OpenAI Responses API function calling with an application-side tool execution loop.
- Input validation, error handling, and project-directory path restriction.
- Five dummy TXT resumes and Jest tests.

## Architecture

`User -> CLI -> LLM assistant -> Tool definitions -> Tool registry -> File tools -> Document parser`

The LLM does not execute local JavaScript directly. It returns a function-call request. The application validates and dispatches that request, executes the local function, and sends the result back to the model.

## Requirements

- Node.js 18 or newer.
- An OpenAI API key with API access and available credits/billing.
- npm.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set your key:

```env
OPENAI_API_KEY=your_actual_key
OPENAI_MODEL=gpt-4.1-mini
```

Do not commit `.env` or expose your API key in screenshots or demo recordings.

## Run

```bash
npm start
```

Try these prompts:

- `Read all resumes in the resumes folder`
- `Find resumes mentioning Python experience`
- `Find resumes mentioning Angular`
- `Create a summary file for resumes/john_doe.txt`

Generated summaries are saved in `output/`.

## Test

```bash
npm test
```

## Supported file types

- Read/search: `.pdf`, `.txt`, `.docx`
- Write: `.txt`, `.md`
- Listing: supported document types only

The included sample data is TXT so the project can be tested immediately. Add your own non-sensitive PDF and DOCX test documents to the `resumes/` directory to demonstrate those parsers.

## Design decisions

- **Single Responsibility Principle:** parsing, file operations, tool definitions, and LLM orchestration are separated.
- **Registry/Dispatcher:** maps tool names to local handlers.
- **Adapter boundary:** the LLM assistant isolates provider-specific API interaction from file tools.
- **Reuse / DRY:** search reuses the common document-reading operation.
- **Async I/O:** filesystem and API operations use promises to avoid blocking the event loop.
- **Validation:** tool inputs and file extensions are checked; file paths are restricted to the project directory.

## Limitations and production improvements

This is an educational assignment, not a production document-management service. For production, add authentication/authorization, rate limiting, upload limits, audit logs, stronger symlink-aware filesystem isolation, concurrency controls, structured logging, malware scanning, and privacy/retention controls. Resume contents must be treated as untrusted data.

## Demo video outline (2-3 minutes)

1. Show the project structure and explain the five main layers (20 seconds).
2. Run `npm start` and ask it to list resumes (30 seconds).
3. Ask it to find Python experience and show that the LLM invokes listing/search tools (40 seconds).
4. Ask it to create a summary and show the generated file under `output/` (40 seconds).
5. Briefly explain the tool-calling loop and error handling (20 seconds).

## Language note

The assignment brief names Python files (`fs_tools.py`, `llm_file_assistant.py`), but JavaScript was approved by the cohort program manager. This implementation therefore uses JavaScript modules. `requirements.txt` is included as a compatibility note; `package.json` is the actual dependency manifest.
