package com.my12306.server.controller;

import com.my12306.common.result.ApiResponse;
import com.my12306.pojo.dto.CreateOrderDTO;
import com.my12306.pojo.vo.OrderVO;
import com.my12306.server.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 订单接口：提交订单、查询订单、取消订单。
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ApiResponse<OrderVO> createOrder(@Valid @RequestBody CreateOrderDTO dto) {
        return ApiResponse.success(orderService.createOrder(dto));
    }

    @GetMapping("/{orderNo}")
    public ApiResponse<OrderVO> getOrder(@PathVariable String orderNo) {
        return ApiResponse.success(orderService.getOrder(orderNo));
    }

    @PostMapping("/{orderNo}/cancel")
    public ApiResponse<OrderVO> cancelOrder(@PathVariable String orderNo) {
        return ApiResponse.success(orderService.cancelOrder(orderNo));
    }
}
