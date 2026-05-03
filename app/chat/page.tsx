import { ChatThread } from '@/components/chat/ChatThread';
import { Composer } from '@/components/chat/Composer';
import { TopBar } from '@/components/shell/TopBar';

export default function ChatPage() {
  return (
    <div className="chat-surface flex min-h-dvh flex-col">
      <TopBar />
      <main className="relative flex flex-1 flex-col">
        <div className="scroll-pane flex-1 overflow-y-auto pb-2">
          <ChatThread />
        </div>
        <Composer />
      </main>
    </div>
  );
}
