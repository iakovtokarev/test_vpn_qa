# MXP demo request: E2E tests

Playwright + TypeScript. Positive scenario: contact details -> OTP from temp mail -> company details -> Request a Demo.

## Запуск
```
npm install
npx playwright install chromium
npm test            # headless
npm run test:headed # с окном браузера
npm run report      # HTML-отчёт
```

## Структура
- `src/pages/` — Page Object для каждого из 3 экранов
- `src/utils/tempMail.ts` — временная почта через публичный API mail.tm, ждёт письмо и достаёт 6-значный код
- `src/data/testData.ts` — тестовые данные
- `tests/registration.positive.spec.ts` — сам тест - - - - 
