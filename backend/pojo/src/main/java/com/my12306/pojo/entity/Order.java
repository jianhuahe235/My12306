package com.my12306.pojo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.my12306.common.enums.OrderStatus;
import com.my12306.common.enums.SeatType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 订单（表名 trade_order，避免 order 与 SQL 关键字冲突）。
 */
@Data
@TableName("trade_order")
public class Order {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String orderNo;

    private Long trainId;

    private String trainNo;

    private LocalDate travelDate;

    private String fromStation;

    private String toStation;

    private SeatType seatType;

    private BigDecimal price;

    private String passengerName;

    private OrderStatus status;

    /** 支付截止时间 */
    private LocalDateTime expiresAt;

    private LocalDateTime paidAt;

    private LocalDateTime closedAt;

    private LocalDateTime createdAt;
}
