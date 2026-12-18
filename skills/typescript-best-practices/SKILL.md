---
name: typescript-best-practices
description: TypeScript 强类型实战清单：判别联合、品牌类型、构造式建模、Schema 派生与零说谎类型守卫。
disable-model-invocation: true
---

# TypeScript Best Practices

编写或审查 `.ts` / `.tsx` 代码时，优先让编译器拒绝非法状态与脆弱转换；详细代码示例见 [patterns.md](references/patterns.md)。

| 规则 | 核心要求 |
|---|---|
| Discriminated unions | 用字面量判别字段（如 `kind`）建模变体，杜绝布尔值 + 一堆可选字段拼出矛盾状态。 |
| Branded types | 用 `& { readonly __brand: "X" }` 品牌化易混原始类型，在边界由真实验证的 type guard 产出，绝不用 `as` 伪造。 |
| Constructive modeling | 直接构造出「写不出非法值」的类型（如 `[T, ...T[]]` 表非空、`[T, T][]` 表成对、`start + durationMs` 替代需注释守卫的 `start <= end`）。 |
| Simplest total type | 当所有操作对 `T[]` 都是全函数时保持 `T[]`；仅当宽松类型逼出 `!`、`as T` 或「绝不会发生」抛错时再收紧为 `NonEmpty<T>` 或放宽返回为 `T \| undefined`。 |
| `unknown` over `any` | 一切外部数据（RPC、`JSON.parse`、IPC、文件、环境变量、DB 行）均以 `unknown` 进入，收窄后再用。 |
| Schemas before guards | 优先复用仓库已有运行时 schema 库（如 Zod `z.infer`）让 schema 单一真源产出校验与类型；不为了单处守卫新引入依赖。 |
| No `as` casts | 每个 `as` 都是潜在运行时崩溃；仅在类型系统或 schema 验证后使用，遇到推断失败先补判别字段、收窄宽类型或走边界解析。 |
| Narrowing hierarchy | 优先级：判别联合 `switch/if` > `in` > `typeof/instanceof` > 用户自定义 type guard > `as`。 |
| Type guards | 必须真实检验所宣称的契约；说谎的 guard 比 `as` 更危险；统一命名为 `isX` / `hasX`。 |
| Exhaustiveness | 在联合分支的 `default` 里写 `const _exhaustive: never = x;`，新增变体时由编译器立刻报错。 |
| `satisfies` over `as` | 用 `satisfies` 校验契约同时保留最窄字面量类型，不放宽类型。 |
| Boundary validation | 在数据跨入边界处一次性解析为领域类型，不把 `Record<string, unknown>` 放进内部调用链，也不在深层重复校验。 |
| Schema-derived types | 优先用 `Pick` / `Omit` / `Parameters` / `ReturnType` / `Awaited` / `typeof` 从生成或权威类型派生，不手抄平行接口。 |
| Object args | 多参数优先对象入参让调用自解释；仅在每帧渲染、tokenizer、parser 等高频热路径豁免。 |
| Real tests | 能本地真跑就不 mock；优先用真实测试原语并检查资源/句柄泄漏，只 mock 本地无法运行的外部系统。 |
| Structured telemetry | 用带上下文 ID 的结构化日志便于排障，生产代码不留裸 `console.log`。 |
