import { useState, type FormEvent } from 'react';
import {
  Plus,
  Send,
  Trash2,
  LifeBuoy,
  ArrowRight,
  Lock,
  MessageCircleHeart,
  X,
} from 'lucide-react';
import type { ChatConversation, PageId } from '../types/wellness';
import { MoodFace, RobotCompanionIllustration } from '../components/Illustrations';
import { CircularBackButton, CurvedHeroHeader, ToggleSwitch, WarmCard } from '../components/UiPrimitives';

const QUICK_PROMPTS = [
  'I feel stressed about upcoming exams.',
  'How can I wind down for better sleep tonight?',
  'I am grateful for a small win today.',
];

export function ChatPage({
  conversations,
  onCreateConversation,
  onDeleteConversation,
  onSendMessage,
  onNavigate,
}: {
  conversations: ChatConversation[];
  onCreateConversation: (input: {
    topic: string;
    style: ChatConversation['style'];
    goal: string;
    isPrivate: boolean;
  }) => Promise<ChatConversation>;
  onDeleteConversation: (id: string) => Promise<void>;
  onSendMessage: (
    conversationId: string,
    text: string,
    style: ChatConversation['style']
  ) => Promise<void>;
  onNavigate: (page: PageId) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id || '');
  const [draftMsg, setDraftMsg] = useState('');
  const [sending, setSending] = useState(false);

  // New conversation modal state
  const [showNewModal, setShowNewModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState<ChatConversation['style']>('Balanced');
  const [goal, setGoal] = useState('Reduce Stress Level');
  const [isPrivate, setIsPrivate] = useState(true);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<ChatConversation | null>(null);

  const activeConv =
    conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  const handleSend = async (e?: FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const content = (overrideText ?? draftMsg).trim();
    if (!content || !activeConv || sending) return;
    setDraftMsg('');
    setSending(true);
    try {
      await onSendMessage(activeConv.id, content, activeConv.style);
    } finally {
      setSending(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const created = await onCreateConversation({
      topic: topic.trim() || 'Mindful Check-in',
      style,
      goal,
      isPrivate,
    });
    setSelectedId(created.id);
    setTopic('');
    setShowNewModal(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteConversation(deleteTarget.id);
    if (selectedId === deleteTarget.id) {
      const next = conversations.find((c) => c.id !== deleteTarget.id);
      setSelectedId(next?.id || '');
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Empathy Orange Header matching Figma "My Conversations" */}
      <CurvedHeroHeader tone="orange">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Mindful AI Companion
              </h1>
              <p className="text-sm text-[#FFF0E8]">
                {conversations.length} conversations · Placeholder demo responses ready for FastAPI LLM route
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0B] hover:bg-[#E5E5E5] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Conversation
          </button>
        </div>
      </CurvedHeroHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 min-h-[560px]">
        {/* Conversation List Sidebar */}
        <WarmCard className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-base font-bold text-[#FFFFFF]">Recent ({conversations.length})</h2>
            <MessageCircleHeart className="h-4 w-4 text-[#FE814B]" />
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[480px] pr-1">
            {conversations.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <RobotCompanionIllustration className="mx-auto h-28 w-28" />
                <p className="text-sm text-[#B8B8B8]">No conversations yet. Start a gentle check-in.</p>
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="rounded-full bg-[#9BB068] px-4 py-2 text-xs font-bold text-[#0B0B0B] cursor-pointer"
                >
                  Start Chat
                </button>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = activeConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={`flex items-center justify-between gap-2 rounded-[22px] p-3.5 transition ${
                      isActive
                        ? 'bg-[#222222] ring-2 ring-[#9BB068]'
                        : 'bg-[#0B0B0B] hover:bg-[#1D1D1D]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(conv.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                    >
                      <MoodFace mood={conv.emotionSummary} size={36} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#FFFFFF]">{conv.topic}</p>
                        <p className="truncate text-xs text-[#8E8E8E]">
                          {conv.messages.length} msgs · {conv.style}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(conv)}
                      aria-label={`Delete conversation ${conv.topic}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#8E8E8E] hover:bg-[#5E2108]/70 hover:text-[#FFA57D] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </WarmCard>

        {/* Active Chat Thread */}
        <div className="lg:col-span-8 flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#161616] shadow-[0_14px_34px_-14px_rgba(0, 0, 0,0.6)] border border-[#FFFFFF]/[0.06]">
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <RobotCompanionIllustration className="h-44 w-44" />
              <h2 className="mt-4 text-xl font-bold text-[#FFFFFF]">Talk to Mindful Companion</h2>
              <p className="mt-1 max-w-sm text-sm text-[#B8B8B8]">
                A supportive reflection partner with automatic crisis-resource routing.
              </p>
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FE814B] px-6 py-3 text-sm font-bold text-[#0B0B0B] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                New Conversation
              </button>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFFFFF]/[0.08] bg-[#1D1D1D] px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <MoodFace mood={activeConv.emotionSummary} size={36} />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-[#FFFFFF]">
                      {activeConv.topic}
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs text-[#B8B8B8]">
                      {activeConv.isPrivate && <Lock className="h-3 w-3 text-[#9BB068]" />}
                      {activeConv.style} tone · {activeConv.goal}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#5E2108] px-3.5 py-1.5 text-xs font-bold text-[#FFA57D] hover:bg-[#7A2C0C] cursor-pointer"
                >
                  <LifeBuoy className="h-3.5 w-3.5" />
                  Crisis Help
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[420px]">
                {activeConv.messages.map((msg) => (
                  <div key={msg.id} className="space-y-2">
                    {/* Emotion detection bar matching Figma */}
                    {msg.emotionTag && (
                      <div
                        className={`mx-auto w-fit rounded-full px-4 py-1 text-xs font-bold ${
                          msg.isCrisis
                            ? 'bg-[#6453C4] text-[#FFFFFF]'
                            : msg.emotionTag.includes('Stressed') || msg.emotionTag.includes('Sad')
                              ? 'bg-[#FE814B] text-[#0B0B0B]'
                              : msg.emotionTag.includes('Calm')
                                ? 'bg-[#9BB068] text-[#0B0B0B]'
                                : 'bg-[#262626] text-[#E5E5E5]'
                        }`}
                      >
                        Emotion: {msg.emotionTag}
                      </div>
                    )}

                    <div
                      className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-[22px] px-4 py-3 text-sm leading-relaxed ${
                          msg.sender === 'student'
                            ? 'bg-[#2E2E2E] text-[#FFFFFF]'
                            : 'bg-[#0B0B0B] text-[#F5F5F5] border border-[#FFFFFF]/[0.07]'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.resourceCard && (
                          <button
                            type="button"
                            onClick={() => onNavigate(msg.resourceCard!.targetPage)}
                            className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl bg-[#161616] px-3.5 py-2.5 text-left hover:bg-[#222222] transition cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-bold text-[#C5D49B]">
                                {msg.resourceCard.title}
                              </p>
                              <p className="text-[11px] text-[#B8B8B8]">
                                {msg.resourceCard.subtitle}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#C5D49B] shrink-0" />
                          </button>
                        )}
                        <p className="mt-1.5 text-right text-[10px] opacity-70 tabular-nums">
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {sending && (
                  <p className="text-xs font-semibold text-[#B8B8B8] animate-pulse">
                    Companion is thinking...
                  </p>
                )}
              </div>

              {/* Prompt Suggestions + Input Bar */}
              <div className="border-t border-[#FFFFFF]/[0.08] bg-[#121212] p-4 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => handleSend(undefined, qp)}
                      className="rounded-full bg-[#1D1D1D] px-3 py-1.5 text-xs font-medium text-[#E5E5E5] hover:bg-[#2C2C2C] cursor-pointer"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex items-center gap-2.5">
                  <input
                    type="text"
                    aria-label="Type your message to the AI companion"
                    value={draftMsg}
                    onChange={(e) => setDraftMsg(e.target.value)}
                    placeholder="Type to start chatting..."
                    className="flex-1 rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draftMsg.trim()}
                    aria-label="Send message"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#9BB068] text-[#0B0B0B] hover:bg-[#ACC07A] disabled:opacity-50 transition cursor-pointer"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>

      {/* New Conversation Modal matching Figma */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-conv-title"
            className="w-full max-w-[460px] rounded-[32px] bg-[#121212] p-6 shadow-2xl border border-[#FFFFFF]/10"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#FFFFFF]/[0.08]">
              <h2 id="new-conv-title" className="text-xl font-extrabold text-[#FFFFFF]">
                New Conversation
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#B8B8B8] hover:bg-[#222222] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label htmlFor="conv-topic" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Topic Name
                </label>
                <input
                  id="conv-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Balancing lab work and sleep"
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#B8B8B8] mb-2">Communication Style</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['Casual', 'Balanced', 'Structured'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(s)}
                      className={`rounded-full py-2.5 text-xs font-bold transition cursor-pointer ${
                        style === s
                          ? 'bg-[#9BB068] text-[#0B0B0B]'
                          : 'bg-[#0B0B0B] text-[#E5E5E5] border border-[#333333]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="conv-goal" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Wellness Goal
                </label>
                <select
                  id="conv-goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                >
                  <option>Reduce Stress Level</option>
                  <option>Better Sleep Hygiene</option>
                  <option>Exam Confidence</option>
                  <option>Healthy Boundaries</option>
                </select>
              </div>
              <ToggleSwitch
                checked={isPrivate}
                onChange={setIsPrivate}
                label="Keep Conversation Private"
                description="Never share with peer groups or exports"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-full bg-[#2E2E2E] py-3 text-sm font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition cursor-pointer"
              >
                Create Conversation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Conversation Modal matching Figma */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-conv-title"
            className="w-full max-w-[380px] rounded-[32px] bg-[#121212] p-6 text-center shadow-2xl border border-[#FFFFFF]/10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#5E2108] text-[#FE814B]">
              <Trash2 className="h-7 w-7" />
            </div>
            <h2 id="del-conv-title" className="mt-4 text-xl font-extrabold text-[#FFFFFF]">
              Delete this conversation?
            </h2>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              &ldquo;{deleteTarget.topic}&rdquo; will be removed from your history.
            </p>
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full min-h-[44px] rounded-full bg-[#5E2108] text-sm font-bold text-[#FFA57D] hover:bg-[#7A2C0C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="w-full min-h-[44px] rounded-full bg-[#FE814B] text-sm font-bold text-[#0B0B0B] hover:bg-[#FF9466] cursor-pointer"
              >
                Delete Conversation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
