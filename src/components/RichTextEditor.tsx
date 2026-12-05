import { useEffect, useRef, useState } from 'react'
import { Bold, Italic, Underline, List, ListOrdered, Link2, Image as ImageIcon, Heading1, Heading2, Quote, Undo2, Loader2, Check, X } from 'lucide-react'
import { auth } from '../firebase'
import { isSafeUrl, sanitizeHtml } from '../lib/sanitizeHtml'

export default function RichTextEditor({
  value,
  onChange,
  onImageUpload,
}: {
  value: string
  onChange: (v: string) => void
  onImageUpload?: (url: string) => void
}) {
  const editorRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const clean = sanitizeHtml(value)
    if (el.innerHTML !== clean && document.activeElement !== el) {
      el.innerHTML = clean
    }
  }, [value])

  const emitCleaned = () => {
    if (!editorRef.current) return
    onChange(sanitizeHtml(editorRef.current.innerHTML))
  }

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val)
    emitCleaned()
  }

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const token = await auth.currentUser?.getIdToken()
      if (!token) {
        setUploadError('Sign in as admin before uploading photos')
        setUploading(false)
        return
      }
      const reader = new FileReader()
      reader.onload = async () => {
        try {
          const base64 = (reader.result as string).split(',')[1]
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ fileName: file.name, fileBase64: base64, contentType: file.type }),
          })
          const data = await res.json()
          if (res.ok && data.url) {
            document.execCommand('insertImage', false, data.url)
            emitCleaned()
            onImageUpload?.(data.url)
          } else {
            setUploadError(data.error || 'Upload failed')
          }
        } catch {
          setUploadError('Upload failed')
        } finally {
          setUploading(false)
        }
      }
      reader.readAsDataURL(file)
    } catch {
      setUploadError('Upload failed')
      setUploading(false)
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const applyLink = () => {
    const trimmed = linkUrl.trim()
    if (isSafeUrl(trimmed, true)) {
      exec('createLink', trimmed)
      setLinkUrl('')
      setShowLinkInput(false)
    } else {
      setUploadError('Please enter a valid http(s) URL')
    }
  }

  const btn = 'w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#FFFBF0] dark:hover:bg-[#173F30] border border-transparent hover:border-[#C9A86A]/25 transition text-[#0F3D2E] dark:text-[#FFF8E7]'

  return (
    <div className="border border-[#C9A86A]/25 rounded-2xl overflow-hidden bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7]">
      <div className="flex flex-wrap items-center gap-1 p-2 bg-[#FFFBF0] dark:bg-[#0A1F17] border-b border-[#C9A86A]/20">
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('bold') }} className={btn} aria-label="Bold"><Bold size={14} /></button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('italic') }} className={btn} aria-label="Italic"><Italic size={14} /></button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('underline') }} className={btn} aria-label="Underline"><Underline size={14} /></button>
        <span className="w-px h-6 bg-[#C9A86A]/25 mx-1" />
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('formatBlock', '<h2>') }} className={btn} aria-label="Heading 1"><Heading1 size={14} /></button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('formatBlock', '<h3>') }} className={btn} aria-label="Heading 2"><Heading2 size={14} /></button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('formatBlock', '<blockquote>') }} className={btn} aria-label="Quote"><Quote size={14} /></button>
        <span className="w-px h-6 bg-[#C9A86A]/25 mx-1" />
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('insertUnorderedList') }} className={btn} aria-label="Bullet list"><List size={14} /></button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('insertOrderedList') }} className={btn} aria-label="Ordered list"><ListOrdered size={14} /></button>
        <button type="button" onClick={() => setShowLinkInput(v => !v)} className={btn} aria-label="Link"><Link2 size={14} /></button>
        <button type="button" onClick={() => fileRef.current?.click()} className={btn} aria-label="Upload image">
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
        </button>
        <button type="button" onMouseDown={e => { e.preventDefault(); exec('undo') }} className={btn} aria-label="Undo"><Undo2 size={14} /></button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleImage} />
        <span className="ml-auto text-[10px] tracking-widest font-semibold text-[#8B7355] dark:text-[#D4B98A] hidden sm:block">RICH TEXT • PHOTO UPLOAD ENABLED</span>
      </div>

      {showLinkInput && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#FFF8E8] dark:bg-[#113326] border-b border-[#C9A86A]/20">
          <input
            type="url"
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder="https://..."
            className="flex-1 bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/30 rounded-full px-3 py-1.5 text-xs focus:outline-none"
          />
          <button type="button" onClick={applyLink} className="w-7 h-7 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center" aria-label="Apply link"><Check size={12} /></button>
          <button type="button" onClick={() => setShowLinkInput(false)} className="w-7 h-7 rounded-full bg-white dark:bg-[#154030] border border-[#C9A86A]/30 text-[#0F3D2E] dark:text-[#FFF8E7] flex items-center justify-center" aria-label="Cancel link"><X size={12} /></button>
        </div>
      )}

      {uploadError && (
        <div className="px-3 py-1.5 bg-red-50 dark:bg-red-950/50 border-b border-red-200 dark:border-red-500/40 text-[11px] text-red-700 dark:text-red-300">{uploadError}</div>
      )}

      <div
        ref={editorRef}
        contentEditable
        onInput={emitCleaned}
        className="min-h-[160px] p-4 text-sm leading-6 focus:outline-none prose prose-sm dark:prose-invert max-w-none [&_img]:rounded-xl [&_img]:my-3 [&_img]:max-h-64 [&_img]:object-cover [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:border-[#C9A86A] [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-[#0F3D2E] dark:[&_a]:text-[#E8C99A] [&_a]:underline"
        aria-label="Rich text editor"
        style={{ minHeight: 160 }}
      />
      <div className="px-3 py-2 bg-[#FFFBF0]/60 dark:bg-[#0A1F17]/80 border-t border-[#C9A86A]/15 text-[11px] text-[#8B7355] dark:text-[#D4B98A] flex items-center gap-2">
        <ImageIcon size={12} className="text-[#C9A86A]" /> Click <span className="font-semibold text-[#0F3D2E] dark:text-[#FFF8E7]">image icon</span> to upload photos — inserted inline. Edit any text directly.
      </div>
    </div>
  )
}
