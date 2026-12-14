import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $getRoot } from 'lexical'
import {
  $createEmbeddedCodeNode,
  $isEmbeddedCodeNode,
} from '../plugins/EmbeddedCodePlugin/nodes/EmbeddedCodeNode'
import { confirmEmbeddedCodeTrust } from '../plugins/EmbeddedCodePlugin/utils/embeddedCodeTrust'
import EmbeddedCodeDisplayMode from '../plugins/EmbeddedCodePlugin/components/EmbeddedCodeDisplayMode'
import './EmbeddedCodeEditor.scss'

export default function EmbeddedCodeEditor({
  readOnly,
  onChange,
}: {
  readOnly?: boolean | undefined
  onChange?: ((value: string) => void) | undefined
}) {
  const [editor] = useLexicalComposerContext()
  const inputId = useId()
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const [code, setCode] = useState(() =>
    editor.getEditorState().read(() => {
      const node = $getRoot().getFirstChild()
      return $isEmbeddedCodeNode(node) ? node.exportJSON().embeddedCode : ''
    })
  )
  const [acceptedCode, setAcceptedCode] = useState(code)
  const [preview, setPreview] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const dirty = code !== acceptedCode

  useEffect(() => {
    if (!fullscreen || !dialog.current) return
    const modal = dialog.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modal.showModal()
    return () => {
      modal.close()
      document.body.style.overflow = previousOverflow
      expandButton.current?.focus({ preventScroll: true })
    }
  }, [fullscreen])

  const leaveFullscreen = () => {
    setPreview(false)
    setFullscreen(false)
  }

  const save = () => {
    if (readOnly || !dirty || !confirmEmbeddedCodeTrust(code)) return
    editor.update(
      () => {
        const root = $getRoot()
        root.clear()
        if (code.trim()) {
          root.append($createEmbeddedCodeNode(code, 'default'))
        }
      },
      { discrete: true }
    )
    setAcceptedCode(code)
    onChange?.(
      code.trim() ? JSON.stringify(editor.getEditorState().toJSON()) : ''
    )
  }

  const content = (
    <div className="embedded-code-editor__panel">
      <div className="embedded-code-editor__toolbar">
        <span id={titleId} className="embedded-code-editor__title">
          Add Code
        </span>
        <output className="embedded-code-editor__status">
          {dirty ? '尚未儲存！' : ''}
        </output>
        <div className="embedded-code-editor__actions">
          {!readOnly && (
            <>
              <button
                type="button"
                className="embedded-code-editor__cancel"
                disabled={!dirty}
                onClick={() => {
                  setCode(acceptedCode)
                  setPreview(false)
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="embedded-code-editor__save"
                disabled={!dirty}
                onClick={save}
              >
                Save
              </button>
            </>
          )}
          <button
            ref={expandButton}
            type="button"
            className="embedded-code-editor__icon-button"
            aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={() =>
              fullscreen ? leaveFullscreen() : setFullscreen(true)
            }
          >
            <i
              aria-hidden="true"
              className={
                fullscreen
                  ? 'embedded-code-editor__collapse'
                  : 'embedded-code-editor__expand'
              }
            />
          </button>
          <button
            type="button"
            className="embedded-code-editor__icon-button"
            disabled={!fullscreen || !code.trim()}
            aria-label={preview ? 'Edit code' : 'Preview'}
            aria-pressed={preview}
            title={
              fullscreen
                ? preview
                  ? 'Edit code'
                  : 'Preview'
                : 'Enter fullscreen to preview'
            }
            onClick={() => {
              if (preview) setPreview(false)
              else if (confirmEmbeddedCodeTrust(code)) setPreview(true)
            }}
          >
            <i
              aria-hidden="true"
              className={
                preview
                  ? 'embedded-code-editor__edit'
                  : 'embedded-code-editor__preview-icon'
              }
            />
          </button>
        </div>
      </div>
      {preview ? (
        <div className="embedded-code-editor__preview editor-fullscreen-scroller">
          <EmbeddedCodeDisplayMode
            embeddedCode={code}
            layout="default"
            caption=""
            showLoading={false}
          />
        </div>
      ) : (
        <textarea
          id={inputId}
          aria-labelledby={titleId}
          className="embedded-code-editor__input"
          value={code}
          readOnly={readOnly}
          onChange={(event) => setCode(event.target.value)}
          spellCheck={false}
        />
      )}
    </div>
  )

  return (
    <div className="embedded-code-editor">
      {fullscreen && dialog.current
        ? createPortal(content, dialog.current)
        : content}
      <dialog
        ref={dialog}
        className="embedded-code-editor__dialog"
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          leaveFullscreen()
        }}
      />
    </div>
  )
}
