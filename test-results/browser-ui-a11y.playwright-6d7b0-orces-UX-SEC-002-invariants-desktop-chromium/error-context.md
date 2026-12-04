# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: browser-ui-a11y.playwright.spec.ts >> CamTransport ERP UI, RBAC Workspaces, Offline Gates & WCAG 2.1 AA >> renders clean unified shell at 20px base font, passes axe WCAG 2.1 AA, and enforces UX-SEC-002 invariants
- Location: tests/e2e/browser-ui-a11y.playwright.spec.ts:5:3

# Error details

```
Error: browserType.launch: Executable doesn't exist at /ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```