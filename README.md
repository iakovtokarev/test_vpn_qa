# MXP demo request: E2E tests

Playwright + TypeScript test for the demo request form at https://mxp.net/get-a-demo.

The test covers the positive flow: contact details, the verification code from a temporary mailbox, company details, and the "Request a Demo" submit.

## Run

    npm install
    npx playwright install chromium
    npm test              # headless
    npm run test:headed   # with a visible browser
    npm run report        # open the HTML report

## Project structure

- `src/pages/` has one page object per screen of the form
- `src/utils/tempMail.ts` creates a mail.tm mailbox and reads the 6-digit code from the letter
- `src/data/testData.ts` holds the test data (company name and Tax ID are generated for each run)
- `tests/registration.positive.spec.ts` is the test itself