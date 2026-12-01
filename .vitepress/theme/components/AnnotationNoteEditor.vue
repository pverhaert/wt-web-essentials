<template>
    <div ref="rootWrapEl" class="ann-editor" @keydown="onRootKeydown">
        <div class="ann-editor__header">
            <label
                v-if="label"
                :for="id || undefined"
                class="ann-modal__label"
                @click="focus"
            >{{ label }}</label>
            <div ref="toolbarEl" class="ann-editor__toolbar" role="toolbar" aria-label="Tekstopmaak">
                <!-- Group 1: Text formatting -->
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isBold }"
                    title="Vet (Ctrl+B)"
                    aria-label="Vet"
                    :aria-pressed="isBold"
                    @mousedown.prevent="toggleFormat('bold')"
                >
                    <strong>B</strong>
                </button>
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isItalic }"
                    title="Cursief (Ctrl+I)"
                    aria-label="Cursief"
                    :aria-pressed="isItalic"
                    @mousedown.prevent="toggleFormat('italic')"
                >
                    <em>I</em>
                </button>
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isStrike }"
                    title="Doorhalen (Ctrl+Shift+X)"
                    aria-label="Doorhalen"
                    :aria-pressed="isStrike"
                    @mousedown.prevent="toggleFormat('strikeThrough')"
                >
                    <s>S</s>
                </button>

                <span class="ann-editor__divider" aria-hidden="true"></span>

                <!-- Group 2: Code formatting -->
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isInlineCode }"
                    title="Inline code (Ctrl+E)"
                    aria-label="Inline code"
                    :aria-pressed="isInlineCode"
                    @mousedown.prevent="toggleInlineCode"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polyline points="16 18 22 12 16 6"/>
                        <polyline points="8 6 2 12 8 18"/>
                    </svg>
                </button>
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isCodeBlock }"
                    title="Codeblok (Ctrl+Shift+E of ``` + Enter)"
                    aria-label="Codeblok"
                    :aria-pressed="isCodeBlock"
                    @mousedown.prevent="toggleCodeBlock"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="16" rx="2"/>
                        <polyline points="9 9 6.5 12 9 15"/>
                        <polyline points="15 9 17.5 12 15 15"/>
                        <line x1="13" y1="8.5" x2="11" y2="15.5"/>
                    </svg>
                </button>

                <span class="ann-editor__divider" aria-hidden="true"></span>

                <!-- Group 3: Lists -->
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isBullet }"
                    title="Opsomming (- + spatie)"
                    aria-label="Opsomming"
                    :aria-pressed="isBullet"
                    @mousedown.prevent="toggleBullet"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="9" y1="6" x2="20" y2="6"/>
                        <line x1="9" y1="12" x2="20" y2="12"/>
                        <line x1="9" y1="18" x2="20" y2="18"/>
                        <circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/>
                        <circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/>
                        <circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/>
                    </svg>
                </button>
                <button
                    type="button"
                    class="ann-editor__tool-btn"
                    :class="{ 'ann-editor__tool-btn--active': isNumbered }"
                    title="Genummerde lijst (1. + spatie)"
                    aria-label="Genummerde lijst"
                    :aria-pressed="isNumbered"
                    @mousedown.prevent="toggleNumberedList"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="10" y1="6" x2="21" y2="6"/>
                        <line x1="10" y1="12" x2="21" y2="12"/>
                        <line x1="10" y1="18" x2="21" y2="18"/>
                        <path d="M4 6h1v4"/>
                        <path d="M4 10h2"/>
                        <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>
                    </svg>
                </button>

                <span class="ann-editor__divider" aria-hidden="true"></span>

                <!-- Group 4: Text color & Highlight pickers -->
                <div class="ann-editor__picker-wrap">
                    <button
                        type="button"
                        class="ann-editor__tool-btn ann-editor__color-btn"
                        :class="{ 'ann-editor__tool-btn--active': Boolean(activeTextColor) || openPicker === 'color' }"
                        title="Tekstkleur"
                        aria-label="Tekstkleur"
                        aria-haspopup="true"
                        :aria-expanded="openPicker === 'color'"
                        @mousedown.prevent="togglePicker('color')"
                    >
                        <span class="ann-editor__color-letter">A</span>
                        <span
                            class="ann-editor__color-bar"
                            :style="{ backgroundColor: TEXT_COLOR_SWATCHES[activeTextColor] || 'currentColor' }"
                        ></span>
                    </button>

                    <div
                        v-if="openPicker === 'color'"
                        class="ann-editor__picker-popover"
                        role="menu"
                        aria-label="Tekstkleuren"
                        @mousedown.prevent
                    >
                        <button
                            type="button"
                            class="ann-editor__swatch ann-editor__swatch--reset"
                            :class="{ 'ann-editor__swatch--active': !activeTextColor }"
                            title="Standaardkleur"
                            aria-label="Standaardkleur"
                            @mousedown.prevent="applyTextColor('')"
                        >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                            </svg>
                        </button>
                        <button
                            v-for="color in NOTE_TEXT_COLORS"
                            :key="color"
                            type="button"
                            class="ann-editor__swatch"
                            :class="{ 'ann-editor__swatch--active': activeTextColor === color }"
                            :style="{ backgroundColor: TEXT_COLOR_SWATCHES[color] }"
                            :title="COLOR_LABELS_NL[color] || color"
                            :aria-label="COLOR_LABELS_NL[color] || color"
                            @mousedown.prevent="applyTextColor(color)"
                        ></button>
                    </div>
                </div>

                <div class="ann-editor__picker-wrap">
                    <button
                        type="button"
                        class="ann-editor__tool-btn ann-editor__color-btn"
                        :class="{ 'ann-editor__tool-btn--active': Boolean(activeHighlight) || openPicker === 'highlight' }"
                        title="Tekst markeren"
                        aria-label="Tekst markeren"
                        aria-haspopup="true"
                        :aria-expanded="openPicker === 'highlight'"
                        @mousedown.prevent="togglePicker('highlight')"
                    >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="m9 11-6 6v3h9l3-3"/>
                            <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>
                        </svg>
                        <span
                            class="ann-editor__color-bar"
                            :style="{ backgroundColor: HIGHLIGHT_COLOR_SWATCHES[activeHighlight] || '#fde047' }"
                        ></span>
                    </button>

                    <div
                        v-if="openPicker === 'highlight'"
                        class="ann-editor__picker-popover"
                        role="menu"
                        aria-label="Markeerkleuren"
                        @mousedown.prevent
                    >
                        <button
                            type="button"
                            class="ann-editor__swatch ann-editor__swatch--reset"
                            :class="{ 'ann-editor__swatch--active': !activeHighlight }"
                            title="Markering wissen"
                            aria-label="Markering wissen"
                            @mousedown.prevent="applyHighlight('')"
                        >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                            </svg>
                        </button>
                        <button
                            v-for="color in NOTE_HIGHLIGHT_COLORS"
                            :key="color"
                            type="button"
                            class="ann-editor__swatch"
                            :class="{ 'ann-editor__swatch--active': activeHighlight === color }"
                            :style="{ backgroundColor: HIGHLIGHT_COLOR_SWATCHES[color] }"
                            :title="COLOR_LABELS_NL[color] || color"
                            :aria-label="COLOR_LABELS_NL[color] || color"
                            @mousedown.prevent="applyHighlight(color)"
                        ></button>
                    </div>
                </div>
            </div>
        </div>

        <div
            :id="id || undefined"
            ref="editorEl"
            class="ann-editor__content ann-note-content"
            :class="{
                'ann-editor__content--compact': compact,
                'ann-editor__content--empty': isEmpty,
            }"
            contenteditable="true"
            role="textbox"
            aria-multiline="true"
            :aria-label="label || 'Notitie'"
            :data-placeholder="placeholder"
            spellcheck="true"
            @input="onInput"
            @keydown="onKeydown"
            @keyup="updateActiveStates"
            @mouseup="updateActiveStates"
            @focus="onFocus"
            @paste="onPaste"
        ></div>

        <p v-if="showHint" class="ann-modal__hint">
            Ctrl + B vet · Ctrl + I cursief · Ctrl + E code · - / 1. lijsten · Ctrl + Enter om op te slaan
        </p>
    </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import {
    NOTE_TEXT_COLORS,
    NOTE_HIGHLIGHT_COLORS,
    noteMarkdownToEditorHtml,
    editorDomToMarkdown,
} from '../utils/annotationNote.js'

const TEXT_COLOR_SWATCHES = {
    red: '#ef4444',
    orange: '#f97316',
    yellow: '#eab308',
    green: '#22c55e',
    blue: '#3b82f6',
    purple: '#a855f7',
}

const HIGHLIGHT_COLOR_SWATCHES = {
    yellow: '#fde047',
    green: '#86efac',
    blue: '#93c5fd',
    red: '#fca5a5',
    orange: '#fdba74',
    purple: '#d8b4fe',
}

const TEXT_COLOR_SET = new Set(NOTE_TEXT_COLORS)
const HIGHLIGHT_COLOR_SET = new Set(NOTE_HIGHLIGHT_COLORS)

const COLOR_LABELS_NL = {
    red: 'Rood',
    orange: 'Oranje',
    yellow: 'Geel',
    green: 'Groen',
    blue: 'Blauw',
    purple: 'Paars',
}

const props = defineProps({
    modelValue: {
        type: String,
        default: '',
    },
    id: {
        type: String,
        default: '',
    },
    label: {
        type: String,
        default: '',
    },
    placeholder: {
        type: String,
        default: 'Voeg een notitie toe... (optioneel)',
    },
    compact: {
        type: Boolean,
        default: false,
    },
    showHint: {
        type: Boolean,
        default: true,
    },
})

const emit = defineEmits(['update:modelValue', 'submit'])

const rootWrapEl = ref(null)
const toolbarEl = ref(null)
const editorEl = ref(null)
const isEmpty = ref(!props.modelValue)
const isBold = ref(false)
const isItalic = ref(false)
const isStrike = ref(false)
const isInlineCode = ref(false)
const isCodeBlock = ref(false)
const isBullet = ref(false)
const isNumbered = ref(false)
const activeTextColor = ref('')
const activeHighlight = ref('')
const openPicker = ref(null) // null | 'color' | 'highlight'

let lastEmittedValue = props.modelValue ?? ''
let savedRange = null

const BLOCK_CONTAINER_TAGS = new Set([
    'DIV', 'P', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
])

function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''
}

function setEditorHtml(markdown) {
    if (!editorEl.value) return
    const value = markdown || ''
    editorEl.value.innerHTML = noteMarkdownToEditorHtml(value)
    isEmpty.value = !value
}

watch(
    () => props.modelValue,
    (newVal) => {
        const normalized = newVal ?? ''
        if (normalized === lastEmittedValue) return
        lastEmittedValue = normalized
        setEditorHtml(normalized)
    }
)

function syncFromDom() {
    if (!editorEl.value) return
    const md = editorDomToMarkdown(editorEl.value)
    isEmpty.value = !md
    if (md !== lastEmittedValue) {
        lastEmittedValue = md
        emit('update:modelValue', md)
    }
}

function getElementFromNode(node) {
    if (!node) return null
    return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement
}

function getEditorSelectionRange() {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || !editorEl.value) return null
    const range = selection.getRangeAt(0)
    if (!editorEl.value.contains(range.commonAncestorContainer)) return null
    return { selection, range }
}

function updateActiveStates() {
    if (typeof document === 'undefined' || !editorEl.value) return
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || !editorEl.value.contains(selection.anchorNode)) {
        isBold.value = false
        isItalic.value = false
        isStrike.value = false
        isInlineCode.value = false
        isCodeBlock.value = false
        isBullet.value = false
        isNumbered.value = false
        activeTextColor.value = ''
        activeHighlight.value = ''
        return
    }

    const anchorEl = getElementFromNode(selection.anchorNode)
    const inPre = Boolean(anchorEl?.closest('pre'))
    isCodeBlock.value = inPre
    isInlineCode.value = !inPre && Boolean(anchorEl?.closest('code'))

    const colorEl = !inPre ? anchorEl?.closest('[data-ann-color]') : null
    const rawColor = colorEl?.getAttribute('data-ann-color') || ''
    activeTextColor.value = TEXT_COLOR_SET.has(rawColor) ? rawColor : ''

    const hlEl = !inPre ? anchorEl?.closest('mark, [data-ann-hl]') : null
    const rawHl = hlEl ? (hlEl.getAttribute('data-ann-hl') || 'yellow') : ''
    activeHighlight.value = HIGHLIGHT_COLOR_SET.has(rawHl) ? rawHl : ''

    if (inPre) {
        isBold.value = false
        isItalic.value = false
        isStrike.value = false
        isBullet.value = false
        isNumbered.value = false
        return
    }

    try {
        isBold.value = document.queryCommandState('bold')
        isItalic.value = document.queryCommandState('italic')
        isStrike.value =
            document.queryCommandState('strikeThrough') ||
            Boolean(anchorEl?.closest('del, s, strike'))
        isBullet.value = document.queryCommandState('insertUnorderedList')
        isNumbered.value = document.queryCommandState('insertOrderedList')
    } catch {
        isBold.value = false
        isItalic.value = false
        isStrike.value = Boolean(anchorEl?.closest('del, s, strike'))
        isBullet.value = false
        isNumbered.value = false
    }
}

function ensureFocus() {
    if (!editorEl.value) return
    if (document.activeElement !== editorEl.value) {
        editorEl.value.focus()
    }
}

function toggleFormat(command) {
    openPicker.value = null
    ensureFocus()
    const selInfo = getEditorSelectionRange()
    if (selInfo && getElementFromNode(selInfo.range.commonAncestorContainer)?.closest('pre')) {
        updateActiveStates()
        return
    }
    try {
        document.execCommand(command, false, null)
    } catch {}
    syncFromDom()
    updateActiveStates()
}

function toggleBullet() {
    openPicker.value = null
    ensureFocus()
    const selInfo = getEditorSelectionRange()
    if (selInfo && getElementFromNode(selInfo.range.commonAncestorContainer)?.closest('pre')) {
        updateActiveStates()
        return
    }
    try {
        document.execCommand('insertUnorderedList', false, null)
    } catch {}
    syncFromDom()
    updateActiveStates()
}

function toggleNumberedList() {
    openPicker.value = null
    ensureFocus()
    const selInfo = getEditorSelectionRange()
    if (selInfo && getElementFromNode(selInfo.range.commonAncestorContainer)?.closest('pre')) {
        updateActiveStates()
        return
    }
    try {
        document.execCommand('insertOrderedList', false, null)
    } catch {}
    syncFromDom()
    updateActiveStates()
}

// ─── Inline wrapper helpers (<code>, <mark>, <span data-ann-color>) ────────

function getEnclosingBlock(node) {
    const root = editorEl.value
    let cur = getElementFromNode(node)
    while (cur && cur !== root) {
        if (BLOCK_CONTAINER_TAGS.has(cur.tagName) || cur.tagName === 'LI') {
            return cur
        }
        cur = cur.parentElement
    }
    return root
}

function isAtEndOfBlock(node, blockEl) {
    let cur = node
    while (cur && cur !== blockEl) {
        let next = cur.nextSibling
        while (next) {
            if (next.nodeType === Node.ELEMENT_NODE && next.tagName === 'BR') {
                next = next.nextSibling
                continue
            }
            if (next.nodeType === Node.TEXT_NODE && !(next.nodeValue || '').replace(/\u200B/g, '')) {
                next = next.nextSibling
                continue
            }
            return false
        }
        cur = cur.parentNode
    }
    return true
}

function ensureTrailingZeroWidthSpace(wrapperEl) {
    const block = getEnclosingBlock(wrapperEl)
    if (!block || !isAtEndOfBlock(wrapperEl, block)) return null

    const next = wrapperEl.nextSibling
    if (next && next.nodeType === Node.TEXT_NODE) {
        if (!next.nodeValue) next.nodeValue = '\u200B'
        return next
    }
    const zwsp = document.createTextNode('\u200B')
    wrapperEl.parentNode.insertBefore(zwsp, wrapperEl.nextSibling)
    return zwsp
}

function unwrapElementPreservingChildren(el) {
    const parent = el.parentNode
    if (!parent) return []
    const moved = []
    while (el.firstChild) {
        const child = el.firstChild
        parent.insertBefore(child, el)
        moved.push(child)
    }
    el.remove()
    return moved
}

function exitInlineAncestor(ancestorEl, range, selection) {
    const parent = ancestorEl.parentNode
    if (!parent) return

    const cleanText = (ancestorEl.textContent || '').replace(/\u200B/g, '')
    if (!cleanText) {
        const zwsp = document.createTextNode('\u200B')
        parent.insertBefore(zwsp, ancestorEl)
        ancestorEl.remove()
        const newRange = document.createRange()
        newRange.setStart(zwsp, 1)
        newRange.collapse(true)
        selection.removeAllRanges()
        selection.addRange(newRange)
        return
    }

    const afterRange = document.createRange()
    afterRange.setStart(range.startContainer, range.startOffset)
    afterRange.setEnd(ancestorEl, ancestorEl.childNodes.length)
    const afterFrag = afterRange.extractContents()

    const afterText = (afterFrag.textContent || '').replace(/\u200B/g, '')
    if (afterText) {
        const trailingEl = ancestorEl.cloneNode(false)
        trailingEl.appendChild(afterFrag)
        parent.insertBefore(trailingEl, ancestorEl.nextSibling)
    }

    const beforeText = (ancestorEl.textContent || '').replace(/\u200B/g, '')
    if (!beforeText) {
        ancestorEl.remove()
    }

    const exitText = document.createTextNode('\u200B')
    if (ancestorEl.parentNode) {
        parent.insertBefore(exitText, ancestorEl.nextSibling)
    } else if (parent.firstChild) {
        parent.insertBefore(exitText, parent.firstChild)
    } else {
        parent.appendChild(exitText)
    }

    const newRange = document.createRange()
    newRange.setStart(exitText, 1)
    newRange.collapse(true)
    selection.removeAllRanges()
    selection.addRange(newRange)
}

function splitAndUnwrapAncestorRange(ancestorEl, range, selection) {
    const parent = ancestorEl.parentNode
    if (!parent) return []

    const beforeRange = document.createRange()
    beforeRange.setStart(ancestorEl, 0)
    beforeRange.setEnd(range.startContainer, range.startOffset)
    const beforeFrag = beforeRange.extractContents()

    const afterRange = document.createRange()
    afterRange.setStart(range.endContainer, range.endOffset)
    afterRange.setEnd(ancestorEl, ancestorEl.childNodes.length)
    const afterFrag = afterRange.extractContents()

    if ((beforeFrag.textContent || '').replace(/\u200B/g, '')) {
        const beforeEl = ancestorEl.cloneNode(false)
        beforeEl.appendChild(beforeFrag)
        parent.insertBefore(beforeEl, ancestorEl)
    }

    const moved = unwrapElementPreservingChildren(ancestorEl)

    if ((afterFrag.textContent || '').replace(/\u200B/g, '')) {
        const afterEl = ancestorEl.cloneNode(false)
        afterEl.appendChild(afterFrag)
        const refNode = moved.length > 0 ? moved[moved.length - 1].nextSibling : null
        parent.insertBefore(afterEl, refNode)
    }

    if (moved.length > 0) {
        const newRange = document.createRange()
        newRange.setStartBefore(moved[0])
        newRange.setEndAfter(moved[moved.length - 1])
        selection.removeAllRanges()
        selection.addRange(newRange)
    }
    return moved
}

function getSelectedTextNodes(range) {
    if (range.startContainer === range.endContainer) {
        if (range.startContainer.nodeType !== Node.TEXT_NODE) return []
        return [range.startContainer]
    }

    const ancestor = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement
    if (!ancestor) return []

    const textNodes = []
    const walker = document.createTreeWalker(ancestor, NodeFilter.SHOW_TEXT)
    let node
    while ((node = walker.nextNode())) {
        try {
            if (range.intersectsNode(node)) {
                textNodes.push(node)
            }
        } catch {}
    }
    return textNodes
}

function splitRangeTextBoundaries(range) {
    if (range.endContainer.nodeType === Node.TEXT_NODE && range.endOffset < range.endContainer.nodeValue.length) {
        range.endContainer.splitText(range.endOffset)
    }
    if (range.startContainer.nodeType === Node.TEXT_NODE && range.startOffset > 0) {
        const newStart = range.startContainer.splitText(range.startOffset)
        const wasSame = range.startContainer === range.endContainer
        range.setStart(newStart, 0)
        if (wasSame) {
            range.setEnd(newStart, newStart.nodeValue.length)
        }
    }
}

function unwrapSameSelectorInRange(selector, range, selection) {
    splitRangeTextBoundaries(range)
    const textNodes = getSelectedTextNodes(range)
    const wrappersToUnwrap = new Set()

    for (const tn of textNodes) {
        const match = getElementFromNode(tn)?.closest(selector)
        if (match && editorEl.value.contains(match)) {
            wrappersToUnwrap.add(match)
        }
    }

    if (wrappersToUnwrap.size === 0) return

    // If selection lies within a single wrapper, split around the range cleanly
    if (wrappersToUnwrap.size === 1) {
        const [only] = Array.from(wrappersToUnwrap)
        if (only.contains(range.startContainer) && only.contains(range.endContainer)) {
            splitAndUnwrapAncestorRange(only, range, selection)
            return
        }
    }

    const movedNodes = []
    for (const el of wrappersToUnwrap) {
        movedNodes.push(...unwrapElementPreservingChildren(el))
    }
    if (movedNodes.length > 0 && textNodes.length > 0) {
        const newRange = document.createRange()
        newRange.setStartBefore(textNodes[0])
        newRange.setEndAfter(textNodes[textNodes.length - 1])
        selection.removeAllRanges()
        selection.addRange(newRange)
    }
}

function wrapNonCollapsedSelection(range, selection, createWrapper, { stripNestedFormatting = false } = {}) {
    splitRangeTextBoundaries(range)
    const textNodes = getSelectedTextNodes(range).filter((t) => {
        if (getElementFromNode(t)?.closest('pre')) return false
        return (t.nodeValue || '').replace(/\u200B/g, '').length > 0
    })

    if (textNodes.length === 0) return

    const createdWrappers = []
    for (const textNode of textNodes) {
        let handled = false
        if (stripNestedFormatting) {
            let parent = textNode.parentElement
            while (
                parent &&
                parent !== editorEl.value &&
                !BLOCK_CONTAINER_TAGS.has(parent.tagName) &&
                parent.tagName !== 'LI'
            ) {
                const grandParent = parent.parentNode
                if (!grandParent) break
                const wrapper = createWrapper()
                wrapper.textContent = textNode.nodeValue
                if (parent.childNodes.length === 1) {
                    grandParent.replaceChild(wrapper, parent)
                } else {
                    parent.replaceChild(wrapper, textNode)
                    unwrapElementPreservingChildren(parent)
                }
                createdWrappers.push(wrapper)
                handled = true
                break
            }
        }
        if (handled) continue

        const wrapper = createWrapper()
        textNode.parentNode.insertBefore(wrapper, textNode)
        wrapper.appendChild(textNode)
        createdWrappers.push(wrapper)
    }

    if (createdWrappers.length > 0) {
        const lastWrapper = createdWrappers[createdWrappers.length - 1]
        ensureTrailingZeroWidthSpace(lastWrapper)
        const newRange = document.createRange()
        newRange.setStartBefore(createdWrappers[0])
        newRange.setEndAfter(lastWrapper)
        selection.removeAllRanges()
        selection.addRange(newRange)
    }
}

function insertCollapsedWrapper(range, selection, createWrapper) {
    const wrapper = createWrapper()
    const innerZwsp = document.createTextNode('\u200B')
    wrapper.appendChild(innerZwsp)

    range.deleteContents()
    range.insertNode(wrapper)
    ensureTrailingZeroWidthSpace(wrapper)

    const newRange = document.createRange()
    newRange.setStart(innerZwsp, 1)
    newRange.collapse(true)
    selection.removeAllRanges()
    selection.addRange(newRange)
}

function isRangeMultiLine(range) {
    const text = range.toString()
    if (text.includes('\n')) return true
    const frag = range.cloneContents()
    if (frag.querySelector('br, div, p, li, ul, ol')) return true
    return getEnclosingBlock(range.startContainer) !== getEnclosingBlock(range.endContainer)
}

function toggleInlineCode() {
    openPicker.value = null
    ensureFocus()
    const selInfo = getEditorSelectionRange()
    if (!selInfo) return
    const { selection, range } = selInfo

    const preEl = getElementFromNode(range.commonAncestorContainer)?.closest('pre')
    if (preEl && editorEl.value.contains(preEl)) {
        toggleCodeBlock()
        return
    }

    if (!range.collapsed && isRangeMultiLine(range)) {
        toggleCodeBlock()
        return
    }

    const createCode = () => {
        const el = document.createElement('code')
        el.className = 'ann-inline-code'
        return el
    }

    if (range.collapsed) {
        const existing = getElementFromNode(range.startContainer)?.closest('code')
        if (existing && editorEl.value.contains(existing)) {
            exitInlineAncestor(existing, range, selection)
        } else {
            insertCollapsedWrapper(range, selection, createCode)
        }
        syncFromDom()
        updateActiveStates()
        return
    }

    const startCode = getElementFromNode(range.startContainer)?.closest('code')
    const endCode = getElementFromNode(range.endContainer)?.closest('code')
    if (startCode && startCode === endCode && editorEl.value.contains(startCode)) {
        splitAndUnwrapAncestorRange(startCode, range, selection)
    } else {
        unwrapSameSelectorInRange('code', range, selection)
        const updated = getEditorSelectionRange()
        if (updated) {
            wrapNonCollapsedSelection(updated.range, updated.selection, createCode, {
                stripNestedFormatting: true,
            })
        }
    }

    syncFromDom()
    updateActiveStates()
}

function togglePicker(kind) {
    if (openPicker.value === kind) {
        openPicker.value = null
        return
    }
    const selInfo = getEditorSelectionRange()
    savedRange = selInfo ? selInfo.range.cloneRange() : null
    openPicker.value = kind
}

function applyAttributeStyle({ value, selector, attrName, getCurrentValue, createWrapper }) {
    openPicker.value = null
    ensureFocus()

    const selection = window.getSelection()
    if (savedRange && selection && editorEl.value?.contains(savedRange.commonAncestorContainer)) {
        selection.removeAllRanges()
        selection.addRange(savedRange)
    }
    savedRange = null

    const selInfo = getEditorSelectionRange()
    if (!selInfo) return
    const { range } = selInfo

    if (getElementFromNode(range.commonAncestorContainer)?.closest('pre')) {
        updateActiveStates()
        return
    }

    if (range.collapsed) {
        const existing = getElementFromNode(range.startContainer)?.closest(selector)
        const currentValue = existing ? getCurrentValue(existing) : ''
        if (existing && editorEl.value.contains(existing)) {
            exitInlineAncestor(existing, range, selection)
            if (value && value !== currentValue) {
                const nextSel = getEditorSelectionRange()
                if (nextSel) {
                    insertCollapsedWrapper(nextSel.range, nextSel.selection, () => createWrapper(value))
                }
            }
        } else if (value) {
            insertCollapsedWrapper(range, selection, () => createWrapper(value))
        }
        syncFromDom()
        updateActiveStates()
        return
    }

    const startAncestor = getElementFromNode(range.startContainer)?.closest(selector)
    const endAncestor = getElementFromNode(range.endContainer)?.closest(selector)
    const singleSameColor =
        startAncestor &&
        startAncestor === endAncestor &&
        editorEl.value.contains(startAncestor) &&
        (!value || getCurrentValue(startAncestor) === value)

    if (singleSameColor) {
        splitAndUnwrapAncestorRange(startAncestor, range, selection)
    } else {
        unwrapSameSelectorInRange(selector, range, selection)
        if (value) {
            const updated = getEditorSelectionRange()
            if (updated) {
                wrapNonCollapsedSelection(updated.range, updated.selection, () => createWrapper(value))
            }
        }
    }

    syncFromDom()
    updateActiveStates()
}

function applyTextColor(color) {
    applyAttributeStyle({
        value: color,
        selector: '[data-ann-color]',
        attrName: 'data-ann-color',
        getCurrentValue: (el) => el.getAttribute('data-ann-color') || '',
        createWrapper: (c) => {
            const el = document.createElement('span')
            el.className = `ann-tc ann-tc--${c}`
            el.setAttribute('data-ann-color', c)
            return el
        },
    })
}

function applyHighlight(color) {
    applyAttributeStyle({
        value: color,
        selector: 'mark, [data-ann-hl]',
        attrName: 'data-ann-hl',
        getCurrentValue: (el) => el.getAttribute('data-ann-hl') || 'yellow',
        createWrapper: (c) => {
            const el = document.createElement('mark')
            el.className = `ann-hl ann-hl--${c}`
            el.setAttribute('data-ann-hl', c)
            return el
        },
    })
}

// ─── Code block helpers (<pre class="ann-code-block"><code>) ──────────────

function fragmentToPlainText(fragment) {
    const temp = document.createElement('div')
    temp.appendChild(fragment.cloneNode(true))
    const lines = []
    let buffer = ''

    const flush = () => {
        lines.push(buffer.replace(/\u200B/g, '').replace(/\u00A0/g, ' '))
        buffer = ''
    }

    function walk(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            buffer += node.nodeValue || ''
            return
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return
        const tag = node.tagName.toUpperCase()
        if (tag === 'BR') {
            flush()
            return
        }
        const isBlock = BLOCK_CONTAINER_TAGS.has(tag) || tag === 'LI'
        if (isBlock && buffer.length > 0) {
            flush()
        }
        for (const child of Array.from(node.childNodes)) {
            walk(child)
        }
        if (isBlock) {
            flush()
        }
    }

    for (const child of Array.from(temp.childNodes)) {
        walk(child)
    }
    if (buffer.length > 0 || lines.length === 0) {
        flush()
    }
    while (lines.length > 1 && lines[lines.length - 1] === '') {
        lines.pop()
    }
    return lines.join('\n')
}

function createCodeBlockElement(text = '') {
    const pre = document.createElement('pre')
    pre.className = 'ann-code-block'
    const code = document.createElement('code')
    if (text) {
        code.appendChild(document.createTextNode(text))
    }
    code.appendChild(document.createElement('br'))
    pre.appendChild(code)
    return { pre, code }
}

function ensureDivAfterPre(preEl) {
    const root = editorEl.value
    if (!root) return null
    if (!preEl.nextSibling) {
        const div = document.createElement('div')
        div.appendChild(document.createElement('br'))
        root.appendChild(div)
        return div
    }
    return preEl.nextSibling
}

function ensureDivBeforePre(preEl) {
    const root = editorEl.value
    if (!root) return null
    if (!preEl.previousSibling) {
        const div = document.createElement('div')
        div.appendChild(document.createElement('br'))
        root.insertBefore(div, preEl)
        return div
    }
    return preEl.previousSibling
}

function ensureCodeSentinelBr(codeEl) {
    const last = codeEl.lastChild
    if (!last || last.nodeType !== Node.ELEMENT_NODE || last.tagName !== 'BR') {
        codeEl.appendChild(document.createElement('br'))
    }
}

function placeCaretInsideCode(codeEl, atStart = false) {
    const selection = window.getSelection()
    if (!selection) return
    const range = document.createRange()

    const first = codeEl.firstChild
    if (first && first.nodeType === Node.TEXT_NODE) {
        range.setStart(first, atStart ? 0 : first.nodeValue.length)
    } else {
        range.setStart(codeEl, 0)
    }
    range.collapse(true)
    selection.removeAllRanges()
    selection.addRange(range)
}

function insertPreAtSelection(range, text) {
    const root = editorEl.value
    if (!root) return

    const { pre, code } = createCodeBlockElement(text)

    let topNode = range.startContainer
    while (topNode && topNode.parentNode !== root) {
        topNode = topNode.parentNode
    }

    if (topNode && topNode.parentNode === root) {
        const isBlockTop = topNode.nodeType === Node.ELEMENT_NODE &&
            (BLOCK_CONTAINER_TAGS.has(topNode.tagName) || topNode.tagName === 'UL' || topNode.tagName === 'OL')

        if (isBlockTop) {
            const cleaned = (topNode.textContent || '').replace(/\u200B/g, '').trim()
            if (!cleaned) {
                root.replaceChild(pre, topNode)
            } else {
                root.insertBefore(pre, topNode.nextSibling)
            }
        } else {
            root.insertBefore(pre, topNode.nextSibling)
        }
    } else {
        root.appendChild(pre)
    }

    ensureDivAfterPre(pre)
    placeCaretInsideCode(code, false)
}

function unwrapPreToDivs(preEl) {
    const root = editorEl.value
    const selection = window.getSelection()
    if (!root || !selection) return

    const codeEl = preEl.querySelector('code') || preEl
    const rawText = (codeEl.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' ')
    const lines = rawText ? rawText.split('\n') : ['']

    let firstDiv = null
    for (const line of lines) {
        const div = document.createElement('div')
        if (line) {
            div.textContent = line
        } else {
            div.appendChild(document.createElement('br'))
        }
        root.insertBefore(div, preEl)
        if (!firstDiv) firstDiv = div
    }

    preEl.remove()

    if (firstDiv) {
        const newRange = document.createRange()
        if (firstDiv.firstChild && firstDiv.firstChild.nodeType === Node.TEXT_NODE) {
            newRange.setStart(firstDiv.firstChild, firstDiv.firstChild.nodeValue.length)
        } else {
            newRange.setStart(firstDiv, 0)
        }
        newRange.collapse(true)
        selection.removeAllRanges()
        selection.addRange(newRange)
    }
}

function toggleCodeBlock() {
    openPicker.value = null
    ensureFocus()
    const selInfo = getEditorSelectionRange()
    if (!selInfo) return
    const { range } = selInfo

    const existingPre = getElementFromNode(range.startContainer)?.closest('pre')
    if (existingPre && editorEl.value.contains(existingPre)) {
        unwrapPreToDivs(existingPre)
        syncFromDom()
        updateActiveStates()
        return
    }

    if (!range.collapsed) {
        const extracted = range.extractContents()
        const text = fragmentToPlainText(extracted)
        insertPreAtSelection(range, text)
        syncFromDom()
        updateActiveStates()
        return
    }

    const ctx = findLineContext(range)
    const blockEl = getEnclosingBlock(range.startContainer)
    let lineText = ''

    if (ctx && ctx.blockContainer !== editorEl.value && !ctx.precedingBreak) {
        lineText = (ctx.blockContainer.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' ')
        ctx.blockContainer.textContent = ''
    } else if (blockEl && blockEl !== editorEl.value && blockEl.tagName !== 'LI') {
        lineText = (blockEl.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' ')
        blockEl.textContent = ''
    } else if (ctx && ctx.lineRange) {
        lineText = ctx.prefixText
        ctx.lineRange.deleteContents()
    }

    insertPreAtSelection(range, lineText)
    syncFromDom()
    updateActiveStates()
}

function getPreCursorOffsets(codeEl, range) {
    const beforeRange = document.createRange()
    beforeRange.setStart(codeEl, 0)
    beforeRange.setEnd(range.startContainer, range.startOffset)
    const beforeText = beforeRange.toString().replace(/\u200B/g, '')

    const afterRange = document.createRange()
    afterRange.setStart(range.endContainer, range.endOffset)
    afterRange.setEnd(codeEl, codeEl.childNodes.length)
    const afterText = afterRange.toString().replace(/\u200B/g, '')

    return { beforeText, afterText }
}

function setPreCodeText(codeEl, text, caretOffset) {
    const selection = window.getSelection()
    codeEl.textContent = ''
    const tn = document.createTextNode(text)
    codeEl.appendChild(tn)
    ensureCodeSentinelBr(codeEl)
    if (selection) {
        const newRange = document.createRange()
        newRange.setStart(tn, Math.min(caretOffset, tn.nodeValue.length))
        newRange.collapse(true)
        selection.removeAllRanges()
        selection.addRange(newRange)
    }
}

function handleCodeBlockKeydown(e, preEl, range) {
    const codeEl = preEl.querySelector('code') || preEl
    const selection = window.getSelection()
    if (!selection) return false

    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        e.stopPropagation()

        const { beforeText, afterText } = getPreCursorOffsets(codeEl, range)

        // Shift+Enter or Enter on a trailing empty line exits the code block cleanly
        if (e.shiftKey || (!afterText && beforeText.endsWith('\n'))) {
            if (!e.shiftKey && beforeText.endsWith('\n')) {
                codeEl.textContent = beforeText.slice(0, -1)
                ensureCodeSentinelBr(codeEl)
            }
            const nextEl = ensureDivAfterPre(preEl)
            const nextRange = document.createRange()
            if (nextEl) {
                nextRange.setStart(nextEl, 0)
            } else {
                nextRange.setStartAfter(preEl)
            }
            nextRange.collapse(true)
            selection.removeAllRanges()
            selection.addRange(nextRange)
            syncFromDom()
            updateActiveStates()
            return true
        }

        const nextText = `${beforeText}\n${afterText}`
        setPreCodeText(codeEl, nextText, beforeText.length + 1)
        syncFromDom()
        updateActiveStates()
        return true
    }

    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        e.stopPropagation()

        const { beforeText, afterText } = getPreCursorOffsets(codeEl, range)
        const nextBefore = `${beforeText}  `
        setPreCodeText(codeEl, `${nextBefore}${afterText}`, nextBefore.length)
        syncFromDom()
        updateActiveStates()
        return true
    }

    if (e.key === 'Backspace' && range.collapsed) {
        const fullText = (codeEl.textContent || '').replace(/\u200B/g, '')
        if (!fullText) {
            e.preventDefault()
            e.stopPropagation()
            const div = document.createElement('div')
            div.appendChild(document.createElement('br'))
            preEl.parentNode.replaceChild(div, preEl)

            const newRange = document.createRange()
            newRange.setStart(div, 0)
            newRange.collapse(true)
            selection.removeAllRanges()
            selection.addRange(newRange)

            syncFromDom()
            updateActiveStates()
            return true
        }
    }

    if (e.key === 'ArrowDown' && range.collapsed && !preEl.nextSibling) {
        const { afterText } = getPreCursorOffsets(codeEl, range)
        if (!afterText.includes('\n')) {
            e.preventDefault()
            const nextDiv = ensureDivAfterPre(preEl)
            if (nextDiv) {
                const newRange = document.createRange()
                newRange.setStart(nextDiv, 0)
                newRange.collapse(true)
                selection.removeAllRanges()
                selection.addRange(newRange)
                updateActiveStates()
            }
            return true
        }
    }

    if (e.key === 'ArrowUp' && range.collapsed && !preEl.previousSibling) {
        const { beforeText } = getPreCursorOffsets(codeEl, range)
        if (!beforeText.includes('\n')) {
            e.preventDefault()
            const prevDiv = ensureDivBeforePre(preEl)
            if (prevDiv) {
                const newRange = document.createRange()
                newRange.setStart(prevDiv, 0)
                newRange.collapse(true)
                selection.removeAllRanges()
                selection.addRange(newRange)
                updateActiveStates()
            }
            return true
        }
    }

    return false
}

function focus() {
    const el = editorEl.value
    if (!el) return
    el.focus()
    const selection = window.getSelection()
    if (!selection) return

    let target = el
    while (target.lastElementChild && target.lastElementChild.tagName !== 'BR') {
        target = target.lastElementChild
    }

    const range = document.createRange()
    if (target.childNodes.length === 1 && target.firstChild?.nodeName === 'BR') {
        range.setStart(target, 0)
        range.collapse(true)
    } else {
        range.selectNodeContents(target)
        range.collapse(false)
    }

    selection.removeAllRanges()
    selection.addRange(range)
    updateActiveStates()
}

defineExpose({ focus })

function onFocus() {
    try {
        document.execCommand('defaultParagraphSeparator', false, 'div')
    } catch {}
    updateActiveStates()
}

// ─── Auto-list (- / 1. + Space) & auto-code-block (``` + Enter/Space) ─────

function findLineContext(range) {
    const root = editorEl.value
    if (!root || !range.collapsed) return null

    // Do not convert inside an existing list item or code block
    const cur = getElementFromNode(range.startContainer)
    if (cur?.closest('li, pre')) return null

    // Find nearest block container inside editorEl (or editorEl itself)
    let blockContainer = root
    let walkerEl = cur
    while (walkerEl && walkerEl !== root) {
        if (BLOCK_CONTAINER_TAGS.has(walkerEl.tagName)) {
            blockContainer = walkerEl
            break
        }
        walkerEl = walkerEl.parentElement
    }

    // Find the last <br> (or block element if blockContainer === root) before the caret
    let precedingBreak = null
    const tw = document.createTreeWalker(
        blockContainer,
        NodeFilter.SHOW_ELEMENT,
        {
            acceptNode(el) {
                if (el.tagName === 'BR') return NodeFilter.FILTER_ACCEPT
                if (blockContainer === root && (BLOCK_CONTAINER_TAGS.has(el.tagName) || el.tagName === 'UL' || el.tagName === 'OL')) {
                    return NodeFilter.FILTER_ACCEPT
                }
                return NodeFilter.FILTER_SKIP
            },
        }
    )

    let node
    while ((node = tw.nextNode())) {
        const r = document.createRange()
        r.selectNode(node)
        try {
            if (r.compareBoundaryPoints(Range.END_TO_START, range) <= 0) {
                precedingBreak = node
            } else {
                break
            }
        } catch {}
    }

    const lineRange = document.createRange()
    if (precedingBreak) {
        lineRange.setStartAfter(precedingBreak)
    } else {
        lineRange.setStart(blockContainer, 0)
    }
    lineRange.setEnd(range.startContainer, range.startOffset)

    return {
        blockContainer,
        precedingBreak,
        lineRange,
        prefixText: lineRange.toString().replace(/\u200B/g, '').replace(/\u00A0/g, ' '),
    }
}

function convertLineToList(ctx, listTag = 'ul') {
    const root = editorEl.value
    const selection = window.getSelection()
    if (!root || !selection) return

    const { blockContainer, precedingBreak, lineRange } = ctx

    selection.removeAllRanges()
    selection.addRange(lineRange)
    lineRange.deleteContents()

    const currentCaret = selection.rangeCount > 0 ? selection.getRangeAt(0) : null

    const hasFollowingBr = Array.from(blockContainer.querySelectorAll('br')).some((br) => {
        if (!currentCaret) return false
        const r = document.createRange()
        r.selectNode(br)
        try {
            return r.compareBoundaryPoints(Range.START_TO_START, currentCaret) >= 0 &&
                !(br === blockContainer.lastChild && br.previousSibling === null)
        } catch {
            return false
        }
    })

    if (blockContainer !== root && !precedingBreak && !hasFollowingBr) {
        try {
            const cmd = listTag === 'ol' ? 'insertOrderedList' : 'insertUnorderedList'
            document.execCommand(cmd, false, null)
            syncFromDom()
            updateActiveStates()
            return
        } catch {}
    }

    const tailRange = document.createRange()
    if (currentCaret) {
        tailRange.setStart(currentCaret.startContainer, currentCaret.startOffset)
    } else {
        tailRange.setStartAfter(precedingBreak || blockContainer.firstChild || blockContainer)
    }

    let nextBreak = null
    const tw = document.createTreeWalker(blockContainer, NodeFilter.SHOW_ELEMENT)
    let el
    while ((el = tw.nextNode())) {
        if (el.tagName === 'BR' || (blockContainer === root && (BLOCK_CONTAINER_TAGS.has(el.tagName) || el.tagName === 'UL' || el.tagName === 'OL'))) {
            const r = document.createRange()
            r.selectNode(el)
            try {
                if (currentCaret && r.compareBoundaryPoints(Range.START_TO_START, currentCaret) >= 0) {
                    nextBreak = el
                    break
                }
            } catch {}
        }
    }

    if (nextBreak) {
        tailRange.setEndBefore(nextBreak)
    } else {
        tailRange.setEnd(blockContainer, blockContainer.childNodes.length)
    }

    const lineContent = tailRange.extractContents()

    let afterContent = null
    if (blockContainer !== root && nextBreak && nextBreak.tagName === 'BR') {
        const afterRange = document.createRange()
        afterRange.setStartAfter(nextBreak)
        afterRange.setEnd(blockContainer, blockContainer.childNodes.length)
        nextBreak.remove()
        const frag = afterRange.extractContents()
        if (frag.textContent || frag.querySelector('br')) {
            afterContent = frag
        }
    }

    if (precedingBreak && precedingBreak.tagName === 'BR') {
        precedingBreak.remove()
    }

    const listEl = document.createElement(listTag)
    const li = document.createElement('li')
    li.appendChild(lineContent)
    if (!li.firstChild) {
        li.appendChild(document.createElement('br'))
    }
    listEl.appendChild(li)

    if (blockContainer === root) {
        if (nextBreak) {
            root.insertBefore(listEl, nextBreak)
            if (nextBreak.tagName === 'BR') nextBreak.remove()
        } else {
            root.appendChild(listEl)
        }
    } else {
        const parent = blockContainer.parentNode
        const insertAfterRef = blockContainer.nextSibling
        if (!blockContainer.textContent && !blockContainer.querySelector('br')) {
            parent.insertBefore(listEl, blockContainer)
            blockContainer.remove()
        } else {
            parent.insertBefore(listEl, insertAfterRef)
        }
        if (afterContent) {
            const afterDiv = document.createElement('div')
            afterDiv.appendChild(afterContent)
            if (!afterDiv.firstChild) afterDiv.appendChild(document.createElement('br'))
            parent.insertBefore(afterDiv, listEl.nextSibling)
        }
    }

    const newRange = document.createRange()
    if (li.firstChild && li.firstChild.nodeType === Node.TEXT_NODE) {
        newRange.setStart(li.firstChild, 0)
    } else {
        newRange.setStart(li, 0)
    }
    newRange.collapse(true)
    selection.removeAllRanges()
    selection.addRange(newRange)

    syncFromDom()
    updateActiveStates()
}

function convertLineToCodeBlock(ctx) {
    const selection = window.getSelection()
    if (!selection) return
    selection.removeAllRanges()
    selection.addRange(ctx.lineRange)
    ctx.lineRange.deleteContents()

    const nextRange = selection.rangeCount > 0 ? selection.getRangeAt(0) : ctx.lineRange
    insertPreAtSelection(nextRange, '')
    syncFromDom()
    updateActiveStates()
}

function onRootKeydown(e) {
    if (e.key === 'Escape' && openPicker.value) {
        e.preventDefault()
        e.stopPropagation()
        openPicker.value = null
    }
}

function onKeydown(e) {
    if (e.key === 'Escape' && openPicker.value) {
        e.preventDefault()
        e.stopPropagation()
        openPicker.value = null
        return
    }

    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()
            syncFromDom()
            emit('submit')
            return
        }
        const lower = e.key.toLowerCase()
        if (!e.shiftKey && lower === 'b') {
            e.preventDefault()
            e.stopPropagation()
            toggleFormat('bold')
            return
        }
        if (!e.shiftKey && lower === 'i') {
            e.preventDefault()
            e.stopPropagation()
            toggleFormat('italic')
            return
        }
        if (!e.shiftKey && lower === 'e') {
            e.preventDefault()
            e.stopPropagation()
            toggleInlineCode()
            return
        }
        if (e.shiftKey && lower === 'e') {
            e.preventDefault()
            e.stopPropagation()
            toggleCodeBlock()
            return
        }
        if (e.shiftKey && lower === 'x') {
            e.preventDefault()
            e.stopPropagation()
            toggleFormat('strikeThrough')
            return
        }
    }

    if (openPicker.value && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
        openPicker.value = null
    }

    const selInfo = getEditorSelectionRange()
    if (selInfo) {
        const preEl = getElementFromNode(selInfo.range.startContainer)?.closest('pre')
        if (preEl && editorEl.value.contains(preEl)) {
            if (handleCodeBlockKeydown(e, preEl, selInfo.range)) {
                return
            }
        }
    }

    // Auto-convert "- ", "1. ", or "```" at the start of a line
    if ((e.key === ' ' || e.key === 'Enter') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const selection = window.getSelection()
        if (selection && selection.rangeCount > 0 && selection.isCollapsed) {
            const ctx = findLineContext(selection.getRangeAt(0))
            if (ctx && /^[ \t]*```$/.test(ctx.prefixText)) {
                e.preventDefault()
                convertLineToCodeBlock(ctx)
                return
            }
            if (e.key === ' ' && ctx) {
                if (/^[ \t]*-$/.test(ctx.prefixText)) {
                    e.preventDefault()
                    convertLineToList(ctx, 'ul')
                    return
                }
                if (/^[ \t]*1\.$/.test(ctx.prefixText)) {
                    e.preventDefault()
                    convertLineToList(ctx, 'ol')
                }
            }
        }
    }
}

function onInput() {
    if (openPicker.value) {
        openPicker.value = null
    }
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && selection.isCollapsed) {
        const ctx = findLineContext(selection.getRangeAt(0))
        if (ctx) {
            if (/^[ \t]*-[ \u00A0]$/.test(ctx.prefixText)) {
                convertLineToList(ctx, 'ul')
                return
            }
            if (/^[ \t]*1\.[ \u00A0]$/.test(ctx.prefixText)) {
                convertLineToList(ctx, 'ol')
                return
            }
        }
    }
    syncFromDom()
    updateActiveStates()
}

function onPaste(e) {
    e.preventDefault()
    const text = e.clipboardData?.getData('text/plain') || ''
    if (!text) return

    const selInfo = getEditorSelectionRange()
    const preEl = selInfo ? getElementFromNode(selInfo.range.startContainer)?.closest('pre') : null
    if (preEl && editorEl.value.contains(preEl)) {
        const codeEl = preEl.querySelector('code') || preEl
        const { beforeText, afterText } = getPreCursorOffsets(codeEl, selInfo.range)
        const inserted = text.replace(/\r\n?/g, '\n')
        setPreCodeText(codeEl, `${beforeText}${inserted}${afterText}`, beforeText.length + inserted.length)
        syncFromDom()
        updateActiveStates()
        return
    }

    if (
        /^[ \t]*```/m.test(text) ||
        /^[ \t]*(?:-|•)[ \u00A0]+/m.test(text) ||
        /^[ \t]*\d+\.[ \u00A0]+/m.test(text)
    ) {
        const html = noteMarkdownToEditorHtml(text)
        try {
            document.execCommand('insertHTML', false, html)
        } catch {
            document.execCommand('insertText', false, text)
        }
    } else {
        try {
            document.execCommand('insertText', false, text)
        } catch {}
    }

    syncFromDom()
    updateActiveStates()
}

function onSelectionChange() {
    if (typeof document === 'undefined' || !editorEl.value) return
    if (document.activeElement === editorEl.value) {
        updateActiveStates()
    }
}

function onDocumentPointerDown(e) {
    if (!openPicker.value) return
    if (toolbarEl.value && toolbarEl.value.contains(e.target)) return
    openPicker.value = null
}

onMounted(() => {
    setEditorHtml(props.modelValue)
    document.addEventListener('selectionchange', onSelectionChange)
    document.addEventListener('pointerdown', onDocumentPointerDown)
})

onUnmounted(() => {
    document.removeEventListener('selectionchange', onSelectionChange)
    document.removeEventListener('pointerdown', onDocumentPointerDown)
})
</script>
