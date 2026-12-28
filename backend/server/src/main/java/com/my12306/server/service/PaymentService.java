package com.my12306.server.service;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.exception.BusinessException;
import com.my12306.pojo.vo.OrderVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * 支付服务：第一版模拟支付渠道，不对接真实支付。
 */
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderService orderService;

    /**
     * 模拟支付：第一版直接视为支付成功，然后确认订单已支付。
     * TODO 实现提示：校验订单存在且为待支付、未超时 → 调用 orderService.confirmPaid(orderNo) 返回 OrderVO。
     * 后续可扩展为模拟支付失败（ResultCode.PAYMENT_FAILED）以测试重试等分支。
     */
    public OrderVO pay(String orderNo) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "模拟支付尚未实现");
    }
}
