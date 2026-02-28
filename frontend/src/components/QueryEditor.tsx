import React, { useEffect, useRef, useState, useCallback } from 'react'
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { sql, MSSQL } from '@codemirror/lang-sql'
import { defaultKeymap, historyKeymap, history } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import { autocompletion } from '@codemirror/autocomplete'
import { s } from '../styles'

interface Props {
  initialValue?: string
  onChange?: (value: string) => void
  onRun: (sql: string) => void
  loading: boolean
}

export function QueryEditor({ initialValue = '', onChange, onRun, loading }: Props) {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  const run = useCallback(() => {
    const view = viewRef.current
    if (!view) return
    const doc = view.state.doc.toString()
    // Run selected text or full doc
    const sel = view.state.selection.main
    const text = sel.empty ? doc : doc.slice(sel.from, sel.to)
    onRun(text.trim())
  }, [onRun])

  useEffect(() => {
    if (!editorRef.current) return
    const view = new EditorView({
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          history(),
          lineNumbers(),
          highlightActiveLine(),
          sql({ dialect: MSSQL }),
          autocompletion(),
          oneDark,
          keymap.of([
            ...defaultKeymap,
            ...historyKeymap,
            { key: 'Ctrl-Enter', mac: 'Cmd-Enter', run: () => { run(); return true } },
            { key: 'F5', run: () => { run(); return true } },
          ]),
          EditorView.updateListener.of(update => {
            if (update.docChanged) onChange?.(update.state.doc.toString())
          }),
          EditorView.theme({
            '&': { height: '100%', fontSize: '13px' },
            '.cm-scroller': { overflow: 'auto', fontFamily: "'JetBrains Mono', 'Fira Code', monospace" },
          }),
        ],
      }),
      parent: editorRef.current,
    })
    viewRef.current = view
    return () => view.destroy()
  }, []) // intentionally no deps — editor is imperative

  const getValue = () => viewRef.current?.state.doc.toString() ?? ''

  return (
    <div style={s.editorContainer}>
      <div style={s.editorToolbar}>
        <button
          style={s.btnRun}
          onClick={() => onRun(getValue().trim())}
          disabled={loading}
          title="Run (Ctrl+Enter / F5)"
        >
          {loading ? '⏸ Running…' : '▶ Run'}
        </button>
        <span style={s.dim}>Ctrl+Enter or F5 to execute • Select text to run partial query</span>
      </div>
      <div ref={editorRef} style={s.editor} />
    </div>
  )
}
