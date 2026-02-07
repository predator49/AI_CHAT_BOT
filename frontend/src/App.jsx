import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import ChatMessage from "./ChatMessage";

function App() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! I'm JARVIS. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  /* Auto scroll */
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Voice Recognition */
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };

    recognitionRef.current = recognition;
  }, []);

  /* Send Message */
  const handleSend = async () => {
    if ((!input.trim() && !file) || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: input || (file ? `📎 ${file.name}` : ""),
      },
    ]);

    setLoading(true);

    const formData = new FormData();
    formData.append("message", input);
    if (file) formData.append("file", file);

    setInput("");
    setFile(null);

    try {
      const res = await axios.post(
        "http://localhost:8000/chat",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: res.data.response },
      ]);
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Failed to process message or file." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* Voice toggle */
  const handleVoiceInput = () => {
    if (!recognitionRef.current) return;
    listening
      ? recognitionRef.current.stop()
      : recognitionRef.current.start();
  };

  /* File select */
  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0B0E14] text-gray-200">

      {/* Header */}
      <header className="px-6 py-4 border-b border-gray-800">
        <h1 className="text-lg font-semibold">
          JARVIS <span className="text-blue-500">AI</span>
        </h1>
      </header>

      {/* Chat */}
      <main className="flex-1 overflow-y-auto px-4">
        <div className="max-w-3xl mx-auto py-6">
          {messages.map((m, i) => (
            <ChatMessage key={i} role={m.role} text={m.text} />
          ))}
          {loading && (
            <p className="text-sm text-gray-500 ml-12 animate-pulse">
              JARVIS is thinking…
            </p>
          )}
          <div ref={scrollRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="p-4">
        <div className="max-w-3xl mx-auto relative">

          {/* File Preview */}
          {file && (
            <div className="mb-2 bg-gray-800 px-3 py-2 rounded-lg text-sm flex justify-between">
              <span className="truncate">📎 {file.name}</span>
              <button
                onClick={() => setFile(null)}
                className="text-red-400"
              >
                Remove
              </button>
            </div>
          )}

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type, speak, or upload…"
            className="w-full bg-[#1A1D23] border border-gray-700 rounded-2xl py-4 pl-5 pr-48 outline-none focus:ring-2 focus:ring-blue-500/40"
          />

          {/* Buttons */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">

            {/* Upload */}
            <button
              onClick={() => fileInputRef.current.click()}
              className="px-3 py-2 bg-gray-200 text-black rounded-xl hover:bg-gray-300 text-sm font-medium"
            >
              Upload
            </button>

            {/* Voice */}
            <button
              onClick={handleVoiceInput}
              className={`px-3 py-2 rounded-xl text-sm font-medium text-black ${
                listening
                  ? "bg-red-300 animate-pulse"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {listening ? "Stop" : "Listen"}
            </button>

            {/* Send */}
            <button
              onClick={handleSend}
              disabled={loading}
              className="px-3 py-2 bg-blue-300 text-black rounded-xl hover:bg-blue-400 disabled:opacity-40 text-sm font-medium"
            >
              Send
            </button>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={handleFileChange}
          />
        </div>
      </footer>
    </div>
  );
}

export default App;
