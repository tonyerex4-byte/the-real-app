const chatProxy = {
  functions: {
    invoke: async (_name, payload = {}) => {
      const messages = [
        ...(Array.isArray(payload.history) ? payload.history : []),
        ...(payload.message ? [{ role: 'user', content: payload.message }] : []),
      ];
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Chat request failed');
      return { data };
    },
  },
};

export const base44 = chatProxy;
