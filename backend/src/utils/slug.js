'use strict';

const CYRILLIC_MAP = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

function transliterate(value) {
  return String(value)
    .toLowerCase()
    .split('')
    .map((char) => CYRILLIC_MAP[char] ?? char)
    .join('');
}

function toSlug(value) {
  const slug = transliterate(value)
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-_.~]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return slug || `item-${Date.now()}`;
}

async function uniqueSlug(strapi, uid, sourceValue, excludeId) {
  const base = toSlug(sourceValue);
  let suffix = 0;

  while (suffix < 100) {
    const candidate = suffix ? `${base}-${suffix}` : base;
    const where = { slug: candidate };

    if (excludeId) {
      where.id = { $ne: excludeId };
    }

    const existing = await strapi.db.query(uid).findOne({ where });
    if (!existing) return candidate;
    suffix += 1;
  }

  return `${base}-${Date.now()}`;
}

module.exports = { toSlug, uniqueSlug };
