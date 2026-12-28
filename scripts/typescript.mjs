/**
 * Lets a script in this folder import the site's own modules, so what it draws
 * says what the site says. Node 22.18 and later read TypeScript by themselves;
 * all that is missing is the "@/" alias and the file extensions.
 *
 *   import "./typescript.mjs";
 *   const { words } = await import("@/lib/madda/words");
 */
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function find(base) {
  const isFile = (file) => existsSync(file) && statSync(file).isFile();

  return [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find(isFile);
}

registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith("@/")
      ? path.join(root, specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:")
        ? path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier)
        : null;
    const file = base && find(base);

    return file ? { url: pathToFileURL(file).href, shortCircuit: true } : next(specifier, context);
  }
});
