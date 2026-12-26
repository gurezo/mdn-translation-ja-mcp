import fs from "node:fs";

export type GlossaryTermsFile = {
  terms: Record<string, { secondArg: string }>;
};

export function loadGlossaryTerms(filePath: string): GlossaryTermsFile {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as GlossaryTermsFile;
}

/** 用語 ID を大文字小文字無視で照合する。空白は MDN マクロどおり保持する。 */
export function resolveGlossarySecondArg(
  terms: GlossaryTermsFile["terms"],
  termId: string,
): string | undefined {
  const exact = terms[termId]?.secondArg;
  if (exact !== undefined) {
    return exact;
  }
  const lower = termId.toLowerCase();
  for (const [key, value] of Object.entries(terms)) {
    if (key.toLowerCase() === lower) {
      return value.secondArg;
    }
  }
  return undefined;
}
