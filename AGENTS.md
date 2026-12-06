# opencode-plugin-template

Монорепо плагинов OpenCode на Effect: Bun workspaces, пакеты в `packages/*`. Все команды выполняются из корня репозитория.

## Команды

- Менеджер пакетов — только Bun (версия в `.bun-version`). `npm install` создаёт лишний `package-lock.json` рядом с `bun.lock`.
- `bun run check` — typecheck и тесты во всех пакетах; то же запускает CI.
- `bun run --filter @msmirnyagin/opencode-my-plugin check` — один пакет. Внутри пакета — `bun test test/plugin.test.ts` или `bun test -t salutation`.
- `bun run check:pack` — упаковывает пакеты, ставит tarball в чистую папку и импортирует его. Ловит то, чего не видно в checkout'е, например файл, забытый в `files`. Запускать после правок `package.json` и добавления файлов в `src`.
- `bun run release <пакет> patch|minor|major|x.y.z` — поднимает версию пакета, коммитит и ставит тег `<пакет>@v<версия>`.

## Устройство

- Пакет — это отдельный плагин и отдельная публикуемая единица. Копируйте `packages/my-plugin` под новый плагин.
- Сборки нет: `exports` указывает прямо на `src/index.ts`, OpenCode загружает его как TypeScript. Не добавляйте build-шаг.
- В npm-пакет попадает только `src` (поле `files`).
- `@opencode/plugin` и `effect` предоставляет хост OpenCode, поэтому оба объявлены только в `peerDependencies`. Не переносите их в `dependencies` и не бандльте `effect`. В документации это место противоречиво: в примере Publish SDK стоит в `dependencies`.
- `@opencode/plugin` и `effect` в `devDependencies` — свои у каждого пакета, потому что совместимость с версией OpenCode у каждого плагина своя. Общий тулчейн (`@effect/tsgo`, `typescript`, `@types/bun`) — в корневом `package.json`.
- Каждый пакет extends корневой `tsconfig.base.json`. `plugins` в нём должен оставаться внутри `compilerOptions`, иначе диагностика Effect отключается молча.
- `editor.namespace()` только объявляет пространство имён. Tool попадает в него через `options: { namespace: "my" }` в `editor.add()`, итоговое имя — `my_greeting`.
- Опции из `opencode.json(c)` проверяются схемой в `src/options.ts`; невалидная опция останавливает загрузку плагина. Новую опцию добавляйте туда, значение по умолчанию задавайте в коде.
- Чистая логика живёт отдельно от Effect (`src/greeting.ts`), `src/index.ts` только регистрирует.
- Это Effect 4: `Schema` импортируется из `effect`, неизвестные значения разбираются через `Schema.decodeUnknownEffect`.

## Проверки

- Typecheck идёт через `effect-tsgo tsc` (TypeScript 7 с диагностикой Effect), а не через `tsc`. Обычный `tsc` пропускает, например, `ctx.tool.transform(...)` без `yield*`.
- `node_modules` не патчится: не добавляйте скрипт `prepare: effect-tsgo patch`, который предлагает `bunx effect-tsgo setup`.
- Тесты запускают плагин с поддельным контекстом (`makeContext` в `test/plugin.test.ts`). Настоящий OpenCode они не поднимают, загрузка в нём автоматически не проверяется.
- Не запускайте `opencode ... --standalone` ради проверки плагина: во время обновления OpenCode два таких сервера столкнулись на миграции базы (`duplicate column name`). Для живой проверки спрашивайте пользователя.

## Релиз

- Зависимости закреплены парами (см. README, «Версии»): `@opencode/plugin` с версией OpenCode, `effect` с SDK, `@effect/tsgo` с `typescript`, `.bun-version` с `@types/bun`. Поднимайте пару целиком.
- Версии пакетов независимые. `bun run release <пакет> patch` создаёт коммит и тег `<пакет>@v<версия>`, далее `git push --follow-tags`.
- Workflow публикации требует тег `<имя-пакета>@v<версия из package.json>`, находит пакет по имени через `scripts/resolve-tag.ts` и публикует только его.
- Публикует `npm publish --provenance`: `bun publish` пока не поддерживает provenance.

## Документация

- API плагина: `https://opencode.ai/docs/build/plugins/effect`. Страницы документации OpenCode отдаются как markdown, если добавить `.md` к адресу (`.../plugins/effect.md`).

