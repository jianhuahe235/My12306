-- ============================================================
-- My12306 后端 第一版数据库结构（MySQL 8.0+）
-- 用法：在 MySQL 客户端中执行本文件（会创建并使用 my12306 库）
-- 注意：本脚本会先 DROP 再 CREATE 下列表，重复执行会清空已有数据
-- ============================================================

CREATE DATABASE IF NOT EXISTS `my12306`
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;
USE `my12306`;

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `trade_order`;
DROP TABLE IF EXISTS `seat_inventory`;
DROP TABLE IF EXISTS `train_seat`;
DROP TABLE IF EXISTS `train`;
DROP TABLE IF EXISTS `station`;

-- 车站
CREATE TABLE `station` (
    `id`   BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name` VARCHAR(64) NOT NULL COMMENT '车站名称',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_station_name` (`name`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '车站';

-- 车次（运行区间与时刻；具体日期的余票见 seat_inventory）
CREATE TABLE `train` (
    `id`               BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
    `train_no`         VARCHAR(16) NOT NULL COMMENT '车次号，例如 G1',
    `from_station_id`  BIGINT      NOT NULL COMMENT '出发站 id',
    `to_station_id`    BIGINT      NOT NULL COMMENT '到达站 id',
    `depart_time`      TIME        NOT NULL COMMENT '出发时刻',
    `arrive_time`      TIME        NOT NULL COMMENT '到达时刻',
    `duration_minutes` INT         NOT NULL COMMENT '历时（分钟）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_train_no_from_to` (`train_no`, `from_station_id`, `to_station_id`),
    KEY `idx_train_from_to` (`from_station_id`, `to_station_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '车次';

-- 车次席别：某车次某席别的票价与定员
CREATE TABLE `train_seat` (
    `id`        BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
    `train_id`  BIGINT        NOT NULL COMMENT '车次 id',
    `seat_type` VARCHAR(20)   NOT NULL COMMENT '席别：BUSINESS/FIRST/SECOND',
    `price`     DECIMAL(10,2) NOT NULL COMMENT '票价',
    `capacity`  INT           NOT NULL COMMENT '定员',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_train_seat` (`train_id`, `seat_type`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '车次席别（票价、定员）';

-- 日期库存：按「车次 + 乘车日期 + 席别」一行
CREATE TABLE `seat_inventory` (
    `id`          BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
    `train_id`    BIGINT      NOT NULL COMMENT '车次 id',
    `travel_date` DATE        NOT NULL COMMENT '乘车日期',
    `seat_type`   VARCHAR(20) NOT NULL COMMENT '席别：BUSINESS/FIRST/SECOND',
    `total`       INT         NOT NULL COMMENT '定员',
    `remaining`   INT         NOT NULL COMMENT '可售余票',
    `reserved`    INT         NOT NULL DEFAULT 0 COMMENT '预占张数',
    `sold`        INT         NOT NULL DEFAULT 0 COMMENT '已售张数',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_inventory` (`train_id`, `travel_date`, `seat_type`),
    CONSTRAINT `chk_inventory_non_negative`
        CHECK (`remaining` >= 0 AND `reserved` >= 0 AND `sold` >= 0),
    CONSTRAINT `chk_inventory_total`
        CHECK (`remaining` + `reserved` + `sold` = `total`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '日期库存';

-- 订单（trade_order：避免 order 与 SQL 关键字冲突）
CREATE TABLE `trade_order` (
    `id`             BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_no`       VARCHAR(40)   NOT NULL COMMENT '订单号',
    `train_id`       BIGINT        NOT NULL COMMENT '车次 id',
    `train_no`       VARCHAR(16)   NOT NULL COMMENT '车次号快照',
    `travel_date`    DATE          NOT NULL COMMENT '乘车日期',
    `from_station`   VARCHAR(64)   NOT NULL COMMENT '出发站快照',
    `to_station`     VARCHAR(64)   NOT NULL COMMENT '到达站快照',
    `seat_type`      VARCHAR(20)   NOT NULL COMMENT '席别：BUSINESS/FIRST/SECOND',
    `price`          DECIMAL(10,2) NOT NULL COMMENT '票价快照',
    `passenger_name` VARCHAR(64)   NOT NULL COMMENT '乘车人姓名',
    `status`         VARCHAR(24)   NOT NULL COMMENT '订单状态：PENDING_PAYMENT/PAID/CANCELLED/EXPIRED',
    `expires_at`     DATETIME      NOT NULL COMMENT '支付截止时间',
    `paid_at`        DATETIME      NULL COMMENT '支付成功时间',
    `closed_at`      DATETIME      NULL COMMENT '关闭时间（取消或超时）',
    `created_at`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_order_status_expires` (`status`, `expires_at`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '订单';
