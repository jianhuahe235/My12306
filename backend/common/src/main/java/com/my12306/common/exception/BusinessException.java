package com.my12306.common.exception;

import com.my12306.common.enums.ResultCode;
import lombok.Getter;

/**
 * 业务异常：由 Service 层抛出，由 GlobalExceptionHandler 统一转换为 ApiResponse。
 */
@Getter
public class BusinessException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final int code;

    public BusinessException(ResultCode resultCode) {
        this(resultCode.getCode(), resultCode.getMessage());
    }

    public BusinessException(ResultCode resultCode, String message) {
        this(resultCode.getCode(), message);
    }

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }
}
