"use client";

import { useMemo, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import {
  ArrowUp,
  Bot,
  Braces,
  Cpu,
  FileCode2,
  MonitorCog,
  Wand2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Message,
  MessageContent,
  MessageGroup,
} from "@/components/ui/message";
import { Bubble, BubbleContent } from "@/components/ui/bubble";

const models = [
  {
    label: "GPT-5 Coder",
    value: "gpt-5-coder",
    helper: "Best for full app builds and refactors.",
  },
  {
    label: "GPT-5 Fast",
    value: "gpt-5-fast",
    helper: "Best for quick edits and drafts.",
  },
  {
    label: "GPT-4.1",
    value: "gpt-4.1",
    helper: "Best for compatibility and clear explanations.",
  },
];

const promptTemplates = [
  {
    label: "Build",
    icon: Braces,
    helper: "For new pages, app shells, and production-ready features.",
  },
  {
    label: "Redesign",
    icon: MonitorCog,
    helper: "For cleaner UI, smoother motion, and simpler layout.",
  },
  {
    label: "Fix",
    icon: Wand2,
    helper: "For bugs, errors, runtime issues, and careful checks.",
  },
  {
    label: "Explain",
    icon: FileCode2,
    helper: "For learning, walkthroughs, and small next steps.",
  },
];

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  model?: string;
};

export default function HomePage() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(models[0].value);
  const [activeTemplate, setActiveTemplate] = useState(promptTemplates[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const selectedModel = useMemo(
    () => models.find((item) => item.value === model) ?? models[0],
    [model],
  );

  const canSend = prompt.trim().length > 0;

  function selectTemplate(template: (typeof promptTemplates)[number]) {
    setActiveTemplate(template);
  }

  function handleSubmit() {
    const cleanPrompt = prompt.trim();

    if (!cleanPrompt) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: cleanPrompt,
      model,
    };

    const assistantMessage: ChatMessage = {
      id: Date.now() + 1,
      role: "assistant",
      model,
      content: `Using ${selectedModel.label} with the ${activeTemplate.label.toLowerCase()} template. I will keep this chat context, work from your prompt, and return the implementation with the checks that prove it works.`,
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setPrompt("");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-5 text-foreground sm:px-6">
      <nav className="mx-auto flex w-full max-w-3xl items-center justify-end gap-2">
        <ModeToggle />
        <UserButton />
      </nav>

      <section className="mx-auto flex min-h-[calc(100vh-76px)] w-full max-w-3xl flex-col justify-center gap-4 py-8">
        {messages.length > 0 && (
          <MessageGroup className="max-h-[42vh] overflow-y-auto rounded-2xl border bg-card/60 p-3 shadow-sm animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
            {messages.map((message) => (
              <Message
                key={message.id}
                align={message.role === "user" ? "end" : "start"}
              >
                <MessageContent>
                  <Bubble
                    align={message.role === "user" ? "end" : "start"}
                    variant={message.role === "user" ? "default" : "outline"}
                  >
                    <BubbleContent>
                      <span className="whitespace-pre-wrap">
                        {message.content}
                      </span>
                    </BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            ))}
          </MessageGroup>
        )}

        <form
          className="rounded-3xl border bg-card shadow-xl shadow-foreground/5 transition-all duration-500 animate-in fade-in-0 zoom-in-95"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <Textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask AI to build, fix, redesign, or explain code..."
            className="min-h-36 rounded-b-none border-0 bg-transparent px-5 py-5 text-base leading-7 shadow-none focus-visible:ring-0"
          />

          <div className="border-t px-3 py-3">
            <div className="flex flex-wrap gap-2 pb-3">
              {promptTemplates.map((template, index) => (
                <Button
                  key={template.label}
                  type="button"
                  variant={
                    activeTemplate.label === template.label
                      ? "secondary"
                      : "outline"
                  }
                  className="gap-2 bg-background/70 transition-all duration-300 hover:-translate-y-0.5"
                  style={{ animationDelay: `${index * 60}ms` }}
                  onClick={() => selectTemplate(template)}
                  aria-pressed={activeTemplate.label === template.label}
                >
                  <template.icon className="size-4" />
                  {template.label}
                </Button>
              ))}
            </div>
            <p className="pb-3 text-sm text-muted-foreground">
              {activeTemplate.helper}
            </p>

            <div className="flex items-center gap-2 border-t pt-3">
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="h-10 flex-1 rounded-2xl bg-background sm:max-w-56">
                  <Cpu className="size-4 text-primary" />
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <p className="hidden flex-1 text-sm text-muted-foreground sm:block">
                {selectedModel.helper}
              </p>

              <Button
                type="submit"
                size="icon-lg"
                disabled={!canSend}
                className="rounded-full transition-all duration-300 hover:-translate-y-0.5"
              >
                {canSend ? (
                  <ArrowUp className="size-5" />
                ) : (
                  <Bot className="size-5" />
                )}
                <span className="sr-only">Send prompt</span>
              </Button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
