# My12306 后端（第一版骨架）

`backend/` 目录本身就是 Maven 父工程（`artifactId = my12306-parent`），聚合三个子模块：`common`、`pojo`、`server`。

- 技术栈：Java 17、Spring Boot 3.5.16、MyBatis-Plus 3.5.19、MySQL 8、Maven 3.9+、Lombok、H2（仅测试）
- 业务范围：查询、下单、库存三条主线，与 [业务流程图（第一版）](../Business_Process_flowchart/My12306-业务流程图-第一版.md) 和 [前端预览](../frontend_preview/index.html) 保持一致
- 当前阶段：**项目骨架已生成并可编译/启动，核心业务方法尚未实现（TODO 占位）**

## 1. 当前完成情况

| 项目 | 状态 |
| --- | --- |
| 父工程 + 3 个子模块，依赖版本由父工程统一管理 | 已完成 |
| `common`：常量、枚举、业务异常、统一响应、分页结果（预留）、订单号工具 | 已完成 |
| `pojo`：`entity`、`dto`、`vo` | 已完成 |
| `server`：启动类、`controller`、`service`、`mapper`、`config`、`job`、`advice` | 结构已完成，业务方法为 TODO 占位 |
| 接口参数校验、统一异常处理、跨域配置 | 已完成并启动实测 |
| MySQL 表结构与演示数据 | 已完成；本机 `my12306` 库已导入 |
| 查询 / 下单 / 库存 / 支付 / 超时关单的真实逻辑 | 待实现（当前接口统一返回 `code = 501`） |
| 库存、订单真实单元测试 | 待实现（当前为 `@Disabled` 占位） |

## 2. 模块结构

```text
backend/                               # 父工程 my12306-parent（packaging=pom）
├── pom.xml
├── .gitignore
├── README.md
├── common/                            # 公共模块
│   ├── pom.xml
│   └── src/main/java/com/my12306/common/
│       ├── constant/OrderConstants.java
│       ├── enums/{OrderStatus,SeatType,ResultCode}.java
│       ├── exception/BusinessException.java
│       ├── result/{ApiResponse,PageResult}.java
│       └── util/OrderNoGenerator.java
├── pojo/                              # 数据模型模块
│   ├── pom.xml
│   └── src/main/java/com/my12306/pojo/
│       ├── entity/{Station,Train,TrainSeat,SeatInventory,Order}.java
│       ├── dto/{TrainQueryDTO,CreateOrderDTO}.java
│       └── vo/{TrainVO,SeatVO,OrderVO}.java
└── server/                            # 服务端模块（可启动的 Spring Boot 应用）
    ├── pom.xml
    └── src/
        ├── main/java/com/my12306/server/
        │   ├── ServerApplication.java
        │   ├── controller/{Station,Train,Order,Payment}Controller.java
        │   ├── service/{Station,Train,Inventory,Order,Payment}Service.java
        │   ├── mapper/{Station,Train,TrainSeat,SeatInventory,Order}Mapper.java
        │   ├── job/OrderTimeoutJob.java
        │   ├── advice/GlobalExceptionHandler.java
        │   └── config/{WebConfig,MybatisPlusConfig}.java
        ├── main/resources/
        │   ├── application.yml
        │   ├── db/{schema.sql,data.sql}
        │   └── mapper/{SeatInventoryMapper.xml,OrderMapper.xml}
        └── test/java/com/my12306/server/
            ├── ServerApplicationTests.java
            └── service/{InventoryServiceTest,OrderServiceTest}.java
```

依赖方向：`server → pojo → common`，同时 `server → common`。

## 3. 环境与数据库

需要 JDK 17、Maven 3.9+、MySQL 8.0+。

### 3.1 建库建表与演示数据

脚本位置：

- `server/src/main/resources/db/schema.sql`：创建 `my12306` 库、5 张表、唯一键和库存 CHECK 约束
- `server/src/main/resources/db/data.sql`：演示数据，与前端预览共用同一套线路/车次/票价/定员

**注意：`schema.sql` 会先 `DROP TABLE` 再建表，重复执行会清空已有数据。**

用任意 MySQL 客户端（MySQL Workbench、VS Code 的数据库插件、DBeaver、命令行）依次执行这两个文件即可。命令行示例（在 `backend/` 目录下）：

```powershell
mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 -e "source server/src/main/resources/db/schema.sql"
mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 -e "source server/src/main/resources/db/data.sql"
```

本机已执行上述脚本，当前 `my12306` 库中的数据量：

| 表 | 行数 | 说明 |
| --- | --- | --- |
| `station` | 9 | 与前端预览相同的 9 个车站 |
| `train` | 40 | 5 条线路、双向共 40 个车次（京沪、广深、杭宁、成渝、京津） |
| `train_seat` | 120 | 每个车次的席别、票价、定员 |
| `seat_inventory` | 240 | 今天与明天两天的初始库存（每条 120 行） |
| `trade_order` | 0 | 当前没有订单 |

说明：`seat_inventory` 目前只初始化了“今天”和“明天”两天的库存（SQL 中使用 `CURDATE()` 和 `CURDATE() + 1`）。后续实现查询时，需要考虑其它日期没有库存记录的处理方式（生成初始库存或返回无票）。

### 3.2 配置项

`application.yml` 中的数据库连接全部使用环境变量，**不要把真实密码写进配置文件提交到仓库**：

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DB_HOST` | `localhost` | MySQL 主机 |
| `DB_PORT` | `3306` | MySQL 端口 |
| `DB_NAME` | `my12306` | 数据库名 |
| `DB_USERNAME` | `root` | 数据库用户名 |
| `DB_PASSWORD` | 空 | 数据库密码，本地运行时必须设置 |
| `SERVER_PORT` | `8080` | 服务端口 |

## 4. 构建、测试与运行

在 `backend/` 目录下执行（PowerShell）：

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "你的数据库密码"

mvn clean test          # 测试使用 H2 内存库，不需要 MySQL
mvn clean package       # 打包，产物：server/target/server-1.0.0-SNAPSHOT.jar
java -jar server\target\server-1.0.0-SNAPSHOT.jar
```

当前验证结果：

- `mvn -B -DskipTests package`：BUILD SUCCESS，3 个模块全部构建成功
- `mvn -B test`：Tests run: 3, Failures: 0, Errors: 0, Skipped: 2（2 个占位业务测试被跳过）
- 启动后实测接口：参数缺失/格式错误返回 `code = 400`；业务未实现返回 `code = 501`；统一响应为 UTF-8 JSON

VS Code 使用建议：用“文件 → 打开文件夹”打开 `backend/`（或把 `backend` 加入工作区），安装 Extension Pack for Java；Maven 面板会自动识别 `my12306-parent` 和 3 个子模块。直接运行 `ServerApplication` 前，请先配置 `DB_PASSWORD` 等环境变量，并确保 `my12306` 库已初始化。

## 5. 接口清单与当前状态

统一响应结构：`{ "code": 0, "message": "成功", "data": ... }`；`code != 0` 表示失败。当前骨架阶段，业务方法尚未实现，所以以下业务接口在参数校验通过后会返回 `code = 501`：

| 方法 | 路径 | 对应 Controller → Service |
| --- | --- | --- |
| `GET` | `/api/stations` | `StationController#listAll` → `StationService#listAll` |
| `GET` | `/api/trains?from=北京南&to=上海虹桥&date=yyyy-MM-dd` | `TrainController#queryTrains` → `TrainService#queryTrains` |
| `POST` | `/api/orders` | `OrderController#createOrder` → `OrderService#createOrder` |
| `GET` | `/api/orders/{orderNo}` | `OrderController#getOrder` → `OrderService#getOrder` |
| `POST` | `/api/orders/{orderNo}/cancel` | `OrderController#cancelOrder` → `OrderService#cancelOrder` |
| `POST` | `/api/orders/{orderNo}/pay` | `PaymentController#pay` → `PaymentService#pay` |

提交订单请求体示例（实现后可直接用于测试）：

```json
{
  "trainNo": "G1",
  "travelDate": "2026-12-29",
  "from": "北京南",
  "to": "上海虹桥",
  "seatType": "SECOND",
  "passengerName": "张三"
}
```

枚举取值：

- `SeatType`：`BUSINESS`（商务座）、`FIRST`（一等座）、`SECOND`（二等座）
- `OrderStatus`：`PENDING_PAYMENT`（待支付）、`PAID`（已出票）、`CANCELLED`（已取消）、`EXPIRED`（已超时）
- 第一版一个订单 = 一个乘车人 = 一张票

## 6. 建议的实现顺序

1. **车站查询**：实现 `StationService#listAll` 并调用 `StationMapper`，让 `GET /api/stations` 返回真实数据。
2. **库存读取 + 车次查询**：先实现 `InventoryService#listByTrainAndDate`，再实现 `TrainService#queryTrains`，组装 `TrainVO` / `SeatVO`。
3. **库存预占 / 确认 / 释放**：在 `SeatInventoryMapper` 与 `SeatInventoryMapper.xml` 中加入带条件的原子更新，实现 `reserve`、`confirmSold`、`release`，补 `InventoryServiceTest`。
4. **下单与支付**：实现 `OrderService#createOrder`（事务内预占库存 + 写订单）、`getOrder`、`cancelOrder`、`confirmPaid`，以及 `PaymentService#pay`（模拟支付），补 `OrderServiceTest`。
5. **超时关单**：实现 `OrderService#expireTimeoutOrders` 并在 `OrderTimeoutJob` 中启用调用；补自动超时测试。
6. 把 `frontend_preview` 的演示数据替换为真实接口请求，完成前后端联调。

## 7. 约定

- 实体中的枚举（`SeatType`、`OrderStatus`）按枚举名存储到数据库，例如 `BUSINESS`、`PENDING_PAYMENT`。
- 数据库时间类型：`travel_date` 为 `DATE`，`depart_time` / `arrive_time` 为 `TIME`，订单时间为 `DATETIME`；Java 对应 `LocalDate` / `LocalTime` / `LocalDateTime`。
- 库存表通过唯一键 `(train_id, travel_date, seat_type)` 定位一行，通过 CHECK 约束保证 `remaining + reserved + sold = total` 且三个数非负。
- 订单、库存的核心业务方法当前都抛出 `BusinessException(ResultCode.NOT_IMPLEMENTED, ...)`；这是有意保留的 TODO 占位，不是故障。
- 本地开发使用的真实密码只放在环境变量中；`.gitignore` 已忽略 `target/`、`.idea/`、`.vscode/` 等目录。
