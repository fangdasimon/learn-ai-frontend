import { useRef } from 'react'
import { Editor, rootCtx, defaultValueCtx } from '@milkdown/kit/core'
import { commonmark } from '@milkdown/kit/preset/commonmark'
import { gfm } from '@milkdown/kit/preset/gfm'
import { listener, listenerCtx } from '@milkdown/kit/plugin/listener'
import { nord } from '@milkdown/theme-nord'
import { Milkdown, MilkdownProvider, useEditor } from '@milkdown/react'

import '@milkdown/theme-nord/style.css'

interface InnerEditorProps {
  defaultValue: string
  onChange: (value: string) => void
}

function InnerEditor({ defaultValue, onChange }: InnerEditorProps) {
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const defaultValueRef = useRef(defaultValue)

  useEditor((root) => {
    return Editor.make()
      .config(nord)
      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, defaultValueRef.current)
        ctx.get(listenerCtx).markdownUpdated((_ctx, markdown) => {
          onChangeRef.current(markdown)
        })
      })
      .use(commonmark)
      .use(gfm)
      .use(listener)
  }, [])

  return <Milkdown />
}

interface MarkdownEditorProps {
  defaultValue: string
  onChange: (value: string) => void
}

export function MarkdownEditor({ defaultValue, onChange }: MarkdownEditorProps) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none rounded-md border bg-background p-4 min-h-[400px] focus-within:ring-1 focus-within:ring-ring [&_.milkdown]:outline-none">
      <MilkdownProvider>
        <InnerEditor defaultValue={defaultValue} onChange={onChange} />
      </MilkdownProvider>
    </div>
  )
}
