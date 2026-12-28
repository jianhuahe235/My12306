package com.my12306.common.enums;

import lombok.Getter;

/**
 * 订单状态（第一版）。
 */
@Getter
public enum OrderStatus {

    PENDING_PAYMENT("待支付"),
    PAID("已出票"),
    CANCELLED("已取消"),
    EXPIRED("已超时");

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }
}
