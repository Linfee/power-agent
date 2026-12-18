# TypeScript 模式示例

对应 [SKILL.md](../SKILL.md) 各条规则的代码正反例。底层原则与语言无关，侧重在编译期消除非法状态、在边界一次性解析外部数据。

## Branded types

```ts
type AgentId = string & { readonly __brand: "AgentId" };

function isAgentId(input: string): input is AgentId {
  return isUUID(input);
}

function parseAgentId(input: string): AgentId {
  if (!isAgentId(input)) throw new Error(`Invalid agent id: ${input}`);
  return input;
}

function focusAgent(id: AgentId): void {
  /* 内部信任已验证类型 */
}
```

统一使用 `readonly __brand: "X"` 约定，不在同一仓库混造多套品牌字段名。

## Discriminated unions

```ts
// Don't：布尔 + 可选字段允许矛盾状态共存
type DiffState = { loading: boolean; diff?: GitDiff; error?: string };

// Do：只有合法状态可被表达
type DiffState =
  | { kind: "loading" }
  | { kind: "ready"; diff: GitDiff }
  | { kind: "error"; error: string };
```

同一领域内选定一个判别字段名（`kind`、`type` 或 `tag`）并保持一致。

## Constructive modeling

```ts
type NonEmpty<T> = [T, ...T[]];

// Don't：每次调用都要重复做空数组运行时检查
function pickWinner(entries: string[]): string {
  if (entries.length === 0) throw new Error("no entries");
  return entries[Math.floor(Math.random() * entries.length)];
}

// Do：空值根本无法通过类型检查
function pickWinner(entries: NonEmpty<string>): string {
  return entries[Math.floor(Math.random() * entries.length)];
}

const isNonEmpty = <T>(arr: T[]): arr is NonEmpty<T> => arr.length > 0;
```

同理：成对元素用 `[T, T][]`；时间区间用 `{ start: Date; durationMs: number }` 替代靠注释约束 `start <= end` 的 `{ start: Date; end: Date }`，再按需派生 `rangeEnd()`。

## Simplest total type

```ts
// 全函数直接保持 T[]，无需强行收紧
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// Don't：宽松输入逼出非空断言 !
function newestSession(sessions: Session[]): Session {
  return sessions.at(0)!;
}

// Do：收紧输入（或把返回值放宽为 Session | undefined）
function newestSession(sessions: NonEmpty<Session>): Session {
  return sessions[0];
}
```

## `unknown` over `any` 与 Schemas before guards

```ts
import { z } from "zod";

const UserSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["admin", "member"]),
});

type User = z.infer<typeof UserSchema>;

function parseUser(input: unknown): User {
  return UserSchema.parse(input);
}
```

先定义类型、再写校验器时，给校验器标注目标类型（`const userSchema: z.ZodType<User> = ...`），让编译器拦截校验器少校验字段的漂移；失败属于预期分支时用 `safeParse`。

## No `as` casts 与 Narrowing hierarchy

收窄优先级：**1. 判别联合 `switch/if` > 2. `in` > 3. `typeof`/`instanceof` > 4. 自定义 type guard > 5. 验证后的 `as`**。

移除存量 `as` 时先诊断原因：缺判别字段则改判别联合；源类型过宽（如 `Record<string, unknown>`）则收窄；跨边界数据则经 schema 解析；确属类型系统难表达再用品牌类型或 `satisfies`。

## Exhaustiveness

```ts
function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;
    case "rect":
      return s.width * s.height;
    default: {
      const _exhaustive: never = s;
      return _exhaustive;
    }
  }
}
```

无返回值 `switch` 在 `default` 中写 `const _exhaustive: never = s; void _exhaustive;`。

## `satisfies` over `as`

```ts
// Don't：放宽类型，丢失字面量信息
const config = { theme: "dark", cols: 3 } as Config;

// Do：校验契约同时保留 "dark" 与 3 字面量类型
const config = { theme: "dark", cols: 3 } satisfies Config;
```

## Boundary validation 与 Schema-derived types

- 线协议（proto / JSON-RPC）解析注意前向兼容策略；持久化 JSON 带版本号并在解析边界处理异常；深层业务函数不重复校验。
- 已有 `.proto`、OpenAPI、GraphQL 或数据库生成类型时，用 `Pick` / `Omit` / `Parameters` / `ReturnType` / `Awaited` / `typeof` 直接派生，避免手抄平行类型漂移。

## Object args

```ts
// Don't：位置参数写反也能过编译
openFile(uri, { startLineNumber: 10, startColumn: 1, endLineNumber: 10, endColumn: 1 });

// Do：顺序无关且自解释（高频热路径如渲染/词法/解析器豁免）
openFile({ uri, selection: { startLineNumber: 10, startColumn: 1, endLineNumber: 10, endColumn: 1 } });
```
