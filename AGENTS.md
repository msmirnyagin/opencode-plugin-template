# opencode-plugin-template

Шаблон плагина для OpenCode на Effect. Все команды выполняются из корня репозитория.

## Команды

- Менеджер пакетов — только Bun (версия в `.bun-version`). `npm install` создаёт лишний `package-lock.json` рядом с `bun.lock`.
- `bun run check` — typecheck и тесты; то же запускает CI.
- `bun test test/plugin.test.ts` — один файл; `bun test -t salutation` — по фрагменту имени.
- `bun run check:pack` — упаковывает пакет, ставит tarball в чистую папку и импортирует его. Ловит то, чего не видно в checkout'е, например файл, забытый в `files`. Запускать после правок `package.json` и добавления файлов в `src`.

## Устройство плагина

- Сборки нет: `exports` указывает прямо на `src/index.ts`, OpenCode загружает его как TypeScript. Не добавляйте build-шаг.
- В npm-пакет попадает только `src` (поле `files`).
- `@opencode/plugin` и `effect` предоставляет хост OpenCode, поэтому оба объявлены только в `peerDependencies`. Не переносите их в `dependencies` и не бандльте `effect`. В документации это место противоречиво: в примере Publish SDK стоит в `dependencies`.
- `editor.namespace()` только объявляет пространство имён. Tool попадает в него через `options: { namespace: "my" }` в `editor.add()`, итоговое имя — `my_greeting`.
- Опции из `opencode.json(c)` проверяются схемой в `src/options.ts`; невалидная опция останавливает загрузку плагина. Новую опцию добавляйте туда, значение по умолчанию задавайте в коде.
- Чистая логика живёт отдельно от Effect (`src/greeting.ts`), `src/index.ts` только регистрирует.
- Это Effect 4: `Schema` импортируется из `effect`, неизвестные значения разбираются через `Schema.decodeUnknownEffect`.

## Проверки

- Typecheck идёт через `effect-tsgo tsc` (TypeScript 7 с диагностикой Effect), а не через `tsc`. Обычный `tsc` пропускает, например, `ctx.tool.transform(...)` без `yield*`.
- `plugins` в `tsconfig.json` должен оставаться внутри `compilerOptions`, иначе диагностика Effect отключается молча.
- `node_modules` не патчится: не добавляйте скрипт `prepare: effect-tsgo patch`, который предлагает `bunx effect-tsgo setup`.
- Тесты запускают плагин с поддельным контекстом (`makeContext` в `test/plugin.test.ts`). Настоящий OpenCode они не поднимают, загрузка в нём автоматически не проверяется.
- Не запускайте `opencode ... --standalone` ради проверки плагина: во время обновления OpenCode два таких сервера столкнулись на миграции базы (`duplicate column name`). Для живой проверки спрашивайте пользователя.

## Релиз

- Зависимости закреплены парами: `@opencode/plugin` с версией OpenCode, `effect` с SDK, `@effect/tsgo` с `typescript`, `.bun-version` с `@types/bun`. Поднимайте пару целиком, список в README.
- `bun pm version patch` создаёт коммит и тег, далее `git push --follow-tags`. Workflow публикации требует тег `v<версия из package.json>`.
- Публикует `npm publish --provenance`: `bun publish` пока не поддерживает provenance.

## Документация

- API плагина: `https://opencode.ai/docs/build/plugins/effect`. Страницы документации OpenCode отдаются как markdown, если добавить `.md` к адресу (`.../plugins/effect.md`).
