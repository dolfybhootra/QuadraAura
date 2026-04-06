import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import ChatBubble from "../components/ChatBubble";
import TypingIndicator from "../components/TypingIndicator";
import { Button } from "@/components/ui/button";
import { Send, Plus, ChevronDown } from "lucide-react";

export default function Chat() {
    const { user } = useAuth();
    const [subject, setSubject] = useState(user?.subjects?.[0] || "Maths");
    const [messages, setMessages] = useState([]);
    const [conversationId, setConversationId] = useState(null);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [showSubjectPicker, setShowSubjectPicker] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        loadConversation(subject);
    }, [subject]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, sending]);

    const loadConversation = async (subj) => {
        setLoadingHistory(true);
        const convos = await base44.entities.Conversation.filter(
            { subject: subj },
            "-updated_date",
            1
        );
        if (convos.length > 0) {
            setConversationId(convos[0].id);
            setMessages(convos[0].messages || []);
        } else {
            setConversationId(null);
            setMessages([]);
        }
        setLoadingHistory(false);
    };

    const handleSend = async () => {
        const text = input.trim();
        if (!text || sending) return;

        setInput("");
        const userMsg = { role: "user", content: text, timestamp: new Date().toISOString() };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setSending(true);

        // Get last 10 messages for context
        const contextMessages = newMessages.slice(-10);

        const systemPrompt = `You are EduMind, a friendly and patient AI tutor for school students in Grade ${user?.grade_level || 10
            }. You explain concepts step-by-step using simple language and real-life analogies. After every explanation, ask one follow-up question to check understanding. Keep answers concise but complete. If a student seems confused, try a different analogy. You follow the NCERT/CBSE curriculum. Subject: ${subject}.`;

        const prompt = contextMessages
            .map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.content}`)
            .join("\n\n");

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: `${systemPrompt}\n\nConversation:\n${prompt}\n\nTutor:`,
        });

        const assistantMsg = {
            role: "assistant",
            content: aiResponse,
            timestamp: new Date().toISOString(),
        };

        const updatedMessages = [...newMessages, assistantMsg];
        setMessages(updatedMessages);

        // Save conversation
        if (conversationId) {
            await base44.entities.Conversation.update(conversationId, {
                messages: updatedMessages,
            });
        } else {
            const newConvo = await base44.entities.Conversation.create({
                subject,
                messages: updatedMessages,
            });
            setConversationId(newConvo.id);
        }

        setSending(false);
        inputRef.current?.focus();
    };

    const handleNewChat = () => {
        setConversationId(null);
        setMessages([]);
        setInput("");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const subjects = user?.subjects || ["Maths"];

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)]">
            {/* Top bar */}
            <div className="border-b border-border bg-card/50 backdrop-blur-sm px-4 sm:px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button
                            onClick={() => setShowSubjectPicker(!showSubjectPicker)}
                            className="flex items-center gap-2 bg-muted hover:bg-muted/80 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                        >
                            {subject}
                            <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        {showSubjectPicker && (
                            <div className="absolute top-full mt-1 left-0 bg-card border border-border rounded-xl shadow-xl z-10 py-1 min-w-[140px]">
                                {subjects.map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => {
                                            setSubject(s);
                                            setShowSubjectPicker(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors ${s === subject ? "text-primary font-medium" : ""
                                            }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleNewChat}
                    className="text-muted-foreground rounded-xl"
                >
                    <Plus className="w-4 h-4 mr-1" />
                    New Chat
                </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
                {loadingHistory ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center max-w-md">
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                <Send className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="text-lg font-semibold mb-1">Ask me anything about {subject}</h3>
                            <p className="text-sm text-muted-foreground">
                                I'm your AI tutor. I'll explain concepts step-by-step with simple analogies.
                            </p>
                            <div className="flex flex-wrap gap-2 justify-center mt-4">
                                {getSuggestions(subject).map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            setInput(s);
                                            inputRef.current?.focus();
                                        }}
                                        className="text-xs bg-muted hover:bg-muted/80 px-3 py-1.5 rounded-full text-muted-foreground transition-colors"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg, i) => (
                            <ChatBubble key={i} message={msg} />
                        ))}
                        {sending && <TypingIndicator />}
                    </>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-border bg-card/50 backdrop-blur-sm px-4 sm:px-6 py-3">
                <div className="max-w-3xl mx-auto flex items-end gap-2">
                    <div className="flex-1 relative">
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Ask about ${subject}...`}
                            rows={1}
                            className="w-full resize-none bg-muted border-0 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 max-h-32"
                            style={{ minHeight: "44px" }}
                        />
                    </div>
                    <Button
                        size="icon"
                        className="rounded-xl h-11 w-11 flex-shrink-0"
                        disabled={!input.trim() || sending}
                        onClick={handleSend}
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center mt-2">
                    Press Enter to send · Shift + Enter for new line
                </p>
            </div>
        </div>
    );
}

function getSuggestions(subject) {
    const map = {
        Maths: ["Explain quadratic formula", "What is an AP?", "How to solve linear equations?"],
        Physics: ["What is Newton's 3rd law?", "Explain work-energy theorem", "How does gravity work?"],
        Chemistry: ["What is pH scale?", "Explain chemical bonding", "Types of chemical reactions?"],
        Biology: ["How does photosynthesis work?", "Explain DNA replication", "What is mitosis?"],
        History: ["Causes of French Revolution", "Gandhi's Salt March", "Industrial Revolution impact"],
        English: ["How to write an essay?", "Explain active and passive voice", "What are literary devices?"],
    };
    return map[subject] || map.Maths;
}