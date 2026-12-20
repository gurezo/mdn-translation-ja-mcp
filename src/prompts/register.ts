import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";

import { findTranslationPrompt } from "./catalog.js";
import {
  buildReplaceGlossaryPrompt,
  buildTransCommitGetPrompt,
  buildTransReviewPrompt,
  buildTransStartPrompt,
  buildTranslatePrompt,
} from "./messages.js";

function promptMeta(name: string): { title: string; description: string } {
  const entry = findTranslationPrompt(name);
  if (!entry) {
    throw new Error(`未知の Prompt: ${name}`);
  }
  return { title: entry.title, description: entry.description };
}

const urlArgSchema = {
  url: z
    .string()
    .describe("https://developer.mozilla.org/en-US/docs/... 形式の URL"),
};

const jaFileArgSchema = {
  jaFile: z
    .string()
    .describe(
      "translated-content 内のパス（絶対パス、または files/ja/ からの相対）",
    ),
};

export function registerTranslationPrompts(server: McpServer): void {
  const translate = promptMeta("mdn_translate");
  server.registerPrompt(
    "mdn_translate",
    {
      title: translate.title,
      description: translate.description,
      argsSchema: urlArgSchema,
    },
    ({ url }) => buildTranslatePrompt(url),
  );

  const start = promptMeta("mdn_trans_start");
  server.registerPrompt(
    "mdn_trans_start",
    {
      title: start.title,
      description: start.description,
      argsSchema: urlArgSchema,
    },
    ({ url }) => buildTransStartPrompt(url),
  );

  const commitGet = promptMeta("mdn_trans_commit_get");
  server.registerPrompt(
    "mdn_trans_commit_get",
    {
      title: commitGet.title,
      description: commitGet.description,
      argsSchema: urlArgSchema,
    },
    ({ url }) => buildTransCommitGetPrompt(url),
  );

  const glossary = promptMeta("mdn_trans_replace_glossary");
  server.registerPrompt(
    "mdn_trans_replace_glossary",
    {
      title: glossary.title,
      description: glossary.description,
      argsSchema: jaFileArgSchema,
    },
    ({ jaFile }) => buildReplaceGlossaryPrompt(jaFile),
  );

  const review = promptMeta("mdn_trans_review");
  server.registerPrompt(
    "mdn_trans_review",
    {
      title: review.title,
      description: review.description,
      argsSchema: jaFileArgSchema,
    },
    ({ jaFile }) => buildTransReviewPrompt(jaFile),
  );
}
