import { type RawPaper } from '~/lib/types';
import { formatPaperType } from '~/lib/utils';

export type StatisticDatum = {
  label: string;
  value: number;
};

export type StatisticsSummary = {
  paperCount: number;
  authorCount: number;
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

export function calculateStatistics(papers: RawPaper[]): StatisticsSummary {
  const authors = new Set<string>();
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

    const paperAuthors: string[] = [];
    for (const author of getField(paper, 'author').split(/\s+and\s+/i)) {
      const name = author.trim();
      if (name) {
        paperAuthors.push(name);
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
  }

  const yearlyData = [...papersByYear]
    .map(([label, value]) => ({ label, value }))
    .sort((first, second) => first.label.localeCompare(second.label, undefined, { numeric: true }));

  return {
    paperCount: papers.length,
    authorCount: authors.size,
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
