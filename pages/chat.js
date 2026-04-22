import { useState, useRef, useEffect } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";
import { chatAPI, getChatHistoryAPI, clearChatHistoryAPI, uploadFileAPI } from "@/services/api";
import { 
  PaperAirplaneIcon, 
  SparklesIcon, 
  TrashIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  PlusIcon,
  MicrophoneIcon,
  XMarkIcon,
  DocumentIcon,
  PhotoIcon
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/utils/cn";

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content: "Hello. I'm NeuroForge AI. I can assist you with code, analysis, or answering questions. How can I help?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
  ]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getChatHistoryAPI();
        setHistory(res.data.data);
      } catch (err) {
        console.error("Failed to load chat history", err);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
  }, []);

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = false;
        
        recognitionRef.current.onresult = (event) => {
          let transcript = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              transcript += event.results[i][0].transcript;
            }
          }
          if (transcript) {
            setInput(prev => (prev ? prev + " " : "") + transcript.trim());
          }
        };

        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error:", event.error);
          setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      }
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (err) {}
      } else {
        alert("Voice dictation is not supported in your browser. Try Google Chrome.");
      }
    }
  };

  const handleAttachFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await uploadFileAPI(formData);
      if (res.data.success) {
        setAttachedFile({
          name: file.name,
          url: res.data.file_url,
          type: res.data.file_type // 'image' or 'document'
        });
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const txt = input.trim();
    if ((!txt && !attachedFile) || loading) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let finalMsgText = txt;
    if (attachedFile) {
        finalMsgText += `\n[Attached: ${attachedFile.url}]`;
    }

    setMessages((prev) => [...prev, { 
      role: "user", 
      content: txt, 
      attachment: attachedFile,
      timestamp 
    }]);
    
    setInput("");
    setAttachedFile(null);
    setLoading(true);

    try {
      const res = await chatAPI(finalMsgText);
      const reply = res.data.data.reply;
      
      setMessages((prev) => [
        ...prev,
        { 
          role: "ai", 
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
      ]);
      setHistory(prev => [{ query: txt || "Sent an attachment", response: reply, time: "just now" }, ...prev]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: err.response?.data?.message || "Connection lost. Please try again.",
          error: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "ai",
        content: "Hello. I'm NeuroForge AI. I can assist you with code, analysis, or answering questions. How can I help?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleClearHistory = async () => {
    try {
      await clearChatHistoryAPI();
      setHistory([]);
    } catch (err) {
      console.error("Failed to clear history", err);
    }
  };

  const restoreHistory = (item) => {
    setMessages([
      {
        role: "ai",
        content: `Loaded historical conversation from ${item.time}.`,
        timestamp: "Now",
        isSys: true
      },
      { role: "user", content: item.query, timestamp: item.time },
      { role: "ai", content: item.response, timestamp: item.time }
    ]);
    if (window.innerWidth < 1024) setShowHistory(false); // auto-close on mobile
  };

  return (
    <>
      <Head>
        <title>AI Chat · NeuroForge AI</title>
      </Head>
      <Layout title="AI Chat">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6 animate-fade-in h-[calc(100vh-9rem)]">
          
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 card p-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--c-primary)" }}>
                  <SparklesIcon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-[14px] font-semibold text-main leading-tight">NeuroForge Assistant</h2>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--c-muted)" }}>Online</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={cn(
                    "px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium",
                    showHistory ? "bg-indigo-500/10 text-indigo-400" : "text-muted hover:text-main hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                  )}
                  title="Toggle History"
                >
                  <ClockIcon className="w-4 h-4" />
                  <span className="hidden lg:block">History</span>
                </button>
                <button 
                  onClick={clearChat}
                  className="p-2 rounded-lg text-muted hover:text-red-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
                  title="Clear Chat"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-6 pb-4 pr-3">
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    {!msg.isSys && (
                      <div className={cn(
                        "w-7 h-7 rounded-lg shrink-0 flex items-center justify-center mt-1 text-[11px] font-bold text-white",
                        msg.role === "ai" ? "" : "bg-white/[0.1] border border-white/[0.1]"
                      )} style={msg.role === "ai" ? { background: "var(--c-primary)" } : {}}>
                        {msg.role === "ai" ? <SparklesIcon className="w-3.5 h-3.5" /> : "U"}
                      </div>
                    )}
                    
                    <div className={cn(
                      "max-w-[85%] space-y-1.5",
                      msg.isSys ? "w-full items-center justify-center pt-2" : msg.role === "user" ? "items-end" : "items-start"
                    )}>
                      {msg.isSys ? (
                        <div className="px-4 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-300 text-[11px] font-semibold tracking-wider uppercase text-center mx-auto">
                          {msg.content}
                        </div>
                      ) : (
                        <div className={cn(
                          "px-4 py-2.5 text-[13px] leading-relaxed",
                          msg.role === "user"
                            ? "bg-indigo-600 text-white rounded-[12px] rounded-tr-[4px]"
                            : msg.error
                            ? "bg-red-500/10 border border-red-500/20 text-red-300 rounded-[12px] rounded-tl-[4px]"
                            : "border rounded-[12px] rounded-tl-[4px]"
                        )}
                        style={msg.role === "ai" && !msg.error ? { background: "var(--c-surface-1)", borderColor: "var(--c-border)", color: "var(--c-text)" } : {}}>
                          {msg.attachment && (
                            <div className="mb-2">
                              {msg.attachment.type === 'document' ? (
                                <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20 border border-white/10 w-fit">
                                  <DocumentIcon className="w-5 h-5 text-emerald-400" />
                                  <span className="text-[11px] font-medium truncate max-w-[150px]">{msg.attachment.name}</span>
                                </div>
                              ) : (
                                <img src={msg.attachment.url} alt="Attached" className="max-w-[200px] max-h-[200px] rounded-lg object-cover border border-white/10" />
                              )}
                            </div>
                          )}
                          {msg.content && <div className="whitespace-pre-wrap font-sans">{msg.content}</div>}
                        </div>
                      )}
                      {!msg.isSys && (
                        <p className={cn(
                          "text-[10px] font-medium px-1",
                          msg.role === "user" ? "text-right" : "text-left"
                        )} style={{ color: "var(--c-dim)" }}>
                          {msg.timestamp}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                  <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center mt-1 text-white border"
                    style={{ background: "var(--c-primary)" }}>
                    <SparklesIcon className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div className="px-4 py-3 border rounded-[12px] rounded-tl-[4px]"
                    style={{ background: "var(--c-surface-1)", borderColor: "var(--c-border)" }}>
                    <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse delay-75" />
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse delay-150" />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Wrapper - Sleek Capsule Design */}
            <div className="mt-2 pt-2 shrink-0 flex flex-col justify-end">
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleAttachFile}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx"
              />

              <AnimatePresence>
                {attachedFile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="mb-3 ml-2 w-fit relative group cursor-default shadow-sm border border-transparent hover:border-gray-500/30 transition-all rounded-xl"
                    style={{ background: "var(--c-surface-2)" }}
                  >
                    <button 
                      type="button"
                      onClick={() => setAttachedFile(null)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-md"
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                    {attachedFile.type === 'document' ? (
                       <div className="flex items-center gap-2 px-3 py-2">
                         <div className="w-8 h-8 rounded bg-emerald-500/10 flex items-center justify-center">
                           <DocumentIcon className="w-4 h-4 text-emerald-400" />
                         </div>
                         <div className="flex flex-col max-w-[150px]">
                           <span className="text-[11px] font-medium text-main truncate">{attachedFile.name}</span>
                           <span className="text-[9px]" style={{ color: "var(--c-dim)" }}>Document</span>
                         </div>
                       </div>
                    ) : (
                       <div className="p-1">
                         <img src={attachedFile.url} alt="Attached" className="w-16 h-16 rounded-lg object-cover" />
                       </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSend} className="relative w-full">
                <div 
                  className={cn(
                    "flex items-center w-full rounded-[2rem] px-2 py-1.5 shadow-md border transition-all",
                    "border-transparent focus-within:border-gray-500/50"
                  )}
                  style={{ background: "var(--c-surface-2)" }}
                >
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-muted hover:text-main p-2 transition-colors active:scale-90"
                    title="Attach image or document"
                  >
                    <PlusIcon className="w-5 h-5" strokeWidth={2.5} />
                  </button>
                  
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything"
                    disabled={loading}
                    className="flex-1 bg-transparent border-none outline-none text-main text-[15px] placeholder-gray-500 px-2 py-2"
                  />

                  <button 
                    type="button" 
                    onClick={toggleRecording}
                    className={cn(
                      "p-2 transition-colors active:scale-90 hidden sm:block",
                      isRecording ? "text-red-400 bg-red-400/10 rounded-full animate-pulse" : "text-muted hover:text-main"
                    )}
                    title={isRecording ? "Stop Dictation" : "Voice Dictation"}
                  >
                    <MicrophoneIcon className="w-5 h-5" />
                  </button>

                  <button
                    type="submit"
                    disabled={loading || (!input.trim() && !attachedFile)}
                    className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ml-1 mr-0.5",
                      (input.trim() || attachedFile)
                        ? "bg-white text-black hover:scale-105 active:scale-95 shadow-sm" 
                        : "bg-white text-black opacity-90 cursor-not-allowed"
                    )}
                  >
                    {(!input.trim() && !attachedFile) ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 6v12 M8 9v6 M16 8v8 M4 11v2 M20 10v4"/>
                      </svg>
                    ) : (
                      <PaperAirplaneIcon className="w-4 h-4 ml-[-2px]" />
                    )}
                  </button>
                </div>
              </form>
              <div className="flex items-center justify-center mt-3 px-2">
                <p className="text-[10px] sm:text-[11px] text-center" style={{ color: "var(--c-dim)" }}>
                  NeuroForge AI can make mistakes. Please double-check generated code and output.
                </p>
              </div>
            </div>
          </div>

          {/* History Sidebar */}
          <AnimatePresence>
            {showHistory && (
              <motion.div 
                initial={{ opacity: 0, width: 0, scale: 0.95 }}
                animate={{ opacity: 1, width: "auto", scale: 1 }}
                exit={{ opacity: 0, width: 0, scale: 0.95 }}
                className="w-full lg:w-72 flex flex-col card overflow-hidden shrink-0 h-48 lg:h-full relative"
              >
                <div className="p-4 border-b flex items-center justify-between shrink-0" style={{ borderColor: "var(--c-border)" }}>
                  <h3 className="text-[11px] font-semibold text-main uppercase tracking-wider">Chat History</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                      style={{ background: "var(--c-surface-2)", color: "var(--c-muted)" }}>
                      {history.length}
                    </span>
                    {history.length > 0 && (
                      <button 
                        onClick={handleClearHistory}
                        className="p-1 rounded-md text-muted hover:text-red-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
                        title="Delete All History"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3 relative">
                  {loadingHistory ? (
                    <div className="flex justify-center py-6">
                      <div className="w-5 h-5 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                    </div>
                  ) : history.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-[12px]" style={{ color: "var(--c-dim)" }}>No active chats yet.</p>
                    </div>
                  ) : (
                    history.map((item, i) => (
                      <div key={i} className="flex gap-3 p-3 rounded-xl border border-transparent cursor-pointer group transition-all"
                        style={{ background: "var(--c-surface-2)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--c-border)" }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "transparent" }}
                        onClick={() => restoreHistory(item)}>
                        <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center"
                          style={{ background: "rgba(99,102,241,0.1)", color: "#818cf8" }}>
                          <ChatBubbleLeftRightIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-medium text-main truncate mb-0.5" title={item.query}>
                            {item.query}
                          </p>
                          <p className="text-[10px]" style={{ color: "var(--c-dim)" }}>{item.time}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Bottom Sticky Action */}
                <div className="p-4 border-t shrink-0" style={{ borderColor: "var(--c-border)" }}>
                  <button 
                    onClick={() => {
                       clearChat();
                       if (window.innerWidth < 1024) setShowHistory(false);
                    }}
                    className="w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-[13px] font-semibold text-white transition-all shadow-sm hover:opacity-90"
                    style={{ background: "var(--c-primary)" }}
                  >
                    <PlusIcon className="w-4 h-4" />
                    New Chat
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </Layout>
    </>
  );
}
