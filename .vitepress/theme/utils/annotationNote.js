/**
 * annotationNote.js
 *
 * Pure SSR-safe mini-Markdown helpers and client-side contenteditable DOM
 * serializer for student highlight notes.
 *
 * Supported syntax:
 *   **bold**
 *   *italic*
 *   ***bold + italic***
 *   ~~strikethrough~~
 *   `inline code`
 *   ``` ... ``` (fenced code block)
 *   ==highlight== / ==[color]highlight==
 *   {color:name}text{/color}
 *   - bullet item (or • bullet item)
 *   1. numbered item
 */

export const NOTE_TEXT_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple']
export const NOTE_HIGHLIGHT_COLORS = ['yellow', 'green', 'blue', 'red', 'orange', 'purple']

const TEXT_COLOR_SET = new Set(NOTE_TEXT_COLORS)
const HIGHLIGHT_COLOR_SET = new Set(NOTE_HIGHLIGHT_COLORS)

const BLOCK_TAGS = new Set([
    'DIV',
    'P',
    'UL',
    'OL',
    'LI',
    'BLOCKQUOTE',
    'PRE',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
])

/**
 * Escape HTML special characters before applying inline formatting.
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
    if (!str) return ''
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

/**
 * Convert inline mini-Markdown to safe HTML.
 * Escapes HTML entities first so code snippets like <x-layout> render safely.
 * Extracts inline code spans before applying emphasis/color/highlight rules.
 * Intentionally avoids `_` delimiters so PHP/Laravel snake_case stays intact.
 *
 * @param {string} text
 * @returns {string}
 */
export function renderInlineMarkdown(text) {
    if (!text) return ''
    let html = escapeHtml(text).replace(/\u0000/g, '')

    // 1. Extract inline code spans FIRST into placeholders so inner syntax stays literal
    const codeSpans = []
    html = html.replace(
        /(?<!`)``((?:[^`]|`(?!`))+)``(?!`)|(?<!`)`([^`\n]+?)`(?!`)/g,
        (_, doubleInner, singleInner) => {
            let code = doubleInner !== undefined ? doubleInner : singleInner
            if (
                doubleInner !== undefined &&
                code.length >= 2 &&
                code.startsWith(' ') &&
                code.endsWith(' ') &&
                code.trim().length > 0
            ) {
                code = code.slice(1, -1)
            }
            const token = `\u0000CODE${codeSpans.length}\u0000`
            codeSpans.push(`<code class="ann-inline-code">${code}</code>`)
            return token
        }
    )

    // 2. Highlights: ==text== (yellow) or ==[color]text==
    html = html.replace(
        /(?<!=)==(?:\[(yellow|green|blue|red|orange|purple)\])?([^\s=](?:(?:[^=]|=(?!=))*?[^\s=])?)==(?!=)/g,
        (_, color, inner) => {
            const hl = color && HIGHLIGHT_COLOR_SET.has(color) ? color : 'yellow'
            return `<mark class="ann-hl ann-hl--${hl}" data-ann-hl="${hl}">${inner}</mark>`
        }
    )

    // 3. Semantic text color: {color:name}text{/color}
    html = html.replace(
        /\{color:(red|orange|yellow|green|blue|purple)\}((?:(?!\{\/color\}).)+?)\{\/color\}/g,
        (_, color, inner) => {
            const tc = TEXT_COLOR_SET.has(color) ? color : ''
            if (!tc) return inner
            return `<span class="ann-tc ann-tc--${tc}" data-ann-color="${tc}">${inner}</span>`
        }
    )

    // 4. Strikethrough: ~~...~~
    html = html.replace(
        /(?<!~)~~([^\s~](?:(?:(?!~~).)*?[^\s~])?)~~(?!~)/g,
        '<del>$1</del>'
    )

    // 5. Bold + italic: ***...***
    html = html.replace(
        /(?<!\*)\*\*\*([^\s*](?:.*?[^\s*])?)\*\*\*(?!\*)/g,
        '<strong><em>$1</em></strong>'
    )

    // 6. Bold: **...** (allows single * inside, e.g. **bold with *italic***)
    html = html.replace(
        /(?<!\*)\*\*([^\s](?:(?!\*\*).)*?[^\s]|[^\s*])\*\*(?!\*)/g,
        '<strong>$1</strong>'
    )

    // 7. Italic: *...* (does not match multiplication like 2 * 3 * 4)
    html = html.replace(
        /(?<!\*)\*([^\s*](?:[^*]*?[^\s*])?)\*(?!\*)/g,
        '<em>$1</em>'
    )

    // 8. Restore inline code placeholders
    if (codeSpans.length > 0) {
        html = html.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)] ?? '')
    }

    return html
}

const BULLET_LINE_RE = /^[ \t]*(?:-|•)[ \u00A0]+(.*)$/
const ORDERED_LINE_RE = /^[ \t]*\d+\.[ \u00A0]+(.*)$/
const FENCE_OPEN_RE = /^[ \t]*```/
const FENCE_CLOSE_RE = /^[ \t]*```[ \t]*$/

/**
 * Convert mini-Markdown note text into compact, SSR-safe HTML.
 *
 * @param {string} markdown
 * @param {{ forEditor?: boolean }} [options]
 * @returns {string}
 */
export function noteMarkdownToHtml(markdown, { forEditor = false } = {}) {
    if (!markdown) return ''

    const normalized = String(markdown).replace(/\r\n?/g, '\n')
    const lines = normalized.split('\n')

    const parts = []
    let bulletItems = []
    let orderedItems = []
    let inCodeBlock = false
    let codeLines = []

    const flushBullets = () => {
        if (bulletItems.length === 0) return
        const lis = bulletItems
            .map((itemText) => {
                const rendered = renderInlineMarkdown(itemText)
                return `<li>${rendered || (forEditor ? '<br>' : '')}</li>`
            })
            .join('')
        parts.push(`<ul>${lis}</ul>`)
        bulletItems = []
    }

    const flushOrdered = () => {
        if (orderedItems.length === 0) return
        const lis = orderedItems
            .map((itemText) => {
                const rendered = renderInlineMarkdown(itemText)
                return `<li>${rendered || (forEditor ? '<br>' : '')}</li>`
            })
            .join('')
        parts.push(`<ol>${lis}</ol>`)
        orderedItems = []
    }

    const flushCodeBlock = () => {
        const escaped = escapeHtml(codeLines.join('\n'))
        parts.push(`<pre class="ann-code-block"><code>${escaped || (forEditor ? '<br>' : '')}</code></pre>`)
        codeLines = []
        inCodeBlock = false
    }

    for (const line of lines) {
        if (inCodeBlock) {
            if (FENCE_CLOSE_RE.test(line)) {
                flushCodeBlock()
            } else {
                codeLines.push(line)
            }
            continue
        }

        if (FENCE_OPEN_RE.test(line)) {
            flushBullets()
            flushOrdered()
            inCodeBlock = true
            continue
        }

        const bulletMatch = line.match(BULLET_LINE_RE)
        if (bulletMatch) {
            flushOrdered()
            bulletItems.push(bulletMatch[1])
            continue
        }

        const orderedMatch = line.match(ORDERED_LINE_RE)
        if (orderedMatch) {
            flushBullets()
            orderedItems.push(orderedMatch[1])
            continue
        }

        flushBullets()
        flushOrdered()
        const rendered = renderInlineMarkdown(line)
        parts.push(`<div>${rendered || '<br>'}</div>`)
    }

    if (inCodeBlock) {
        flushCodeBlock()
    }
    flushBullets()
    flushOrdered()
    return parts.join('')
}

/**
 * Convenience helper returning initial innerHTML for AnnotationNoteEditor.
 * @param {string} markdown
 * @returns {string}
 */
export function noteMarkdownToEditorHtml(markdown) {
    return noteMarkdownToHtml(markdown, { forEditor: true })
}

// ─── Client-side contenteditable DOM -> mini-Markdown serializer ────────────

/**
 * Wrap non-whitespace core of a text segment in markdown delimiters, keeping
 * leading/trailing whitespace outside the delimiters. Splits across newlines
 * so each line remains valid standalone Markdown.
 *
 * @param {string} text
 * @param {string} open
 * @param {string} [close]
 * @returns {string}
 */
function wrapMarkdownDelimiters(text, open, close = open) {
    if (!text) return ''

    return text
        .split('\n')
        .map((line) => {
            if (!line || !line.trim()) return line
            const match = line.match(/^([ \t]*)([\s\S]*?)([ \t]*)$/)
            if (!match) return line
            const [, leading, core, trailing] = match
            if (!core) return line
            return `${leading}${open}${core}${close}${trailing}`
        })
        .join('\n')
}

function wrapInlineCode(text) {
    if (!text) return ''

    return text
        .split('\n')
        .map((line) => {
            if (!line || !line.trim()) return line
            const match = line.match(/^([ \t]*)([\s\S]*?)([ \t]*)$/)
            if (!match) return line
            const [, leading, core, trailing] = match
            if (!core) return line
            if (core.includes('`')) {
                const padded = core.startsWith('`') || core.endsWith('`') ? ` ${core} ` : core
                return `${leading}\`\`${padded}\`\`${trailing}`
            }
            return `${leading}\`${core}\`${trailing}`
        })
        .join('\n')
}

function cleanTextValue(value) {
    return (value || '').replace(/\u00A0/g, ' ').replace(/\u200B/g, '')
}

function extractPlainInlineText(node) {
    if (!node) return ''
    if (node.nodeType === 3) {
        return cleanTextValue(node.nodeValue)
    }
    if (node.nodeType !== 1) return ''
    const tag = node.tagName?.toUpperCase()
    if (tag === 'BR') return '\n'
    return Array.from(node.childNodes || []).map(extractPlainInlineText).join('')
}

function extractPreNodeText(node) {
    if (!node) return ''
    if (node.nodeType === 3) {
        return cleanTextValue(node.nodeValue)
    }
    if (node.nodeType !== 1) return ''

    const tag = node.tagName?.toUpperCase()
    if (tag === 'BR') return '\n'

    const trimmed = Array.from(node.childNodes || [])
    if (trimmed.length > 0) {
        const last = trimmed[trimmed.length - 1]
        if (last.nodeType === 1 && last.tagName?.toUpperCase() === 'BR') {
            trimmed.pop()
        }
    }

    const lines = []
    let buf = ''
    const flushBuf = () => {
        if (buf !== '') {
            lines.push(...buf.split('\n'))
            buf = ''
        }
    }

    for (const child of trimmed) {
        if (child.nodeType === 1 && BLOCK_TAGS.has(child.tagName?.toUpperCase())) {
            flushBuf()
            lines.push(...extractPreNodeText(child).split('\n'))
        } else {
            buf += extractPreNodeText(child)
        }
    }
    flushBuf()

    return lines.join('\n')
}

function serializePreElement(preEl) {
    const rawText = extractPreNodeText(preEl).replace(/\r\n?/g, '\n')
    if (!rawText || !rawText.trim()) return []
    return ['```', ...rawText.split('\n'), '```']
}

function isBoldElement(el) {
    const tag = el.tagName?.toUpperCase()
    if (tag === 'B' || tag === 'STRONG') return true
    const weight = el.style?.fontWeight
    if (!weight) return false
    if (weight === 'bold' || weight === 'bolder') return true
    const numeric = parseInt(weight, 10)
    return !Number.isNaN(numeric) && numeric >= 600
}

function isItalicElement(el) {
    const tag = el.tagName?.toUpperCase()
    if (tag === 'I' || tag === 'EM') return true
    const style = el.style?.fontStyle
    return style === 'italic' || style === 'oblique'
}

function isStrikeElement(el) {
    const tag = el.tagName?.toUpperCase()
    if (tag === 'DEL' || tag === 'S' || tag === 'STRIKE') return true
    const deco = el.style?.textDecorationLine || el.style?.textDecoration || ''
    return deco.includes('line-through')
}

function getElementClassNames(el) {
    if (el.classList && typeof el.classList[Symbol.iterator] === 'function') {
        return Array.from(el.classList)
    }
    if (typeof el.className === 'string') {
        return el.className.split(/\s+/).filter(Boolean)
    }
    return []
}

function getTextColor(el) {
    const attrColor = el.getAttribute?.('data-ann-color') || el.dataset?.annColor
    if (attrColor && TEXT_COLOR_SET.has(attrColor)) return attrColor

    for (const cls of getElementClassNames(el)) {
        if (cls.startsWith('ann-tc--')) {
            const color = cls.slice('ann-tc--'.length)
            if (TEXT_COLOR_SET.has(color)) return color
        }
    }
    return null
}

function getHighlightColor(el) {
    const attrHl = el.getAttribute?.('data-ann-hl') || el.dataset?.annHl
    if (attrHl && HIGHLIGHT_COLOR_SET.has(attrHl)) return attrHl

    for (const cls of getElementClassNames(el)) {
        if (cls.startsWith('ann-hl--')) {
            const color = cls.slice('ann-hl--'.length)
            if (HIGHLIGHT_COLOR_SET.has(color)) return color
        }
    }

    if (el.tagName?.toUpperCase() === 'MARK') return 'yellow'
    return null
}

/**
 * Collect inline content from a list of DOM nodes into text with '\n' for <br>.
 * Strips one trailing sentinel <br> if present at the end of a block.
 *
 * @param {NodeList|Node[]} childNodes
 * @param {{ stripTrailingBr?: boolean }} [options]
 * @returns {string}
 */
function serializeInlineNodes(childNodes, { stripTrailingBr = true } = {}) {
    const nodes = Array.from(childNodes || [])
    if (stripTrailingBr && nodes.length > 0) {
        const last = nodes[nodes.length - 1]
        if (last.nodeType === 1 && last.tagName?.toUpperCase() === 'BR') {
            nodes.pop()
        }
    }

    return nodes.map((node) => serializeInlineNode(node)).join('')
}

function serializeInlineNode(node) {
    if (!node) return ''

    // Text node
    if (node.nodeType === 3) {
        return cleanTextValue(node.nodeValue)
    }

    // Ignore non-element nodes (comments, etc.)
    if (node.nodeType !== 1) return ''

    const tag = node.tagName?.toUpperCase()
    if (tag === 'BR') return '\n'

    // Inline code: extract literal plain text without inner markdown wrapping
    if (tag === 'CODE') {
        const codeText = extractPlainInlineText(node)
        return codeText ? wrapInlineCode(codeText) : ''
    }

    const inner = serializeInlineNodes(node.childNodes, { stripTrailingBr: false })
    if (!inner) return ''

    let result = inner
    if (isItalicElement(node)) {
        result = wrapMarkdownDelimiters(result, '*')
    }
    if (isBoldElement(node)) {
        result = wrapMarkdownDelimiters(result, '**')
    }
    if (isStrikeElement(node)) {
        result = wrapMarkdownDelimiters(result, '~~')
    }

    const textColor = getTextColor(node)
    if (textColor) {
        result = wrapMarkdownDelimiters(result, `{color:${textColor}}`, '{/color}')
    }

    const highlightColor = getHighlightColor(node)
    if (highlightColor) {
        if (highlightColor === 'yellow') {
            result = wrapMarkdownDelimiters(result, '==')
        } else {
            result = wrapMarkdownDelimiters(result, `==[${highlightColor}]`, '==')
        }
    }

    return result
}

function serializeListItem(liNode, prefix = '- ') {
    const lines = []
    let inlineBuffer = []

    const flushInline = (stripTrailingBr = false) => {
        if (inlineBuffer.length === 0) return
        const text = serializeInlineNodes(inlineBuffer, { stripTrailingBr })
        inlineBuffer = []
        lines.push(...text.split('\n'))
    }

    const children = Array.from(liNode.childNodes || [])
    for (const child of children) {
        if (child.nodeType === 1 && BLOCK_TAGS.has(child.tagName?.toUpperCase())) {
            const tag = child.tagName.toUpperCase()
            if (tag === 'UL' || tag === 'OL') {
                flushInline(true)
                const nestedLines = serializeList(child)
                lines.push(...nestedLines)
            } else if (tag === 'PRE') {
                flushInline(false)
                lines.push(...serializePreElement(child))
            } else {
                flushInline(false)
                lines.push(...serializeBlockElement(child))
            }
        } else {
            inlineBuffer.push(child)
        }
    }
    flushInline(true)

    if (lines.length === 0) return [prefix]
    const [first, ...rest] = lines
    return [`${prefix}${first}`, ...rest]
}

function serializeList(listEl) {
    const isOrdered = listEl.tagName?.toUpperCase() === 'OL'
    const lines = []
    let index = 1
    for (const child of Array.from(listEl.childNodes || [])) {
        if (child.nodeType === 1 && child.tagName?.toUpperCase() === 'LI') {
            const prefix = isOrdered ? `${index}. ` : '- '
            lines.push(...serializeListItem(child, prefix))
            index++
        }
    }
    return lines
}

function serializeBlockElement(el) {
    const tag = el.tagName?.toUpperCase()
    if (tag === 'UL' || tag === 'OL') {
        return serializeList(el)
    }
    if (tag === 'PRE') {
        return serializePreElement(el)
    }

    const lines = []
    let inlineBuffer = []

    const flushInline = (stripTrailingBr = false) => {
        if (inlineBuffer.length === 0) return
        const text = serializeInlineNodes(inlineBuffer, { stripTrailingBr })
        inlineBuffer = []
        lines.push(...text.split('\n'))
    }

    const children = Array.from(el.childNodes || [])
    for (const child of children) {
        if (child.nodeType === 1 && BLOCK_TAGS.has(child.tagName?.toUpperCase())) {
            flushInline(false)
            lines.push(...serializeBlockElement(child))
        } else {
            inlineBuffer.push(child)
        }
    }
    flushInline(true)

    if (lines.length === 0) return ['']
    return lines
}

/**
 * Convert a contenteditable root element back into canonical mini-Markdown.
 * Returns '' if the editor contains no meaningful text, code, or list items.
 *
 * @param {HTMLElement|null} rootEl
 * @returns {string}
 */
export function editorDomToMarkdown(rootEl) {
    if (!rootEl) return ''

    const lines = []
    let inlineBuffer = []

    const flushInline = (stripTrailingBr = false) => {
        if (inlineBuffer.length === 0) return
        const text = serializeInlineNodes(inlineBuffer, { stripTrailingBr })
        inlineBuffer = []
        lines.push(...text.split('\n'))
    }

    const children = Array.from(rootEl.childNodes || [])
    for (let i = 0; i < children.length; i++) {
        const child = children[i]
        if (child.nodeType === 1 && BLOCK_TAGS.has(child.tagName?.toUpperCase())) {
            flushInline(false)
            lines.push(...serializeBlockElement(child))
        } else {
            inlineBuffer.push(child)
        }
    }
    flushInline(true)

    if (lines.length === 0 || lines.every((line) => line === '')) {
        return ''
    }

    return lines.join('\n')
}
