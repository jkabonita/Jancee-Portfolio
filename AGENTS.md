# Portfolio deployment

Automatically deploy completed portfolio changes to Vercel production unless the user asks otherwise. No separate deployment confirmation is needed.

1. Run `node scripts/build.mjs` and `node --test scripts/*.test.mjs` from the project root. Resolve build or test failures before publishing.
2. Use `vercel deploy --prod --yes` from the project root for the linked `jancee` project.
3. Verify the change on https://jancee.vercel.app and report the live link or any deployment issue.

# Portfolio writing

Never use em dashes in portfolio copy, metadata, share text, Byte replies or downloadable documents. Check the extracted text of a replacement résumé before publishing.

For every project description, make the purpose, intended users, developer contribution, core capabilities, technology stack and verifiable outcomes clear. Explain how the named technologies support the product, and distinguish reported evaluations from independently verified results.
