// Normalises a generated database.types.ts for comparison: drops the
// PostgREST version hint (the API adds it, the CLI doesn't) and lets Prettier
// collapse object layout, so only real schema differences remain.
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";

const [input, output] = process.argv.slice(2);
let src = readFileSync(input, "utf8");
src = src.replace(/\n\s*\/\/ Allows to automatically instantiate[^\n]*\n\s*\/\/ instead of createClient[^\n]*\n\s*__InternalSupabase: \{[^}]*\};?\n/, "\n");
const out = await format(src, { parser: "typescript", printWidth: 100, objectWrap: "collapse", quoteProps: "as-needed" });
writeFileSync(output, out);
