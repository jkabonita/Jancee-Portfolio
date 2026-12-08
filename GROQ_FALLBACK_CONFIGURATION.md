# Groq chat failover

The portfolio uses three server-side Groq credential slots, tried in order:

| Slot | Sensitive variable | Optional model variable | Default model | Timeout |
| --- | --- | --- | --- | --- |
| Primary | GROQ_API_KEY | GROQ_MODEL | openai/gpt-oss-20b | 8 seconds |
| Secondary | GROQ_SECONDARY_API_KEY | GROQ_SECONDARY_MODEL | openai/gpt-oss-120b | 6 seconds |
| Tertiary | GROQ_TERTIARY_API_KEY | GROQ_TERTIARY_MODEL | openai/gpt-oss-20b | 6 seconds |

The primary credential is retained. The two owner-supplied backup credentials are stored as sensitive production variables in Vercel and in ignored local configuration. Keys are never part of source files, browser bundles, committed documents or diagnostic output. Both new credentials returned successful real completion responses on December 9, 2026.

Each failed request advances to the next configured slot for rate limits, authentication failures, outages, timeouts, and empty/malformed responses. All attempts use the same portfolio facts and conversation. Successful answers and policy refusals stop failover. Identical key/model pairs are deduplicated, and no slot is retried. Missing credentials are skipped.

The total upstream timeout budget is 20 seconds. Earlier rate limits retain a temporary busy response and Retry-After even if the last slot encounters a different outage. Diagnostics log only provider, slot, model, failure class and HTTP status.

SambaNova is removed from the runtime and active environment configuration. The previous incident report is kept as historical troubleshooting evidence. Different keys within one Groq organization may share quotas; these slots do not guarantee independent rate limits.

Build with node scripts/build.mjs, then run node --test scripts/seo.test.mjs scripts/chat.test.mjs to verify output, credential order, secondary/tertiary recovery, refusals, missing slots, deduplication, grounding and safe diagnostics.
