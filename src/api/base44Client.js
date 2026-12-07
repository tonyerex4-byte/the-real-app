const backendRemoved = () => {
  throw new Error('The AI backend is not configured yet.');
};

export const base44 = {
  functions: {
    invoke: async () => {
      backendRemoved();
    },
  },
};
