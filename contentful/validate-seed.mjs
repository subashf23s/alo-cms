import { readFile } from 'node:fs/promises';

const locale = 'en-US';
const [schema, seed] = await Promise.all([
  readFile(new URL('./schema.json', import.meta.url), 'utf8').then(JSON.parse),
  readFile(new URL('./seed-data.json', import.meta.url), 'utf8').then(JSON.parse),
]);

const contentTypes = new Map(
  schema.contentTypes.map((contentType) => [
    contentType.sys.id,
    contentType,
  ]),
);
const entries = seed.entries;
const assets = new Set((seed.assets ?? []).map((asset) => asset.sys?.id));

if (!Array.isArray(entries) || entries.length === 0) {
  throw new Error('seed-data.json must contain entries');
}

function fail(entryId, message) {
  throw new Error(`${entryId}: ${message}`);
}

function assertRichText(value, entryId, fieldId) {
  if (
    !value ||
    value.nodeType !== 'document' ||
    !Array.isArray(value.content)
  ) {
    fail(entryId, `${fieldId} must be a Contentful Rich Text document`);
  }
}

const entriesById = new Map();
for (const entry of entries) {
  const id = entry.sys?.id;
  const contentTypeId = entry.sys?.contentType?.sys?.id;
  if (!id || entriesById.has(id)) {
    fail(id ?? '(missing ID)', 'entry ID is missing or duplicated');
  }
  if (!id.startsWith('alo-demo-')) {
    fail(id, 'demo entry IDs must use the alo-demo- prefix');
  }
  if (!contentTypes.has(contentTypeId)) {
    fail(id, `unknown content type ${contentTypeId ?? '(missing)'}`);
  }
  entriesById.set(id, entry);
}

function assertEntryLink(link, ownerId, fieldId, validations = []) {
  const targetId = link?.sys?.id;
  if (link?.sys?.type !== 'Link' || link.sys.linkType !== 'Entry' || !targetId) {
    fail(ownerId, `${fieldId} contains an invalid entry link`);
  }

  const target = entriesById.get(targetId);
  if (!target) {
    fail(ownerId, `${fieldId} references missing seed entry ${targetId}`);
  }

  const allowedTypes =
    validations.find((validation) => validation.linkContentType)
      ?.linkContentType ?? [];
  const targetType = target.sys.contentType.sys.id;
  if (allowedTypes.length > 0 && !allowedTypes.includes(targetType)) {
    fail(
      ownerId,
      `${fieldId} cannot reference ${targetType} entry ${targetId}`,
    );
  }
}

function assertAssetLink(link, ownerId, fieldId) {
  const assetId = link?.sys?.id;
  if (link?.sys?.type !== 'Link' || link.sys.linkType !== 'Asset' || !assetId) {
    fail(ownerId, `${fieldId} contains an invalid asset link`);
  }
  if (!assets.has(assetId)) {
    fail(ownerId, `${fieldId} references missing seed asset ${assetId}`);
  }
}

for (const entry of entries) {
  const id = entry.sys.id;
  const contentType = contentTypes.get(entry.sys.contentType.sys.id);
  const fields = new Map(contentType.fields.map((field) => [field.id, field]));

  for (const [fieldId, locales] of Object.entries(entry.fields ?? {})) {
    const field = fields.get(fieldId);
    if (!field) fail(id, `field ${fieldId} is not defined by ${contentType.sys.id}`);
    if (
      !locales ||
      typeof locales !== 'object' ||
      !(locale in locales) ||
      Object.keys(locales).length !== 1
    ) {
      fail(id, `${fieldId} must have a ${locale} value`);
    }

    const value = locales[locale];
    if (value === null || value === undefined) {
      fail(id, `${fieldId} cannot be null`);
    }

    if (field.type === 'Link') {
      if (field.linkType === 'Entry') {
        assertEntryLink(value, id, fieldId, field.validations ?? []);
      } else if (field.linkType === 'Asset') {
        assertAssetLink(value, id, fieldId);
      } else {
        fail(id, `${fieldId} has unsupported link type ${field.linkType}`);
      }
      continue;
    }

    if (field.type === 'Array') {
      if (!Array.isArray(value)) fail(id, `${fieldId} must be an array`);
      if (field.items?.type === 'Link') {
        for (const link of value) {
          if (field.items.linkType === 'Entry') {
            assertEntryLink(link, id, fieldId, field.items.validations ?? []);
          } else if (field.items.linkType === 'Asset') {
            assertAssetLink(link, id, fieldId);
          } else {
            fail(id, `${fieldId} has unsupported item link type`);
          }
        }
      } else if (field.items?.type === 'Symbol') {
        if (value.some((item) => typeof item !== 'string')) {
          fail(id, `${fieldId} must contain only strings`);
        }
      }
      continue;
    }

    if (field.type === 'RichText') {
      assertRichText(value, id, fieldId);
    } else if (
      ['Symbol', 'Text'].includes(field.type) &&
      typeof value !== 'string'
    ) {
      fail(id, `${fieldId} must be a string`);
    } else if (field.type === 'Boolean' && typeof value !== 'boolean') {
      fail(id, `${fieldId} must be a boolean`);
    } else if (field.type === 'Number' && typeof value !== 'number') {
      fail(id, `${fieldId} must be a number`);
    } else if (
      field.type === 'Date' &&
      (typeof value !== 'string' || Number.isNaN(Date.parse(value)))
    ) {
      fail(id, `${fieldId} must be a valid date string`);
    } else if (field.type === 'Object' && (typeof value !== 'object' || Array.isArray(value))) {
      fail(id, `${fieldId} must be an object`);
    }
  }

  for (const field of contentType.fields) {
    if (field.required && !(field.id in (entry.fields ?? {}))) {
      fail(id, `required field ${field.id} is missing`);
    }
  }
}

console.log(`Validated ${entries.length} seed entries in ${locale}.`);
