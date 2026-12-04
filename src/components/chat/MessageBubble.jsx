import ReactMarkdown from 'react-markdown';
import AttachmentView from '@/components/chat/AttachmentView';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
          isUser
            ? 'border border-primary/30 bg-primary/15 text-foreground'
            : 'panel text-foreground'
        }`}
      >
        {message.attachment_uri && <AttachmentView message={message} />}
        {isUser ? (
          message.content ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : null
        ) : (
          <div className="r3x-prose break-words">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
        {isUser && message.attachment_uri && (
          <p className="mt-1 text-[10px] text-muted-foreground">Shared with the R3X team for review</p>
        )}
      </div>
    </div>
  );
}