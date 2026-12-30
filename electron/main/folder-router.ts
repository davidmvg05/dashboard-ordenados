import type {
  DocumentRecord,
  DocumentType,
  LearnedRoutingRule,
  RoutingRule,
} from '../../shared/types'
import { buildDocumentSignature } from './pdf-parser'
import { formatMonthFolder, getMonthNameEn, normalizeRelativePath } from './vault'

export interface RoutingInput {
  fileName: string
  year: number
  month: number
  docType: DocumentType
  signature: string
  matchTokens: string[]
  rawText?: string
}

export interface RoutingDecision {
  suggestedFolder: string
  reason: 'learned' | 'manual' | 'date' | 'new-folder'
  matchedRuleId?: string
  createNewFolder?: boolean
}

export function renderFolderTemplate(template: string, year: number, month: number): string {
  const monthPadded = String(Math.max(1, Math.min(12, Math.trunc(month)))).padStart(2, '0')
  const monthName = getMonthNameEn(month)
  const replaced = template
    .replace(/\{year\}/gi, String(year))
    .replace(/\{month\}/gi, monthPadded)
    .replace(/\{monthName\}/gi, monthName)

  return normalizeRelativePath(replaced, false)
}

function hasUnsafeRegexConstructs(pattern: string): boolean {
  return (
    /\([^)]*[+*][^)]*\)[+*]|\{[0-9,]+\}\s*\{|[+*]\??\s*[+*]/.test(pattern) ||
    /\\[1-9]/.test(pattern) ||
    /\(\?[=!<]/.test(pattern)
  )
}

function safeRuleMatch(pattern: string, target: string): boolean {
  const trimmed = pattern.trim()
  if (!trimmed || !target) return false
  const boundedTarget = target.length > 8192 ? target.slice(0, 8192) : target
  if (trimmed.length <= 200 && !hasUnsafeRegexConstructs(trimmed)) {
    try {
      // User-defined routing rule regex is guarded: length <= 200, nested quantifiers/backrefs/lookarounds rejected, target bounded to 8192 chars.
      // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp
      const regex = new RegExp(trimmed, 'i')
      return regex.test(boundedTarget)
    } catch {
      // Fallback to literal substring match if regex is invalid
    }
  }
  return boundedTarget.toLowerCase().includes(trimmed.toLowerCase())
}

function matchLearnedRule(
  input: RoutingInput,
  learnedRules: LearnedRoutingRule[],
): LearnedRoutingRule | undefined {
  let best: { rule: LearnedRoutingRule; score: number } | undefined
  const inputTokens = new Set(input.matchTokens)

  for (const rule of learnedRules) {
    if (!rule.targetFolderTemplate) continue

    let score = 0
    if (rule.signature && input.signature && rule.signature === input.signature) {
      score = 100 + rule.confidence
    } else if (rule.matchTokens.length > 0 && inputTokens.size > 0) {
      let overlap = 0
      for (const tok of rule.matchTokens) {
        if (inputTokens.has(tok)) overlap += 1
      }
      if (overlap >= 2) {
        score = overlap * 10 + rule.confidence
      }
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { rule, score }
    }
  }

  return best?.rule
}

function matchManualRule(input: RoutingInput, rules: RoutingRule[]): RoutingRule | undefined {
  const rawText = input.rawText ?? ''
  for (const rule of rules) {
    if (!rule.enabled) continue
    let matched = false
    if (rule.matchField === 'filename') {
      matched = safeRuleMatch(rule.pattern, input.fileName)
    } else if (rule.matchField === 'content') {
      matched = safeRuleMatch(rule.pattern, rawText)
    } else {
      matched =
        safeRuleMatch(rule.pattern, input.fileName) || safeRuleMatch(rule.pattern, rawText)
    }
    if (matched) return rule
  }
  return undefined
}

export function routeDocument(
  input: RoutingInput,
  rules: RoutingRule[],
  learnedRules: LearnedRoutingRule[],
  _existingFolders: string[] = [],
): RoutingDecision {
  // 1. User-learned rules (highest priority)
  const learned = matchLearnedRule(input, learnedRules)
  if (learned) {
    try {
      return {
        suggestedFolder: renderFolderTemplate(learned.targetFolderTemplate, input.year, input.month),
        reason: 'learned',
        matchedRuleId: learned.id,
      }
    } catch {
      // Fallback if template is invalid
    }
  }

  // 2. Active manual rules
  const manual = matchManualRule(input, rules)
  if (manual) {
    try {
      return {
        suggestedFolder: renderFolderTemplate(manual.targetFolderTemplate, input.year, input.month),
        reason: 'manual',
        matchedRuleId: manual.id,
      }
    } catch {
      // Fallback if template is invalid
    }
  }

  // 3. Default year folder (no automatic subfolders)
  return {
    suggestedFolder: String(input.year),
    reason: 'date',
  }
}

export function folderToTemplate(targetFolder: string, docYear: number, docMonth: number): string {
  const normalized = normalizeRelativePath(targetFolder, false)
  const monthFolder = formatMonthFolder(docMonth)
  const parts = normalized.split('/')

  if (parts[0] === String(docYear)) {
    parts[0] = '{year}'
    if (parts[1] && parts[1].toLowerCase() === monthFolder.toLowerCase()) {
      parts[1] = '{month}-{monthName}'
    }
    return parts.join('/')
  }
  return normalized
}

export interface LearnFromMoveResult {
  learnedRule: LearnedRoutingRule
  previousSnapshot?: LearnedRoutingRule
  created: boolean
  updatedRules: LearnedRoutingRule[]
}

export function learnFromMove(
  doc: Pick<DocumentRecord, 'fileName' | 'year' | 'month' | 'docType' | 'entity'>,
  _sourceFolder: string,
  targetFolder: string,
  previousLearnedRules: LearnedRoutingRule[],
): LearnFromMoveResult {
  const { signature, matchTokens } = buildDocumentSignature(doc.fileName, doc.docType, doc.entity)
  const targetTemplate = folderToTemplate(targetFolder, doc.year, doc.month)
  const now = new Date().toISOString()

  const existingIndex = previousLearnedRules.findIndex((r) => r.signature === signature)
  const updatedRules = previousLearnedRules.map((r) => ({ ...r, matchTokens: [...r.matchTokens] }))

  if (existingIndex >= 0) {
    const existing = previousLearnedRules[existingIndex]!
    const previousSnapshot: LearnedRoutingRule = {
      ...existing,
      matchTokens: [...existing.matchTokens],
    }

    const sameTarget = existing.targetFolderTemplate === targetTemplate
    const nextRule: LearnedRoutingRule = {
      ...existing,
      targetFolderTemplate: targetTemplate,
      matchTokens: Array.from(new Set([...existing.matchTokens, ...matchTokens])).slice(0, 12),
      docType: doc.docType,
      hits: sameTarget ? existing.hits + 1 : 1,
      confidence: sameTarget
        ? Math.min(1, Math.round((existing.confidence + 0.1) * 100) / 100)
        : 0.7,
      updatedAt: now,
    }
    updatedRules[existingIndex] = nextRule
    return { learnedRule: nextRule, previousSnapshot, created: false, updatedRules }
  }

  const newRule: LearnedRoutingRule = {
    id: `learned-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    signature,
    targetFolderTemplate: targetTemplate,
    matchTokens,
    docType: doc.docType,
    confidence: 0.7,
    hits: 1,
    updatedAt: now,
  }
  updatedRules.push(newRule)
  return { learnedRule: newRule, created: true, updatedRules }
}
