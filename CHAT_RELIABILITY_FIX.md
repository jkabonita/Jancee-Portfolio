# Byte chat reliability fix

Historical incident report. The current configuration uses three ordered Groq credentials and no SambaNova runtime. See GROQ_FALLBACK_CONFIGURATION.md for the replacement configuration.

Deployed December 9, 2026 to https://jancee.vercel.app.
Production deployment: dpl_AAo8E1kvYTZ8ExxmCwFq6n9WzNT2 (READY).

## Findings

- Reproduced the reported HTTP 502 for a skills question. Other questions could succeed, so the endpoint and credentials were not universally broken.
- A direct Groq diagnostic returned 429 with token-per-minute exhaustion. The original skills request contained 23,611 input characters and requested roughly 5,364 prompt tokens.
- A diagnostic request to the configured SambaNova backup returned 402 with PAYMENT_METHOD_REQUIRED. Billing was not changed.
- The previous handler discarded upstream status details and let the last provider failure mask the original rate limit.

## Changes

- Generate a concise identity record rather than sending the full About page on every request.
- Retrieve identity plus at most three relevant records within a 9,000-character facts budget. Omit project gallery/presentation metadata from ordinary answers while retaining implementation, attribution and deployment facts.
- Keep Groq gpt-oss-20b as primary. On a model-specific 429, try the distinct gpt-oss-120b model once, then the existing SambaNova provider fallback if needed. Both Groq models were confirmed available using the model API; a real alternate-model request also succeeded.
- Stop failover on successful answers and policy refusals. Avoid repeated calls to the same model.
- Bound upstream timeouts to 8 + 6 + 8 seconds, within the existing browser/function deadlines.
- Preserve temporary rate-limit status and Retry-After when the final backup fails. Log only provider/model, HTTP status and failure class; never log credentials, visitor messages or raw upstream response bodies.

## Verification

- Build succeeded; all 41 Node tests passed, including rate-limit failover, a blocked backup, refusals, prompt size, follow-up retrieval and safe diagnostics.
- A live primary-model rate limit was simulated locally while the alternate call went to the actual Groq API. The request returned HTTP 200 with the expected source links.
- Production skills and education requests returned HTTP 200, including conversation history (2.49 and 1.20 seconds in the final check).
- The production browser UI answered a skills question and an EcoPrint/hardware follow-up with no error status. Screenshot: tmp/byte-chat-fixed-production.png.
- Production evidence: tmp/byte-chat-production-fix.json. The final deployment's provider-failure log query returned zero records during verification.

Provider quotas still apply. SambaNova remains unavailable until its account's payment/access requirement is resolved; the working Groq alternate now handles model-specific primary rate limits first.
