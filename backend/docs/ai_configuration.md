# AI Configuration & Provider Management

TripGenei utilizes a provider-agnostic AI layer. The application never communicates directly with a specific AI provider (like Google Gemini, OpenAI, or Anthropic). Instead, it communicates via the standard OpenAI API specification to a local AI Gateway called **OmniRoute**.

## How OmniRoute Works
OmniRoute is an open-source, local proxy that intercepts API requests from TripGenei and forwards them to your configured AI providers. 
- **Auto-Fallback**: If a primary provider (like Gemini) hits a rate limit, OmniRoute can automatically switch to a fallback model without any code changes in TripGenei.
- **Token Compression**: It minimizes token usage to prevent quota exhaustion.
- **Provider-Agnostic**: You can use any provider supported by OmniRoute (Gemini, OpenRouter, Groq, Ollama, OpenAI) just by configuring OmniRoute directly.

## Environment Variables (.env)
The entire AI layer in TripGenei is controlled via the `backend/.env` file.

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | The API key for your OmniRoute proxy (or the direct provider). OmniRoute generally accepts any key, or you can supply your actual provider key here. | `<your-key>` |
| `OPENAI_BASE_URL` | The endpoint of your OmniRoute proxy. | `http://localhost:20128/v1` |
| `MODEL_NAME` | The target model. E.g., `gemini-2.5-flash`, `llama3-70b-8192`, `gpt-4o-mini`. | `gemini-2.5-flash` |
| `TEMPERATURE` | Controls creativity (0.0 to 1.0). | `0.7` |
| `MAX_TOKENS` | Maximum tokens for the response. | `8192` |
| `REQUEST_TIMEOUT` | Timeout in seconds. | `60` |

## How to Switch Models
To switch models, you **do not need to change any Python code**.
1. Open `backend/.env`.
2. Change `MODEL_NAME` to your desired model (e.g., `MODEL_NAME=gpt-4o-mini`).
3. Ensure OmniRoute is configured to route that model to the correct provider.
4. Restart the backend server.

## Troubleshooting

### "AI Provider is unreachable"
Check the `/health/ai` endpoint (e.g., `http://localhost:8000/health/ai`). If it returns an error:
1. Ensure OmniRoute is running locally (`npx omniroute start`).
2. Verify `OPENAI_BASE_URL` in `.env` is exactly `http://localhost:20128/v1`.

### "Rate limits or timeouts"
TripGenei automatically uses exponential backoff to handle transient failures. If you continually get failures:
1. Check your quota on the provider's dashboard.
2. Configure OmniRoute to fallback to a secondary provider (like Groq) if the primary provider hits a `429` error.

## Adding Future Fallback Providers
TripGenei's agents communicate exclusively through `AIService.get_client()`. Adding a fallback is done entirely within OmniRoute's routing configuration (e.g., via the OmniRoute web UI). TripGenei will gracefully handle any errors surfaced by the proxy.
