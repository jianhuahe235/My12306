package com.my12306.pojo.vo;

import com.my12306.common.enums.OrderStatus;
import com.my12306.common.enums.SeatType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 订单返回结构。
 */
@Data
public class OrderVO {

    private String orderNo;
    private String trainNo;
    private LocalDate travelDate;
    private String fromStation;
    private String toStation;
    private SeatType seatType;
    private String seatTypeName;
    private BigDecimal price;
    private String passengerName;
    private OrderStatus status;
    private String statusName;
    private LocalDateTime expiresAt;
    private LocalDateTime paidAt;
    private LocalDateTime closedAt;
    private LocalDateTime createdAt;
}
