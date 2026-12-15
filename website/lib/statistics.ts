import { type RawPaper } from '~/lib/types';
import { formatPaperType } from '~/lib/utils';

export type StatisticDatum = {
  label: string;
  value: number;
};

export type StatisticsSummary = {
  paperCount: number;
  authorCount: number;
  institutionCount: number;
  papersWithCode: number;
  papersWithDataset: number;
  yearRange: string;
  papersByYear: StatisticDatum[];
  publicationTypes: StatisticDatum[];
  topAuthors: StatisticDatum[];
  topKeywords: StatisticDatum[];
  topAffiliations: StatisticDatum[];
};

function getField(paper: RawPaper, key: string) {
  const value = paper.fields[key];
  return typeof value === 'string' ? value.trim() : '';
}

function increment(counts: Map<string, number>, value: string) {
  if (value) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
}

function topValues(counts: Map<string, number>, limit = 8): StatisticDatum[] {
  return [...counts]
    .map(([label, value]) => ({ label, value }))
    .sort((first, second) => second.value - first.value || first.label.localeCompare(second.label))
    .slice(0, limit);
}

function splitValues(value: string, separator: RegExp) {
  const values: string[] = [];
  for (const item of value.split(separator)) {
    const normalized = item.trim();
    if (normalized) {
      values.push(normalized);
    }
  }
  return values;
}

function normalizeAuthorName(author: string) {
  const parts = author.split(',').map(part => part.trim().replace(/\s+/g, ' '));
  if (!parts[1]) {
    return parts[0] ?? '';
  }

  return [parts[1], parts[0], ...parts.slice(2)].filter(Boolean).join(' ');
}

export function calculateStatistics(papers: RawPaper[]): StatisticsSummary {
  const authors = new Set<string>();
  const institutions = new Set<string>();
  const papersByYear = new Map<string, number>();
  const publicationTypes = new Map<string, number>();
  const authorCounts = new Map<string, number>();
  const keywordCounts = new Map<string, number>();
  const affiliationCounts = new Map<string, number>();
  let papersWithCode = 0;
  let papersWithDataset = 0;

  for (const paper of papers) {
    increment(papersByYear, getField(paper, 'year'));
    increment(publicationTypes, formatPaperType(paper.entryType));

    const paperAuthors = new Set<string>();
    for (const author of splitValues(getField(paper, 'author'), /\s+and\s+/i)) {
      const normalizedAuthor = normalizeAuthorName(author);
      if (normalizedAuthor) {
        paperAuthors.add(normalizedAuthor);
      }
    }

    for (const author of paperAuthors) {
      authors.add(author);
      authorCounts.set(author, (authorCounts.get(author) ?? 0) + 1);
    }

    for (const keyword of new Set(splitValues(getField(paper, 'keywords'), /[,;]/).map(value => value.toLowerCase()))) {
      if (keyword !== 'chess') {
        keywordCounts.set(keyword, (keywordCounts.get(keyword) ?? 0) + 1);
      }
    }

    for (const affiliation of new Set(splitValues(getField(paper, 'affiliation'), /;/))) {
      affiliationCounts.set(affiliation, (affiliationCounts.get(affiliation) ?? 0) + 1);
    }

    if (getField(paper, 'code')) {
      papersWithCode += 1;
    }
    if (getField(paper, 'dataset')) {
      papersWithDataset += 1;
    }

    for (const affiliation of splitValues(getField(paper, 'affiliation'), /;/)) {
      if (affiliation.toLowerCase() !== 'independent') {
        institutions.add(/google|deepmind/i.test(affiliation) ? 'Google DeepMind' : affiliation);
      }
    }
  }

  const googleMatch = [...affiliationCounts].filter(([name]) => /^(google|deepmind|google deepmind)$/i.test(name));

  if (googleMatch.some(([name]) => /google/i.test(name)) && googleMatch.some(([name]) => /deepmind/i.test(name))) {
    const total = googleMatch.reduce((sum, [name, count]) => {
      affiliationCounts.delete(name);
      return sum + count;
    }, 0);

    affiliationCounts.set('Google DeepMind', total);
  }

  const yearlyData = [...papersByYear]
    .map(([label, value]) => ({ label, value }))
    .sort((first, second) => first.label.localeCompare(second.label, undefined, { numeric: true }));

  return {
    paperCount: papers.length,
    authorCount: authors.size,
    institutionCount: institutions.size,
    papersWithCode,
    papersWithDataset,
    yearRange: yearlyData.length ? `${yearlyData[0].label}–${yearlyData[yearlyData.length - 1].label}` : '—',
    papersByYear: yearlyData,
    publicationTypes: topValues(publicationTypes, publicationTypes.size),
    topAuthors: topValues(authorCounts),
    topKeywords: topValues(keywordCounts),
    topAffiliations: topValues(affiliationCounts),
  };
}
