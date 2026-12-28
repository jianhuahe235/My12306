package com.my12306.common.util;

import com.my12306.common.constant.OrderConstants;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 订单号生成器：前缀 + 时间戳 + 自增序列（单机演示版）。
 * 后续如果多实例部署，再改为雪花算法或发号器。
 */
public final class OrderNoGenerator {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS");
    private static final AtomicInteger SEQUENCE = new AtomicInteger(0);

    private OrderNoGenerator() {
    }

    public static String nextOrderNo() {
        int seq = SEQUENCE.updateAndGet(value -> value >= 9999 ? 1 : value + 1);
        return OrderConstants.ORDER_NO_PREFIX + LocalDateTime.now().format(FORMATTER) + String.format("%04d", seq);
    }
}
