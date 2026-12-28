package com.my12306.common.enums;

import lombok.Getter;

/**
 * 统一业务响应码。
 */
@Getter
public enum ResultCode {

    SUCCESS(0, "成功"),
    PARAM_ERROR(400, "请求参数错误"),
    INTERNAL_ERROR(500, "系统繁忙，请稍后重试"),
    NOT_IMPLEMENTED(501, "接口尚未实现"),
    INVENTORY_INSUFFICIENT(1001, "余票不足"),
    ORDER_NOT_FOUND(2001, "订单不存在"),
    ORDER_STATUS_INVALID(2002, "订单状态不允许该操作"),
    PAYMENT_FAILED(2003, "支付失败");

    private final int code;
    private final String message;

    ResultCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
