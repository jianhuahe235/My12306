package com.my12306.common.constant;

/**
 * 订单相关常量。
 */
public final class OrderConstants {

    /** 订单号前缀（与前端预览保持一致） */
    public static final String ORDER_NO_PREFIX = "MY";

    /** 待支付订单的默认支付时限：30 分钟 */
    public static final long DEFAULT_PAYMENT_TIMEOUT_MINUTES = 30L;

    private OrderConstants() {
    }
}
