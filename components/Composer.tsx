'use client'
import { useEffect, useRef, useState } from 'react'
import { sendFiles, sendTextMsg } from '@/lib/send'

export default function Composer({ code: roomCode }: { code: string }) {
  const [text, setText] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const taRef = useRef<HTMLTextAreaElement>(null)

  // 全局粘贴的纯文本 → 追加进输入框
  useEffect(() => {
    const onText = (e: Event) => {
      const t = (e as CustomEvent<string>).detail
      setText((v) => v + t)
      taRef.current?.focus()
    }
    document.addEventListener('wct:paste-text', onText)
    return () => document.removeEventListener('wct:paste-text', onText)
  }, [])

  const send = () => {
    if (!text.trim()) return
    sendTextMsg(roomCode, text)
    setText('')
  }

  const onPick = (fs: FileList | null) => {
    if (!fs?.length) return
    void sendFiles(roomCode, [...fs])
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <footer className="border-t border-neutral-200 bg-white/95 px-3 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] backdrop-blur">
      <div className="flex items-center gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          title="发送文件"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 active:scale-95"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => onPick(e.target.files)} />
        <textarea
          ref={taRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !/iPhone|iPad|Android/i.test(navigator.userAgent)) {
              e.preventDefault()
              send()
            }
          }}
          rows={1}
          placeholder="输入文字"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-base leading-snug text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
        <button
          onClick={send}
          className="h-11 shrink-0 rounded-xl bg-blue-600 px-5 text-sm font-medium text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:shadow-none"
          disabled={!text.trim()}
        >
          发送
        </button>
      </div>
    </footer>
  )
}
