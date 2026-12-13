import { type AssistantMessageEvent, CopilotClient } from '@microsoft/copilot-sdk';

export type AiClient = ReturnType<typeof createAiClient>;

const client = new CopilotClient({ mode: 'empty' });
await client.start();

// We can't import CopilotSession as prettier, and ESLint keep fixing themselse in an infinite loop
let session: Awaited<ReturnType<typeof client.createSession>> | undefined;

export const createAiClient = () => ({
  close: async () => {
    if (session) {
      await session.disconnect();
      await client.deleteSession(session.sessionId);
    }

    await client.stop();
  },
  send: async <T>(prompt: string) => {
    const { promise, reject, resolve } = Promise.withResolvers<T>();

    session ??= await client.createSession({
      model: 'gpt-6-luna',
      inference: {
        enableCitations: false
      },
      tools: { availableTools: [] },
      skills: { enabled: false },
      hooks: { enableRepositoryHooks: false },
      mcp: { enableApps: false },
      github: { telemetryEnabled: false },
      state: { enableCrossSessionStore: false },
      git: { enableHostGitOperations: false },
      enableConfigDiscovery: false,
      instructions: {
        skipCustomInstructions: true,
        onDemandDiscovery: false
      }
    });

    const onMessage = (event: AssistantMessageEvent) => {
      try {
        resolve(JSON.parse(event.data.content) as T);
      } catch (err) {
        reject(err);
      }
    };

    const unsubscriber = [session.on('assistant.message', onMessage), session.on('session.error', reject)];

    await Promise.all([session.send({ prompt }), promise]);
    unsubscriber.forEach((unsub) => unsub());

    return promise;
  }
});
