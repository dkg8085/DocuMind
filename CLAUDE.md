# AI development notes

## Prompt approach

I used AI as an implementation aid, not as a ready-made product. Each backend domain was constrained to this project:

- use Express, MySQL, Sequelize and TypeScript
- keep HTTP handlers thin
- put auth and document ownership in services/middleware
- keep uploaded files outside source control
- use no paid API by default
- add page-aware citations and a local fallback when no model is available

## Review process

I reviewed generated code and ran builds and tests instead of accepting generated output. I also checked database ownership in queries, HTTP status codes, upload cleanup and frontend FormData handling.

## Example of an AI mistake caught

The initial PDF extraction code assumed an older `pdf-parse` API that exported a callable function. The installed package had moved to a `PDFParse` class. A backend build caught the mismatch, and I changed the implementation to instantiate `PDFParse`, call `getText()`, and destroy it in a `finally` block.
