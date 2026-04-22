import { useState, useRef } from "react";
import { ArrowUpTrayIcon, DocumentIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { uploadFileAPI } from "@/services/api";

export default function FileUpload({ onUploadSuccess, accept = ".jpg,.png,.jpeg,.pdf,.docx" }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError("");
    if (!selectedFile) return false;
    
    // Check extension
    const ext = "." + selectedFile.name.split(".").pop().toLowerCase();
    if (!accept.includes(ext) && accept !== "*") {
      setError(`Invalid file type. Supported: ${accept}`);
      return false;
    }
    
    // Check size (20MB)
    if (selectedFile.size > 20 * 1024 * 1024) {
      setError("File exceeds 20MB size limit.");
      return false;
    }
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
        uploadFile(selectedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
        uploadFile(selectedFile);
      }
    }
  };

  const uploadFile = async (fileToUpload) => {
    setUploadProgress(1); // start
    const formData = new FormData();
    formData.append("file", fileToUpload);

    try {
      const res = await uploadFileAPI(formData, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      });
      
      setUploadProgress(100);
      setTimeout(() => {
        setFile(null); // Clear after 1 second of success
        setUploadProgress(0);
        if (onUploadSuccess) onUploadSuccess(res.data.data);
      }, 1000);
      
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred during upload.");
      setUploadProgress(0);
      setFile(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  return (
    <div className="w-full">
      {!file ? (
        <label
          className={`relative flex flex-col items-center justify-center w-full h-32 md:h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
            dragActive ? "border-indigo-500 bg-indigo-500/10" : "border-gray-700 bg-surface-2 hover:border-gray-500 hover:bg-gray-800/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={!dragActive ? { background: "var(--c-surface-2)", borderColor: "var(--c-border)" } : {}}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
            <ArrowUpTrayIcon className={`w-8 h-8 mb-3 ${dragActive ? "text-indigo-400" : "text-gray-400"}`} />
            <p className="mb-2 text-sm text-gray-400">
              <span className="font-semibold text-white">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">Supported: {accept.replaceAll(".", "").toUpperCase()} (Max: 20MB)</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleChange}
          />
        </label>
      ) : (
        <div className="relative flex items-center p-4 border rounded-xl" style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}>
          <div className="w-10 h-10 flex-shrink-0 bg-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center mr-4">
               {file.type.startsWith("image/") ? (
                 <ArrowUpTrayIcon className="w-5 h-5" />
               ) : (
                 <DocumentIcon className="w-5 h-5" />
               )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{file.name}</p>
            <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
          {uploadProgress < 100 && uploadProgress > 0 ? (
            <span className="ml-4 text-xs text-indigo-400 font-medium">{uploadProgress}%</span>
          ) : uploadProgress === 100 ? (
            <span className="ml-4 text-xs text-emerald-400 font-medium whitespace-nowrap">Uploaded!</span>
          ) : (
            <button onClick={removeFile} className="ml-4 p-1 text-gray-500 hover:text-white transition-colors cursor-pointer z-10 relative">
              <XMarkIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
           <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
           {error}
        </p>
      )}
    </div>
  );
}
