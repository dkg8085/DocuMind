'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ChangeEvent, FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchApiHealth } from '@/store/features/health/healthThunk';
import { listDocuments } from '@/store/features/documents/listDocumentsThunk';
import { uploadDocument } from '@/store/features/documents/uploadDocumentThunk';
import { deleteDocument } from '@/store/features/documents/deleteDocumentThunk';
import { askChat } from '@/store/features/chat/askChatThunk';
import { clearChat } from '@/store/features/chat/chatSlice';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/store/features/auth/meThunk';
import { logoutUser } from '@/store/features/auth/logoutThunk';
import { useToast } from '@/components/ToastProvider';
import { Icon } from '@/components/Icon';

const suggestions = [
  { icon: 'search', title: 'Find key details', prompt: 'What are the key points in my documents?' },
  { icon: 'compare', title: 'Compare documents', prompt: 'Compare the main differences between my documents.' },
  { icon: 'summary', title: 'Summarize a file', prompt: 'Give me a concise summary of a document.' },
] as const;

export default function HomePage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState('');
  const dispatch = useAppDispatch();
  const notify = useToast();
  const health = useAppSelector((state) => state.health.status);
  const documents = useAppSelector((state) => state.documents);
  const chat = useAppSelector((state) => state.chat);
  const auth = useAppSelector((state) => state.auth);

  useEffect(() => {
    void dispatch(fetchApiHealth());
    void dispatch(getCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (auth.status === 'failed') {
      router.replace('/login');
      return;
    }
    if (auth.status === 'succeeded') {
      void dispatch(listDocuments());
    }
  }, [auth.status, dispatch, router]);

  async function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    for (const file of selected) {
      try {
        await dispatch(uploadDocument(file)).unwrap();
        notify('success', `${file.name} uploaded and indexed.`);
      } catch (error) {
        notify('error', typeof error === 'string' ? error : error instanceof Error ? error.message : `Could not upload ${file.name}.`);
      }
    }
    event.target.value = '';
  }

  async function submitQuestion(event: FormEvent) {
    event.preventDefault();
    if (!prompt.trim() || chat.status === 'loading') return;
    try {
      await dispatch(askChat({ question: prompt.trim(), conversationId: chat.conversationId ?? undefined })).unwrap();
      notify('success', 'Answer ready, with document sources.');
      setPrompt('');
    } catch (error) {
      notify('error', typeof error === 'string' ? error : error instanceof Error ? error.message : 'Could not answer that question.');
    }
  }

  function newConversation() {
    dispatch(clearChat());
    notify('success', 'Started a new conversation.');
  }

  async function signOut() {
    try {
      await dispatch(logoutUser()).unwrap();
      notify('success', 'You have been signed out.');
      router.replace('/login');
    } catch (error) {
      notify('error', typeof error === 'string' ? error : error instanceof Error ? error.message : 'Could not sign out.');
    }
  }

  async function removeDocument(documentId: string, name: string) {
    try {
      await dispatch(deleteDocument(documentId)).unwrap();
      notify('success', `${name} was deleted.`);
    } catch (error) {
      notify('error', typeof error === 'string' ? error : error instanceof Error ? error.message : `Could not delete ${name}.`);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-900">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="DocuMind AI home"><span className="brand-mark"><Icon name="brand" /></span><span>documind<span className="brand-ai">.ai</span></span></a>
        <button className="new-chat" type="button" onClick={newConversation}><Icon className="plus-icon" name="plus" /> New conversation</button>
        <div className="sidebar-section">
          <p className="section-label">Your library</p>
          <button className="nav-item active" type="button"><Icon name="library" /> All documents <span className="nav-count">{documents.items.length}</span></button>
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note"><Icon className="lock-icon" name="shield" /><div><strong>Private by design</strong><p>Your files are only visible to your account.</p></div></div>
          {auth.user ? (
            <button className="account-button" type="button" onClick={signOut}>
              <span className="avatar">{auth.user.name.slice(0, 1).toUpperCase()}</span>
              <span className="account-copy"><strong>{auth.user.name}</strong><small>Sign out</small></span>
              <span className="account-menu">→</span>
            </button>
          ) : (
            <Link className="account-button" href="/login"><span className="avatar">?</span><span className="account-copy"><strong>Your account</strong><small>Sign in or create one</small></span><span className="account-menu">→</span></Link>
          )}
        </div>
      </aside>

      <section className="main-area" id="home">
        <header className="topbar">
          <div className="breadcrumbs"><span>Your library</span><span className="crumb-slash">/</span><strong>New conversation</strong></div>
          <div className="topbar-actions"><div className={`connection ${health === 'succeeded' ? 'online' : health === 'failed' ? 'offline' : ''}`}><span className="connection-dot" />{health === 'succeeded' ? 'API connected' : health === 'failed' ? 'API offline' : 'Checking API'}</div></div>
        </header>

        <div className="workspace-content">
          <div className="welcome-block">
            <span className="eyebrow"><Icon className="sparkle" name="brand" /> A QUIETER WAY TO FIND THE DETAILS</span>
            <h1>Good answers<br className="desktop-break" /> start with <em>good sources.</em></h1>
            <p className="welcome-copy">Bring your reports, policies and notes together.<br className="desktop-break" /> Ask a question. Get an answer you can trace back.</p>
          </div>

          <section className="upload-card" aria-labelledby="upload-heading">
            <input ref={fileInput} className="sr-only" type="file" accept=".pdf,.txt,.md,.docx" multiple onChange={onFilesSelected} />
            <button className="drop-zone" type="button" onClick={() => fileInput.current?.click()} disabled={documents.uploading}>
              <span className="upload-icon"><Icon name="upload" /></span><span className="drop-title" id="upload-heading">{documents.uploading ? 'Uploading and indexing…' : 'Add a document to your library'}</span><span className="drop-subtitle">PDF, DOCX, TXT or Markdown · up to 25 MB</span><span className="browse-button">Choose a file <span>→</span></span>
            </button>
            <div className="upload-footnote"><Icon className="shield-icon" name="shield" /> A newer file with the same name replaces the previous version</div>
            {documents.items.length > 0 && <div className="selected-files">
              <p className="selected-heading">Your documents</p>
              {documents.items.map((document) => (
                <div className="file-row" key={document.id}>
                  <span className="file-type">{document.mimeType.includes('pdf') ? 'PDF' : document.name.split('.').pop()?.toUpperCase()}</span>
                  <span className="file-name">{document.name} · v{document.version}</span>
                  <span className="file-size">{document.status}</span>
                  <button type="button" className="remove-file" onClick={() => void removeDocument(document.id, document.name)} aria-label={`Delete ${document.name}`}>×</button>
                </div>
              ))}
            </div>}
            {documents.error && <p className="selection-note">{documents.error}</p>}
          </section>

          {chat.messages.length > 0 && <section className="message-list" aria-live="polite">
            {chat.messages.map((message, index) => (
              <article className={`message ${message.role}`} key={`${message.role}-${index}`}>
                <strong>{message.role === 'user' ? 'You' : 'DocuMind'}</strong>
                <p>{message.content}</p>
                {message.sources && message.sources.length > 0 && <div className="source-list">{message.sources.map((source, sourceIndex) => (
                  <details key={`${source.documentId}-${sourceIndex}`}><summary>[{sourceIndex + 1}] {source.documentName}{source.pageNumber ? ` · page ${source.pageNumber}` : ''}</summary><p>{source.excerpt}</p></details>
                ))}</div>}
              </article>
            ))}
          </section>}

          <section className="suggestions" aria-labelledby="suggestions-heading">
            <div className="suggestions-heading"><h2 id="suggestions-heading">A good place to start</h2><span>Try a prompt</span></div>
            <div className="suggestion-grid">{suggestions.map((item) => <button className="suggestion-card" type="button" key={item.title} onClick={() => setPrompt(item.prompt)}><span className="suggestion-icon"><Icon name={item.icon} /></span><span className="suggestion-text"><strong>{item.title}</strong><small>{item.prompt}</small></span><span className="suggestion-arrow">↗</span></button>)}</div>
          </section>

          <form className="chat-box" onSubmit={submitQuestion} aria-label="Ask a question">
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask a question about your documents..." rows={2} />
            <div className="chat-controls"><span className="source-hint">{chat.error ?? 'Answers include sources from your private documents'}</span><button className="send-button" type="submit" disabled={chat.status === 'loading' || documents.items.length === 0}>{chat.status === 'loading' ? 'Searching…' : 'Ask'} <Icon name="arrowUp" /></button></div>
          </form>
          <p className="disclaimer">Verify important details against the cited source.</p>
        </div>
      </section>
    </main>
  );
}
