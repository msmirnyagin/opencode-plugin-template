# opencode-my-plugin

Шаблон плагина для [OpenCode](https://opencode.ai/docs/build/plugins), написанного на [Effect](https://effect.website).

## Что добавляет

- Tool `my_greeting`: возвращает приветствие по имени.
- Опцию `salutation` (по умолчанию `Hello`).

## Установка

```sh
opencode plugin add opencode-my-plugin
```

или в `opencode.json(c)`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [{ "package": "opencode-my-plugin", "options": { "salutation": "Hi" } }]
}
```

## Разработка

Нужен только [Bun](https://bun.sh) версии из `.bun-version`: OpenCode тоже загружает плагины через Bun.

```sh
bun install
bun run check        # typecheck с диагностикой Effect и тесты
bun run check:pack   # упаковывает плагин, ставит tarball в чистую папку и импортирует его
```

Typecheck делает `@effect/tsgo`: это TypeScript 7 плюс диагностика Effect. Например, забытый `yield*` перед `ctx.tool.transform(...)` становится ошибкой. Без него tool просто не регистрируется, а обычный TypeScript этого не замечает.

Чтобы видеть ту же диагностику в редакторе, настройте Effect LSP командой `bunx effect-tsgo setup`.

Чтобы проверить плагин в OpenCode до публикации, укажите путь к этой папке в `plugins` любого проекта:

```jsonc
{
  "plugins": ["/absolute/path/to/opencode-my-plugin"]
}
```

### Версии

Эти пары должны совпадать, поднимайте их вместе.

- `@opencode/plugin` в `devDependencies` равен версии OpenCode, в которой работает плагин (`opencode --version`).
- `effect` в `devDependencies` равен версии, от которой зависит SDK. Смотрите её командой `bun info @opencode/plugin@<версия>`.
- `.bun-version` и `@types/bun` равны версии Bun.
- `typescript` равен версии, которую поддерживает установленный `@effect/tsgo`. Список версий есть в его README.

## Публикация

1. Создайте в npm токен с правом публикации и добавьте его в GitHub Secrets под именем `NPM_TOKEN`.
2. Выпустите версию:

```sh
bun pm version patch     # или minor / major
git push --follow-tags
```

При пуше тега `v*` сработает `.github/workflows/publish.yml`: проверит проект и опубликует пакет. Публикация идёт через `npm publish --provenance`, потому что `bun publish` пока не подписывает пакеты.

## Структура

```text
src/index.ts      точка входа: Plugin.define и регистрация tool
src/options.ts    схема и разбор опций из opencode.json(c)
src/greeting.ts   логика без Effect, её легко тестировать
test/             bun test: логика, опции и сам плагин с поддельным контекстом
scripts/          проверка упакованного пакета
```
