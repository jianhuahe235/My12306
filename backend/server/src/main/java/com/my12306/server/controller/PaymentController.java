package com.my12306.server.controller;

import com.my12306.common.result.ApiResponse;
import com.my12306.pojo.vo.OrderVO;
import com.my12306.server.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 支付接口：第一版为模拟支付。
 * 与 OrderController 共用 /api/orders 前缀，支付子路径为 /{orderNo}/pay。
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/{orderNo}/pay")
    public ApiResponse<OrderVO> pay(@PathVariable String orderNo) {
        return ApiResponse.success(paymentService.pay(orderNo));
    }
}
