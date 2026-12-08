import { ExplainService, ExplainOutput } from '../explain.service';
import { buildExplainMessages, ExplainPayload } from '../prompt';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

export class OpenAiExplainService extends ExplainService {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {
    super();
  }

  async explain(payload: ExplainPayload): Promise<ExplainOutput> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        max_tokens: 600,
        messages: buildExplainMessages(payload),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `OpenAI request failed with ${response.status}: ${detail.slice(0, 200)}`,
      );
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const explanation = data.choices?.[0]?.message?.content?.trim();
    if (!explanation) {
      throw new Error('OpenAI returned an empty response');
    }

    return { provider: 'openai', explanation };
  }
}
