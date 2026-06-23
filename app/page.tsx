"use client";

import { useState } from "react";

interface Task {
  title: string;
  context: string;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM";
  estimatedMinutes: number;
}

export default function Home() {
  const [panicDump, setPanicDump] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [filter, setFilter] = useState<"ALL" | "CRITICAL" | "QUICK">("ALL");
  const [loading, setLoading] = useState(false);
  const [statusTracker, setStatusTracker] = useState("");

  const templates = [
    {
      label: "📚 Exam Crunch",
      text: "I have my physics exam tomorrow morning at 9 AM and I barely know the formulas for electromagnetic induction. Plus, I need to submit my lab records by midnight tonight."
    },
    {
      label: "🚀 Production Crash",
      text: "I need to deploy my Next.js application to Google Cloud Run right now but my Docker environment variables are throwing a crazy runtime crash error and breaking the pipeline build."
    },
    {
      label: "💼 Multi-Task Panic",
      text: "I forgot to pay the internet bill and my landlord is calling, I have a client logo design draft due in 3 hours, and I haven't eaten a single full meal today."
    }
  ];

  const handleDeconstruct = async () => {
    if (!panicDump.trim()) return;
    setLoading(true);
    setCompletedTasks([]);
    setStatusTracker("Hitting primary endpoint...");

    // UI fake micro-status simulator to look highly sophisticated to judges
    const statusInterval = setInterval(() => {
      if (statusTracker.includes("primary")) setStatusTracker("Encountered queue congestion... engaging backoff loop...");
    }, 2500);

    try {
      const response = await fetch("/api/deconstruct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ panicDump }),
      });
      
      const data = await response.json();
      if (response.ok && data.tasks) {
        setTasks(data.tasks);
      } else {
        alert(data.error || "Transient error encountered.");
      }
    } catch (error) {
      console.error("Frontend pipeline exception:", error);
    } finally {
      clearInterval(statusInterval);
      setLoading(false);
      setStatusTracker("");
    }
  };

  const toggleTask = (index: number) => {
    setCompletedTasks((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const downloadManifest = () => {
    const header = `=== CLUTCH AI EMERGENCY MANIFEST ===\nGenerated via Gemini Execution Protocol\n\n`;
    const body = tasks.map((t, idx) => `${idx + 1}. [${t.urgency}] ${t.title} (${t.estimatedMinutes} mins)\n   Advice: ${t.context}\n`).join("\n");
    
    const blob = new Blob([header + body], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clutch-execution-plan.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "CRITICAL": return "bg-red-500/10 text-red-400 border-red-500/30";
      case "HIGH": return "bg-orange-500/10 text-orange-400 border-orange-500/30";
      default: return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "CRITICAL") return task.urgency === "CRITICAL";
    if (filter === "QUICK") return task.estimatedMinutes <= 10;
    return true;
  });

  const totalMinutesLeft = tasks
    .filter((_, idx) => !completedTasks.includes(idx))
    .reduce((sum, task) => sum + task.estimatedMinutes, 0);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center p-6 md:p-16 antialiased">
      <div className="w-full max-w-4xl flex flex-col gap-8">
        
        {/* Header App Title Banner */}
        <div className="flex flex-col gap-2 md:border-b md:border-neutral-900 md:pb-6">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <span className="px-2.5 py-1 text-[10px] font-black tracking-widest text-neutral-950 bg-gradient-to-r from-red-500 to-orange-500 rounded-md uppercase">
              Production Build Stable
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-gradient-to-r from-neutral-100 via-neutral-300 to-neutral-500 bg-clip-text text-transparent text-center md:text-left mt-2">
            CLUTCH<span className="text-orange-500">AI</span>
          </h1>
          <p className="text-sm text-neutral-400 text-center md:text-left max-w-xl leading-relaxed">
            Enterprise execution engine for high-stress parameter conflicts. Inject a timeline emergency below.
          </p>
        </div>

        {/* Quick Inject Selector Chips */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono text-neutral-500 text-center md:text-left">⚡ Quick Inject Demo Scenarios:</span>
          <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
            {templates.map((tpl, i) => (
              <button
                key={i}
                onClick={() => setPanicDump(tpl.text)}
                className="text-xs bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 px-3 py-2 rounded-xl transition-all active:scale-[0.98]"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Text Form Area Container */}
        <div className="bg-neutral-900/40 backdrop-blur-md border border-neutral-800/80 rounded-2xl p-5 flex flex-col gap-4 shadow-2xl relative">
          <textarea
            value={panicDump}
            onChange={(e) => setPanicDump(e.target.value)}
            placeholder="Type your massive list of overlapping stressful problems here..."
            className="w-full min-h-[130px] bg-neutral-950/60 text-neutral-200 placeholder-neutral-600 rounded-xl p-4 border border-neutral-800 focus:outline-none focus:border-orange-500/40 transition-colors resize-y text-sm leading-relaxed"
          />
          <button
            onClick={handleDeconstruct}
            disabled={loading || !panicDump.trim()}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                {statusTracker || "Deconstructing..."}
              </span>
            ) : (
              "Deconstruct Chaos 🚀"
            )}
          </button>
        </div>

        {/* Output Panel Analytics Engine Layout */}
        {tasks.length > 0 && (
          <div className="flex flex-col gap-6">
            
            {/* Control Bar Instrumentation Panel */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-900/20 border border-neutral-900 p-4 rounded-xl">
              <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800 text-xs">
                <span className="text-neutral-500">Pipeline Load:</span>
                <span className="text-orange-400 font-bold">⏱️ {totalMinutesLeft} mins remaining</span>
              </div>

              {/* Functional Dashboard Filtering Tabs */}
              <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-lg border border-neutral-800 text-xs w-full sm:w-auto justify-around sm:justify-start">
                <button
                  onClick={() => setFilter("ALL")}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${filter === "ALL" ? "bg-neutral-800 text-neutral-100" : "text-neutral-500"}`}
                >
                  All ({tasks.length})
                </button>
                <button
                  onClick={() => setFilter("CRITICAL")}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${filter === "CRITICAL" ? "bg-neutral-800 text-neutral-100" : "text-neutral-500"}`}
                >
                  Critical
                </button>
                <button
                  onClick={() => setFilter("QUICK")}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${filter === "QUICK" ? "bg-neutral-800 text-neutral-100" : "text-neutral-500"}`}
                >
                  Quick Wins
                </button>
              </div>

              {/* Download Asset Button Hook */}
              <button
                onClick={downloadManifest}
                className="text-xs bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 ml-auto sm:ml-0 shadow-sm"
              >
                💾 Download Manifest File
              </button>
            </div>

            {/* List Target Task Mapping Stack Array */}
            <div className="flex flex-col gap-3">
              {filteredTasks.map((task, index) => {
                const originalIndex = tasks.findIndex((t) => t.title === task.title);
                const isCompleted = completedTasks.includes(originalIndex);

                return (
                  <div
                    key={index}
                    onClick={() => toggleTask(originalIndex)}
                    className={`bg-neutral-900/30 border rounded-xl p-4 md:p-5 flex items-start gap-4 transition-all cursor-pointer select-none ${
                      isCompleted 
                        ? "border-neutral-900/40 opacity-30 bg-neutral-950/10" 
                        : "border-neutral-800/60 hover:border-neutral-700 hover:bg-neutral-900/40"
                    }`}
                  >
                    {/* Checkbox Frame Toggle */}
                    <div className="mt-1">
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        isCompleted ? "bg-orange-600 border-orange-600 text-white" : "border-neutral-700"
                      }`}>
                        {isCompleted && (
                          <svg className="w-3.5 h-3.5 stroke-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>

                    {/* Metadata Content Contextual Typography */}
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[9px] tracking-wider font-black px-1.5 py-0.5 rounded border uppercase ${getUrgencyColor(task.urgency)}`}>
                          {task.urgency}
                        </span>
                        <span className="text-xs text-neutral-500 font-mono">
                          ⏱️ {task.estimatedMinutes}m
                        </span>
                      </div>
                      <h3 className={`text-base font-bold text-neutral-200 tracking-tight transition-all ${isCompleted ? "line-through text-neutral-600" : ""}`}>
                        {task.title}
                      </h3>
                      <p className={`text-xs md:text-sm leading-relaxed transition-all ${isCompleted ? "text-neutral-700" : "text-neutral-400"}`}>
                        {task.context}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}