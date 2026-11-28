import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(here, "../..");

interface Manifest {
  readonly name: string;
  readonly version: string;
  readonly type: string;
  readonly comity: { readonly layer: string };
  readonly exports: Record<string, unknown>;
  readonly dependencies?: Record<string, string>;
  readonly peerDependencies?: Record<string, string>;
}

function readManifest(): Manifest {
  return JSON.parse(readFileSync(resolve(packageRoot, "package.json"), "utf8")) as Manifest;
}

/**
 * Read an emitted declaration file.
 *
 * The declaration output is the artifact consumers compile against, so it is
 * the authority on the public surface. The package must be built before this
 * suite runs — the repository pipeline builds before it tests.
 */
function readDeclaration(relativePath: string): string {
  const declarationPath = resolve(packageRoot, "dist", relativePath);

  if (!existsSync(declarationPath)) {
    throw new Error(
      `Missing declaration output at ${declarationPath}. Run the package build before the test suite.`
    );
  }

  return readFileSync(declarationPath, "utf8");
}

/** Collect the names declared by `export type` and `export interface` statements. */
function declaredSymbols(declaration: string): string[] {
  return [...declaration.matchAll(/^export (?:type|interface) (\w+)/gm)].map(
    (match) => match[1] as string
  );
}

/**
 * Public API surface fixed by ADR-038.
 *
 * The package is contract-only: the root barrel contributes no runtime
 * export, and the declaration output exposes exactly four symbols.
 */
describe("@comity/logger public API", () => {
  it("should export no runtime value from the root barrel", async () => {
    const root = await import("../index.js");

    expect(Object.keys(root)).toEqual([]);
  });

  it("should declare exactly the root and package.json subpaths", () => {
    const manifest = readManifest();

    expect(Object.keys(manifest.exports).sort()).toEqual([".", "./package.json"].sort());
  });

  it("should resolve the root subpath to one flat ESM file and its declaration", () => {
    const manifest = readManifest();

    expect(manifest.exports["."]).toEqual({
      types: "./dist/index.d.ts",
      default: "./dist/index.js",
    });
  });

  it("should identify the package as a Core Module", () => {
    const manifest = readManifest();

    expect(manifest.name).toBe("@comity/logger");
    expect(manifest.comity.layer).toBe("core");
    expect(manifest.type).toBe("module");
  });

  it("should declare no runtime or peer dependency", () => {
    const manifest = readManifest();

    expect(manifest.dependencies).toBeUndefined();
    expect(manifest.peerDependencies).toBeUndefined();
  });

  it("should re-export only the four public symbols from the root barrel", () => {
    expect(readDeclaration("index.d.ts").trim()).toBe(
      [
        'export type { LogFields, LogLevel, LogRecord } from "./contracts/log-record.js";',
        'export type { Logger } from "./contracts/logger.js";',
      ].join("\n")
    );
  });

  it("should expose exactly the four public symbols in the declaration output", () => {
    const symbols = [
      ...declaredSymbols(readDeclaration("contracts/log-record.d.ts")),
      ...declaredSymbols(readDeclaration("contracts/logger.d.ts")),
    ];

    expect(symbols.sort()).toEqual(["LogFields", "LogLevel", "LogRecord", "Logger"]);
  });

  it("should declare the closed five-level union", () => {
    expect(readDeclaration("contracts/log-record.d.ts")).toContain(
      'export type LogLevel = "trace" | "debug" | "info" | "warn" | "error";'
    );
  });

  it("should declare the generic field bag", () => {
    expect(readDeclaration("contracts/log-record.d.ts")).toContain(
      "export type LogFields = Readonly<Record<string, unknown>>;"
    );
  });

  it("should declare the error channel as a distinct unknown property", () => {
    const declaration = readDeclaration("contracts/log-record.d.ts");

    expect(declaration).toContain("readonly error?: unknown;");
    expect(declaration).toContain("readonly fields?: LogFields;");
    expect(declaration).not.toContain("readonly error?: LogFields;");
  });

  it("should declare the complete Logger contract", () => {
    const declaration = readDeclaration("contracts/logger.d.ts");

    expect(declaration).toContain("log(record: LogRecord): void;");
    expect(declaration).toContain("trace(message: string, fields?: LogFields): void;");
    expect(declaration).toContain("debug(message: string, fields?: LogFields): void;");
    expect(declaration).toContain("info(message: string, fields?: LogFields): void;");
    expect(declaration).toContain("warn(message: string, fields?: LogFields): void;");
    expect(declaration).toContain("error(message: string, fields?: LogFields): void;");
    expect(declaration).toContain("child(bindings: LogFields): Logger;");
  });
});
