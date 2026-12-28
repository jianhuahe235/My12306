package com.my12306.common.enums;

import lombok.Getter;

/**
 * 席别（第一版）。
 */
@Getter
public enum SeatType {

    BUSINESS("商务座"),
    FIRST("一等座"),
    SECOND("二等座");

    private final String label;

    SeatType(String label) {
        this.label = label;
    }
}
