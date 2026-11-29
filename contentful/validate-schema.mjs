import { readFile } from 'node:fs/promises';

const schemaUrl = new URL('./schema.json', import.meta.url);
const schema = JSON.parse(await readFile(schemaUrl, 'utf8'));
const types = schema.contentTypes;

if (!Array.isArray(types) || types.length === 0) {
  throw new Error('schema.json must define at least one content type');
}

const ids = new Set();
for (const contentType of types) {
  const id = contentType.sys?.id;
  if (!id || ids.has(id)) {
    throw new Error(`Missing or duplicate content type ID: ${id ?? '(empty)'}`);
  }
  ids.add(id);

  if (!Array.isArray(contentType.fields)) {
    throw new Error(`${id} must define a fields array`);
  }
  const fieldIds = new Set();
  for (const field of contentType.fields) {
    if (!field.id || fieldIds.has(field.id)) {
      throw new Error(`${id} has a missing or duplicate field ID: ${field.id}`);
    }
    fieldIds.add(field.id);
  }
}

for (const contentType of types) {
  for (const field of contentType.fields) {
    const item = field.type === 'Array' ? field.items : field;
    if (item?.type !== 'Link' || item.linkType !== 'Entry') continue;

    const allowedTypes =
      item.validations?.find((validation) => validation.linkContentType)
        ?.linkContentType ?? [];
    for (const allowedType of allowedTypes) {
      if (!ids.has(allowedType)) {
        throw new Error(
          `${contentType.sys.id}.${field.id} references undefined type ${allowedType}`,
        );
      }
    }
  }
}

console.log(`Validated ${types.length} Contentful content types.`);
