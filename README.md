# opencode-plugin-template

Монорепо-шаблон плагинов для [OpenCode](https://opencode.ai/docs/build/plugins) на [Effect](https://effect.website). Каждый плагин — отдельный пакет в `packages/`, версионируется и публикуется независимо.

## Пакеты

| Пакет | Что делает |
| --- | --- |
| [`@msmirnyagin/opencode-my-plugin`](packages/my-plugin) | Tool `my_greeting` и опция `salutation`. Это заготовка — переименуйте под свою задачу. |
| [`@msmirnyagin/opencode-second-plugin`](packages/second-plugin) | Tool `second_hello`. Минимальная вторая заготовка. |

## Разработка

Нужен только [Bun](https://bun.sh) версии из `.bun-version`: OpenCode тоже загружает плагины через Bun.

```sh
bun install
bun run check        # typecheck с диагностикой Effect и тесты во всех пакетах
bun run check:pack   # упаковывает каждый пакет, ставит tarball в чистую папку и импортирует
```

`check` и `check:pack` — это `bun run --filter './packages/*' ...`: одноимённый скрипт выполняется во всех пакетах. Один пакет — так:

```sh
bun run --filter @msmirnyagin/opencode-my-plugin check
```

## Добавить плагин

1. Скопируйте `packages/my-plugin` в `packages/<name>`.
2. Поменяйте `name`, `id` плагина, namespace в `src/index.ts` и README.
3. Выполните `bun install` и `bun run check`.

Пакет лежит в `packages/*`, поэтому попадает в workspaces автоматически.

## Установка

```sh
opencode plugin add @msmirnyagin/opencode-my-plugin
```

или в `opencode.json(c)`:

```jsonc
{ "$schema": "https://opencode.ai/config.json", "plugins": [{ "package": "@msmirnyagin/opencode-my-plugin", "options": { "salutation": "Hi" } }] }
```

Без публикации можно указать путь к папке пакета: `"plugins": ["/absolute/path/to/packages/my-plugin"]`.

## Версии

Каждый пакет держит свои версии зависимостей парами, поднимайте их вместе:

- `@opencode/plugin` в `devDependencies` равен версии OpenCode, в которой работает плагин (`opencode --version`).
- `effect` в `devDependencies` равен версии, от которой зависит SDK. Смотрите `bun info @opencode/plugin@<версия>`.
- Общий тулчейн (`@effect/tsgo`, `typescript`, `@types/bun`) и `.bun-version` живут в корневом `package.json`.

## Релиз

Версии у пакетов независимые. Тег — `<имя-пакета>@v<версия>`, например `@msmirnyagin/opencode-my-plugin@v0.2.0`.

```sh
bun run release @msmirnyagin/opencode-my-plugin patch   # или minor / major / 1.2.3
git push --follow-tags
```

`release` поднимает версию, коммитит и ставит тег. По пушу тега срабатывает `.github/workflows/publish.yml`: находит пакет по тегу, проверяет совпадение версии, прогоняет `check` и публикует только этот пакет.

Публикация идёт через `npm publish --provenance`, потому что `bun publish` пока не подписывает пакеты. Для неё создайте в npm токен с правом публикации и добавьте его в GitHub Secrets как `NPM_TOKEN`.

