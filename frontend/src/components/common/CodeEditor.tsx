import { useState, useRef, useCallback } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { Settings2, Minus, Plus, Maximize2, Minimize2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "vs-dark", label: "VS Code Dark" },
  { id: "hc-black", label: "High Contrast" },
] as const;

interface Props {
  value: string;
  language: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  onSubmit?: () => void;
}

export function CodeEditor({ value, language, onChange, onRun, onSubmit }: Props) {
  const [theme, setTheme] = useState<string>("vs-dark");
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const editorRef = useRef<any>(null);

  const handleMount: OnMount = useCallback((editor, monaco) => {
    editorRef.current = editor;

    monaco.editor.defineTheme("codearena-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6A9955", fontStyle: "italic" },
        { token: "keyword", foreground: "C586C0" },
        { token: "string", foreground: "CE9178" },
        { token: "number", foreground: "B5CEA8" },
        { token: "type", foreground: "4EC9B0" },
      ],
      colors: {
        "editor.background": "#0D1117",
        "editor.foreground": "#E6EDF3",
        "editorLineNumber.foreground": "#3D4451",
        "editorLineNumber.activeForeground": "#7D8590",
        "editor.selectionBackground": "#1F6FEB40",
        "editor.lineHighlightBackground": "#161B22",
        "editorCursor.foreground": "#E36209",
        "editor.inactiveSelectionBackground": "#1F6FEB20",
        "scrollbarSlider.background": "#30363D",
        "scrollbarSlider.hoverBackground": "#484F58",
      },
    });

    monaco.editor.setTheme("codearena-dark");
    setTheme("codearena-dark");

    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => onRun?.()
    );
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => onSubmit?.()
    );
  }, [onRun, onSubmit]);

  const containerClass = cn(
    "flex h-full flex-col",
    isFullscreen && "fixed inset-0 z-[100] bg-[#0D1117]"
  );

  return (
    <div className={containerClass}>
     
      <div className="flex items-center justify-between border-b border-border/50 bg-[#0D1117] px-3 py-1.5">
        <span className="text-[11px] font-mono text-muted-foreground/60">{language}</span>
        <div className="flex items-center gap-1">
     
          <button
            onClick={() => setFontSize(s => Math.max(10, s - 1))}
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors"
            title="Decrease font size"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-7 text-center text-[11px] font-mono text-muted-foreground">{fontSize}</span>
          <button
            onClick={() => setFontSize(s => Math.min(24, s + 1))}
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors"
            title="Increase font size"
          >
            <Plus className="h-3 w-3" />
          </button>

         
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors ml-1"
                title="Editor settings"
              >
                <Settings2 className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel className="text-xs">Editor Theme</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setTheme("codearena-dark")}
                className={cn("text-xs", theme === "codearena-dark" && "text-primary")}
              >
                codearena Dark
              </DropdownMenuItem>
              {THEMES.map(t => (
                <DropdownMenuItem
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={cn("text-xs", theme === t.id && "text-primary")}
                >
                  {t.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-[10px] text-muted-foreground font-normal">
                Ctrl+Enter → Run
              </DropdownMenuLabel>
              <DropdownMenuLabel className="text-[10px] text-muted-foreground font-normal">
                Ctrl+Shift+Enter → Submit
              </DropdownMenuLabel>
            </DropdownMenuContent>
          </DropdownMenu>

        
          <button
            onClick={() => setIsFullscreen(f => !f)}
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors"
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </button>
        </div>
      </div>

      <div className="flex-1">
        <Editor
          height="100%"
          theme={theme}
          language={language}
          value={value}
          onMount={handleMount}
          onChange={(v) => onChange(v ?? "")}
          options={{
            fontSize,
            automaticLayout: true,
            fontFamily: "JetBrains Mono, ui-monospace, Menlo, Consolas, monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            padding: { top: 14, bottom: 14 },
            tabSize: 4,
            lineNumbersMinChars: 3,
            renderLineHighlight: "all",
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true, indentation: true },
            suggest: { showMethods: true, showFunctions: true },
            quickSuggestions: true,
            autoClosingBrackets: "always",
            autoClosingQuotes: "always",
            formatOnPaste: true,
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  );
}
