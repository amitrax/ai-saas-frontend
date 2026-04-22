import { useState } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";
import { generateImageAPI } from "@/services/api";
import { 
  SparklesIcon, 
  ArrowDownTrayIcon, 
  PhotoIcon,
  ArrowPathIcon,
  CommandLineIcon,
  CloudArrowUpIcon
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");
    setImage(null);

    try {
      const res = await generateImageAPI(prompt.trim());
      const imgData = res.data.data;
      const imgSrc = `data:${imgData.content_type};base64,${imgData.image_base64}`;
      setImage(imgSrc);
      setHistory((prev) => [
        { prompt: prompt.trim(), image: imgSrc, timestamp: new Date().toLocaleTimeString() },
        ...prev,
      ]);
    } catch (err) {
      setError(err.response?.data?.message || "Generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (imgSrc) => {
    if (!imgSrc) return;
    const link = document.createElement("a");
    link.download = `neuroforge-${Date.now()}.png`;
    link.href = imgSrc;
    link.click();
  };

  const handleSave = async (imgSrc) => {
    if (!imgSrc) return;
    try {
      // Convert base64 to file
      const fetchRes = await fetch(imgSrc);
      const blob = await fetchRes.blob();
      const file = new File([blob], `neuroforge-${Date.now()}.png`, { type: "image/png" });
      
      const formData = new FormData();
      formData.append("file", file);
      
      // Upload using API service (with no progress callback for simplicity)
      const { uploadFileAPI } = require("@/services/api");
      await uploadFileAPI(formData);
      
      alert("Image saved to your backend successfully!");
    } catch (e) {
      alert("Failed to save image: " + (e.response?.data?.message || e.message));
    }
  };

  return (
    <>
      <Head>
        <title>Image Generation · NeuroForge AI</title>
      </Head>
      <Layout title="Image Generator">
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
          
          {/* Hero Section */}
          <div className="card p-8 md:p-10 relative overflow-hidden">
            <div className="relative z-10 max-w-3xl">
              <div className="flex items-center gap-2 mb-4">
                <span className="badge badge-primary">Stable Diffusion XL</span>
              </div>
              <h1 className="text-3xl font-bold text-white mb-3 tracking-tight">
                Turn words into images
              </h1>
              <p className="text-[14px] mb-8 leading-relaxed max-w-xl" style={{ color: "var(--c-muted)" }}>
                Describe what you want to see. The more detailed your prompt, the better the result.
              </p>

              <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                    <CommandLineIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--c-muted)" }} />
                    <input
                    type="text"
                    value={prompt}
                    onChange={(e) => { setPrompt(e.target.value); setError(""); }}
                    placeholder="A neo-tokyo street in the rain..."
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-3 text-[13px] text-white border outline-none rounded-xl transition-all focus:border-indigo-500/50"
                    style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)", color: "var(--c-text)" }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="btn-primary py-3 px-6 text-[13px] min-w-[140px]"
                >
                  {loading ? (
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  ) : (
                    <SparklesIcon className="w-4 h-4" />
                  )}
                  {loading ? "Generating…" : "Generate"}
                </button>
              </form>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl text-[13px] font-medium border text-red-400 flex items-center gap-2"
              style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.2)" }}>
              <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
              {error}
            </div>
          )}

          {/* Display Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Featured Result */}
            <div className="lg:col-span-2">
               <div className="card rounded-[14px] p-6 lg:p-10 min-h-[400px] flex items-center justify-center relative">
                  {loading ? (
                    <div className="flex flex-col items-center gap-5 text-center">
                       <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                       <div>
                         <h3 className="text-[14px] font-semibold text-white">Synthesizing Pixels</h3>
                         <p className="text-[12px] mt-1" style={{ color: "var(--c-muted)" }}>This takes about 10 seconds...</p>
                       </div>
                    </div>
                  ) : image ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full relative group">
                      <img
                        src={image}
                        alt={prompt}
                        className="w-full rounded-[10px] shadow-lg border"
                        style={{ borderColor: "var(--c-border)" }}
                      />
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDownload(image)}
                          className="p-2.5 bg-black/50 backdrop-blur text-white rounded-lg border transition-colors hover:bg-black/70"
                          style={{ borderColor: "rgba(255,255,255,0.1)" }}
                          title="Download Image"
                        >
                          <ArrowDownTrayIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSave(image)}
                          className="p-2.5 bg-black/50 backdrop-blur text-white rounded-lg border transition-colors hover:bg-black/70"
                          style={{ borderColor: "rgba(255,255,255,0.1)" }}
                          title="Save to your files"
                        >
                          <CloudArrowUpIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-center p-8">
                       <PhotoIcon className="w-10 h-10 mx-auto mb-4" style={{ color: "var(--c-dim)" }} />
                       <h3 className="text-[14px] font-semibold text-white mb-1">Canvas Ready</h3>
                       <p className="text-[13px] max-w-xs mx-auto" style={{ color: "var(--c-muted)" }}>
                         Enter a prompt above to generate a new AI image.
                       </p>
                    </div>
                  )}
               </div>
            </div>

            {/* Sidebar / History */}
            <div className="card flex flex-col overflow-hidden max-h-[600px]">
               <div className="p-4 border-b flex items-center justify-between shrink-0" style={{ borderColor: "var(--c-border)" }}>
                  <h3 className="text-[11px] font-semibold text-white uppercase tracking-wider">Session History</h3>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ background: "var(--c-surface-2)", color: "var(--c-muted)" }}>
                    {history.length} ITEMS
                  </span>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {history.length === 0 && (
                    <div className="py-10 text-center">
                       <p className="text-[12px]" style={{ color: "var(--c-dim)" }}>No images generated yet.</p>
                    </div>
                  )}
                  {history.map((item, i) => (
                    <div key={i} className="flex gap-3 items-center group cursor-pointer"
                      onClick={() => setImage(item.image)}>
                      <div className="w-16 h-16 rounded-lg overflow-hidden border shrink-0 relative"
                        style={{ borderColor: "var(--c-border)" }}>
                        <img src={item.image} alt={item.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-medium text-white truncate mb-1" title={item.prompt}>{item.prompt}</p>
                        <div className="flex gap-2 items-center">
                          <p className="text-[10px]" style={{ color: "var(--c-dim)" }}>{item.timestamp}</p>
                          <button onClick={(e) => { e.stopPropagation(); handleDownload(item.image); }}
                            className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: "var(--c-primary)" }}>
                            Download
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
               </div>
            </div>

          </div>
        </div>
      </Layout>
    </>
  );
}
