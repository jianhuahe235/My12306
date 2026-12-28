package com.my12306.server.advice;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.exception.BusinessException;
import com.my12306.common.result.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理：把各类异常统一转换成 ApiResponse。
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ApiResponse<Void> handleBusinessException(BusinessException e) {
        log.warn("业务异常：code={}, message={}", e.getCode(), e.getMessage());
        return ApiResponse.failure(e.getCode(), e.getMessage());
    }

    /**
     * @RequestBody 上的 @Valid 校验失败（例如 POST /api/orders）。
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ApiResponse<Void> handleMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        FieldError fieldError = e.getBindingResult().getFieldError();
        if (fieldError != null && fieldError.isBindingFailure()) {
            // 例如日期格式写错：date=bad-date
            return ApiResponse.failure(ResultCode.PARAM_ERROR.getCode(), "请求参数格式错误：" + fieldError.getField());
        }
        return ApiResponse.failure(ResultCode.PARAM_ERROR.getCode(), firstErrorMessage(e.getBindingResult()));
    }

    /**
     * 查询参数绑定到对象时的校验失败（例如 GET /api/trains）。
     */
    @ExceptionHandler(BindException.class)
    public ApiResponse<Void> handleBindException(BindException e) {
        FieldError fieldError = e.getBindingResult().getFieldError();
        if (fieldError != null && fieldError.isBindingFailure()) {
            // 例如日期格式写错：date=bad-date
            return ApiResponse.failure(ResultCode.PARAM_ERROR.getCode(), "请求参数格式错误：" + fieldError.getField());
        }
        return ApiResponse.failure(ResultCode.PARAM_ERROR.getCode(), firstErrorMessage(e.getBindingResult()));
    }

    /**
     * 请求体不是合法 JSON，或字段类型无法反序列化时。
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ApiResponse<Void> handleHttpMessageNotReadableException(HttpMessageNotReadableException e) {
        return ApiResponse.failure(ResultCode.PARAM_ERROR.getCode(), "请求体格式错误");
    }

    @ExceptionHandler(Exception.class)
    public ApiResponse<Void> handleException(Exception e) {
        log.error("系统异常", e);
        return ApiResponse.failure(ResultCode.INTERNAL_ERROR);
    }

    private String firstErrorMessage(BindingResult bindingResult) {
        FieldError fieldError = bindingResult.getFieldError();
        return fieldError == null ? ResultCode.PARAM_ERROR.getMessage() : fieldError.getDefaultMessage();
    }
}
