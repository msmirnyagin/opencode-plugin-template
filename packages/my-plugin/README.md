# @msmirnyagin/opencode-my-plugin

Плагин для [OpenCode](https://opencode.ai/docs/build/plugins) на [Effect](https://effect.website). Часть монорепо [`opencode-plugin-template`](../../README.md), публикуется отдельным пакетом.

## Что добавляет

- Tool `my_greeting`: возвращает приветствие по имени.
- Опцию `salutation` (по умолчанию `Hello`).

## Установка

```sh
opencode plugin add @msmirnyagin/opencode-my-plugin
```

или в `opencode.json(c)`:

```jsonc
{ "$schema": "https://opencode.ai/config.json", "plugins": [{ "package": "@msmirnyagin/opencode-my-plugin", "options": { "salutation": "Hi" } }] }
```

## Разработка

Команды можно запускать из корня монорепо (поставить и проверить только этот пакет) либо из его папки.

```sh
bun install
bun run --filter @msmirnyagin/opencode-my-plugin check        # typecheck с диагностикой Effect и тесты
bun run --filter @msmirnyagin/opencode-my-plugin check:pack   # упаковывает пакет и импортирует его в чистой папке
```

Typecheck делает `@effect/tsgo`: это TypeScript 7 плюс диагностика Effect. Например, забытый `yield*` перед `ctx.tool.transform(...)` становится ошибкой. Без него tool просто не регистрируется, а обычный TypeScript этого не замечает. Чтобы видеть ту же диагностику в редакторе, настройте Effect LSP командой `bunx effect-tsgo setup`.

Чтобы проверить плагин в OpenCode до публикации, укажите путь к этой папке в `plugins` любого проекта:

```jsonc
{ "plugins": ["/absolute/path/to/repo/packages/my-plugin"] }
```

## Публикация

Версии независимые. Из корня монорепо:

```sh
bun run release @msmirnyagin/opencode-my-plugin patch   # или minor / major / 1.2.3
git push --follow-tags
```

Подробности — в [корневом README](../../README.md).

## Структура

```text
src/index.ts      точка входа: Plugin.define и регистрация tool
src/options.ts    схема и разбор опций из opencode.json(c)
src/greeting.ts   логика без Effect, её легко тестировать
test/             bun test: логика, опции и сам плагин с поддельным контекстом
scripts/          проверка упакованного пакета
```

