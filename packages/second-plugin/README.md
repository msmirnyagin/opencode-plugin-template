# @msmirnyagin/opencode-second-plugin

Минимальная заготовка второго плагина для [OpenCode](https://opencode.ai/docs/build/plugins) на [Effect](https://effect.website). Часть монорепо [`opencode-plugin-template`](../../README.md).

## Что добавляет

- Tool `second_hello`: возвращает приветствие.

## Разработка

Из корня монорепо:

```sh
bun install
bun run --filter @msmirnyagin/opencode-second-plugin check
bun run --filter @msmirnyagin/opencode-second-plugin check:pack
```

Это заготовка: переименуйте `name`, `id` плагина и namespace в `src/index.ts`.

