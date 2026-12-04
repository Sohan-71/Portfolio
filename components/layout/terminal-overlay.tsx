"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, X } from "lucide-react";

import { EASE } from "@/lib/ease";
import { site } from "@/lib/site";

/**
 * Hidden in-page terminal easter egg.
 *
 * Toggle: backtick (`) or Ctrl/Cmd+K anywhere on the page, or the
 * terminal button in the nav. Type `help` for the command list.
 */

type Line = { id: number; kind: "input" | "output"; text: string };

const WELCOME: string[] = [
  "sohan-os v1.0 — type `help` to see available commands.",
  "",
];

const BANNER = [
  " ██████╗ ██╗  ██╗ █████╗ ███╗   ██╗",
  " ██╔══██╗██║  ██║██╔══██╗████╗  ██║",
  " ██████╔╝███████║███████║██╔██╗ ██║",
  " ██╔══██╗╚════██║██╔══██║██║╚██╗██║",
  " ██║  ██║     ██║██║  ██║██║ ╚████║",
  " ╚═╝  ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝",
  " Sohan Bhattacharya — developer in progress",
  "",
];

const HELP_LINES = [
  "Available commands:",
  "  help        show this list",
  "  about       who is behind this site",
  "  projects    list the projects",
  "  skills      show the skill constellation",
  "  contact     how to reach me",
  "  whoami      the honest answer",
  "  clear       wipe the screen",
  "  exit        close the terminal (or press Esc)",
  "",
];

function linesFor(command: string): string[] {
  const cmd = command.trim().toLowerCase();

  switch (cmd) {
    case "help":
      return HELP_LINES;
    case "about":
      return [
        site.about.description,
        "",
        `Interests: ${site.about.concepts.map((c) => c.title).join(" · ")}`,
        "",
      ];
    case "projects":
      return [
        ...site.projects.items.map(
          (p) => `${p.index}  ${p.name} — ${p.tagline} [${p.status}]`,
        ),
        "",
        "Tip: `open <n>` opens the GitHub repo (if public yet).",
        "",
      ];
    case "skills":
      return [
        "SOHAN core:",
        ...site.skills.nodes.map((n) => `  • ${n.label.padEnd(14)} ${n.note}`),
        "",
      ];
    case "contact":
      return [
        `email    ${site.contact.email}`,
        `github   ${site.contact.github}`,
        `linkedin ${site.contact.linkedin}`,
        "",
        "Fastest reply: email. Most honest answer: the one you're reading.",
        "",
      ];
    case "whoami":
      return [
        "a CSE student who builds things and then figures out how they work.",
        "(you, meanwhile, found the easter egg — so probably a fellow dev)",
        "",
      ];
    case "open":
      return ["Usage: `open 1`, `open 2` ... — try `projects` first.", ""];
    case "sudo":
      return ["nice try. this terminal is friendlier than that.", ""];
    case "ls":
      return ["about  projects  skills  contact  secret.txt", ""];
    case "cat":
      return ["Usage: cat secret.txt", ""];
    case "cat secret.txt":
      return [
        "You actually typed it. Respect.",
        "",
        "Easter egg #2: press ` on this page anytime.",
        "Easter egg #3: try `sudo hire-me`.",
        "",
      ];
    case "sudo hire-me":
      return [
        "[sudo] password for recruiter: ********",
        "access granted.",
        "",
        `→ ${site.contact.email}`,
        "→ or the contact section above. I reply fast.",
        "",
      ];
    case "exit":
      return ["__EXIT__"];
    case "clear":
      return ["__CLEAR__"];
    case "":
      return [];
    default:
      return [
        `command not found: ${cmd}`,
        "try `help` — or `cat secret.txt` if you're feeling curious.",
        "",
      ];
  }
}

export function TerminalOverlay(): ReactNode {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);
  const nextId = () => ++idCounter.current;

  const close = useCallback(() => setOpen(false), []);

  const pushLines = useCallback((texts: string[]) => {
    setLines((prev) => {
      const next = texts.map((text) => ({ id: nextId(), kind: "output" as const, text }));
      const merged = [...prev, ...next];
      return merged.length > 220 ? merged.slice(merged.length - 220) : merged;
    });
  }, []);

  const openTerminal = useCallback(() => {
    setOpen(true);
    setLines((prev) =>
      prev.length === 0
        ? [...BANNER, ...WELCOME].map((text) => ({ id: nextId(), kind: "output" as const, text }))
        : prev,
    );
  }, []);

  const runCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      setLines((prev) => [
        ...prev,
        { id: nextId(), kind: "input", text: trimmed },
      ]);
      if (trimmed) {
        setHistory((prev) => [...prev, trimmed]);
        setHistoryIndex(-1);
      }
      const out = linesFor(trimmed);
      if (out.includes("__EXIT__")) {
        close();
        return;
      }
      if (out.includes("__CLEAR__")) {
        setLines([]);
        return;
      }
      if (out.length > 0) pushLines(out);
    },
    [close, pushLines],
  );

  // Global shortcuts: ` or Ctrl/Cmd+K toggles; Esc closes.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typingElsewhere =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (e.key === "`" && !typingElsewhere) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !typingElsewhere) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // Lock body scroll while open (Lenis included) + focus the input.
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Keep the view pinned to the newest line.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = inputRef.current?.value ?? "";
    if (inputRef.current) inputRef.current.value = "";
    runCommand(value);
  };

  const onKeyDownInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      if (history.length === 0) return;
      let idx = historyIndex;
      if (e.key === "ArrowUp") {
        idx = idx < 0 ? history.length - 1 : Math.max(0, idx - 1);
      } else {
        idx = idx < 0 ? -1 : Math.min(history.length - 1, idx + 1);
      }
      setHistoryIndex(idx);
      if (inputRef.current) inputRef.current.value = idx >= 0 ? (history[idx] ?? "") : "";
    }
  };

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="terminal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-background/70 px-4 pt-[10vh] backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <motion.div
              key="terminal-window"
              role="dialog"
              aria-modal="true"
              aria-label="Hidden terminal"
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-slate/97 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
            >
              {/* Title bar */}
              <div className="flex items-center justify-between border-b border-border bg-surface-raised/90 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                  <span className="ml-3 font-mono text-[11px] tracking-[0.14em] text-foreground/55 uppercase">
                    sohan@portfolio — zsh
                  </span>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close terminal"
                  className="focus-ring rounded-full p-1 text-foreground/50 transition-colors hover:text-foreground"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Output */}
              <div
                ref={scrollRef}
                className="h-[46vh] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.55] sm:text-[13px]"
                onMouseDown={() => inputRef.current?.focus()}
              >
                {lines.map((line) =>
                  line.kind === "input" ? (
                    <p key={line.id} className="text-ivory">
                      <span className="text-lavender">➜</span>{" "}
                      <span className="text-foreground/60">~</span> {line.text}
                    </p>
                  ) : (
                    <pre
                      key={line.id}
                      className="whitespace-pre-wrap text-foreground/75"
                    >
                      {line.text}
                    </pre>
                  ),
                )}
                <form onSubmit={onSubmit} className="mt-1 flex items-center gap-2">
                  <label htmlFor="terminal-input" className="sr-only">
                    Terminal command
                  </label>
                  <span aria-hidden="true" className="text-lavender">
                    ➜ ~
                  </span>
                  <input
                    id="terminal-input"
                    ref={inputRef}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    onKeyDown={onKeyDownInput}
                    className="w-full bg-transparent text-foreground caret-lavender outline-none"
                  />
                </form>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Nav hint button — subtle, discoverable, matches nav shell */}
      <button
        type="button"
        onClick={openTerminal}
        aria-label="Open terminal"
        title="Open terminal (press `)"
        className="nav-shell focus-ring fixed right-4 bottom-4 z-50 flex h-10 w-10 items-center justify-center rounded-full text-foreground/60 transition-colors hover:text-lavender"
      >
        <Terminal size={16} />
      </button>
    </>
  );
}
