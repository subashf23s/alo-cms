import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const schema = JSON.parse(
  await readFile(new URL("./schema.json", import.meta.url), "utf8"),
);
const contentTypes = schema.contentTypes;
const typesById = new Map(
  contentTypes.map((contentType) => [contentType.sys.id, contentType]),
);

if (typesById.size !== contentTypes.length || contentTypes.length === 0) {
  throw new Error("schema.json must contain uniquely identified content types");
}

function pascalCase(value) {
  return value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

function entryTypeNames(field, item = false) {
  const validations = item ? field.validations : field.validations;
  const ids =
    validations?.find((validation) => validation.linkContentType)
      ?.linkContentType ?? [];
  if (ids.length === 0) return "EntrySkeletonType";

  for (const id of ids) {
    if (!typesById.has(id)) {
      throw new Error(`Reference to unknown content type "${id}"`);
    }
  }
  return ids.map((id) => `Type${pascalCase(id)}`).join(" | ");
}

function fieldType(field, contentTypeId) {
  if (field.type === "Link") {
    if (field.linkType === "Asset") return "EntryFieldTypes.AssetLink";
    if (field.linkType === "Entry") {
      return `EntryFieldTypes.EntryLink<${entryTypeNames(field)}>`;
    }
  }

  if (field.type === "Array") {
    if (field.items?.type === "Symbol") {
      return "EntryFieldTypes.Array<EntryFieldTypes.Symbol>";
    }
    if (field.items?.type === "Link") {
      if (field.items.linkType === "Asset") {
        return "EntryFieldTypes.Array<EntryFieldTypes.AssetLink>";
      }
      if (field.items.linkType === "Entry") {
        return `EntryFieldTypes.Array<EntryFieldTypes.EntryLink<${entryTypeNames(field.items, true)}>>`;
      }
    }
  }

  const simpleTypes = {
    Symbol: "EntryFieldTypes.Symbol",
    Text: "EntryFieldTypes.Text",
    RichText: "EntryFieldTypes.RichText",
    Boolean: "EntryFieldTypes.Boolean",
    Number: "EntryFieldTypes.Number",
    Integer: "EntryFieldTypes.Integer",
    Date: "EntryFieldTypes.Date",
    Location: "EntryFieldTypes.Location",
    Object: "EntryFieldTypes.Object",
  };
  const type = simpleTypes[field.type];
  if (!type) {
    throw new Error(
      `${contentTypeId}.${field.id} uses unsupported Contentful field type "${field.type}"`,
    );
  }
  return type;
}

const lines = [
  "/* Generated from contentful/schema.json. Do not edit by hand. */",
  "import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';",
  "",
];

for (const contentType of contentTypes) {
  const id = contentType.sys.id;
  const typeName = `Type${pascalCase(id)}`;
  lines.push(`export type ${typeName} = EntrySkeletonType<{`);

  for (const field of contentType.fields) {
    const optional = field.required ? "" : "?";
    lines.push(
      `  ${JSON.stringify(field.id)}${optional}: ${fieldType(field, id)};`,
    );
  }

  lines.push(`}, ${JSON.stringify(id)}>;`, "");
}

const typeNames = contentTypes.map(
  (contentType) => `Type${pascalCase(contentType.sys.id)}`,
);
lines.push(`export type ContentfulEntrySkeleton = ${typeNames.join(" | ")};`);
lines.push(
  `export type ContentfulContentTypeId = ${contentTypes.map((contentType) => JSON.stringify(contentType.sys.id)).join(" | ")};`,
  "",
);

const outputDirectory = fileURLToPath(
  new URL("../lib/types/contentful/", import.meta.url),
);
const outputFile = path.join(outputDirectory, "index.ts");
await mkdir(outputDirectory, { recursive: true });
await writeFile(outputFile, lines.join("\n"));

console.log(
  `Generated ${contentTypes.length} content type definitions at ${outputFile}`,
);
