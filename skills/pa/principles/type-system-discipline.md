# Type System Discipline（类型系统纪律）

**何时适用**：在静态类型语言中设计类型、函数签名或领域模型时。

- **品牌化语义原始类型**：底层同为 `string`/`number` 但含义不同的值（如 `UserId` vs `SessionId`）各自独立类型，在边界校验一次。
- **外部数据解析前视为无类型**：JSON、RPC、CLI、配置与数据库行统一在边界 parse 为受信任领域类型。
- **从权威 Schema 派生类型**：已有 `.proto`、OpenAPI、GraphQL、数据库或运行时 schema 时直接派生，不手写平行接口；联合分支用编译器强制穷尽检查。
