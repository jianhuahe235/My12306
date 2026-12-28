package com.my12306.server.service;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.exception.BusinessException;
import com.my12306.pojo.dto.CreateOrderDTO;
import com.my12306.pojo.vo.OrderVO;
import com.my12306.server.mapper.OrderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * 订单服务：下单、支付确认、取消、超时关单。
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderMapper orderMapper;
    private final InventoryService inventoryService;

    /**
     * 创建订单：校验余票 → 预占库存 → 写入待支付订单（设置 expiresAt）→ 返回 OrderVO。
     * 订单状态变更与库存变更需要在同一个事务中。
     */
    public OrderVO createOrder(CreateOrderDTO dto) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "下单尚未实现");
    }

    /**
     * 查询订单详情。
     */
    public OrderVO getOrder(String orderNo) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "订单查询尚未实现");
    }

    /**
     * 支付确认：仅待支付订单可确认；预占库存转为已售，订单变为已出票。
     */
    public OrderVO confirmPaid(String orderNo) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "支付确认尚未实现");
    }

    /**
     * 取消订单：仅待支付订单可取消；释放预占库存，订单变为已取消。
     */
    public OrderVO cancelOrder(String orderNo) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "取消订单尚未实现");
    }

    /**
     * 超时关单：扫描待支付且已超过 expiresAt 的订单，逐笔释放预占库存并标记为已超时。
     * 返回本次关闭的订单数量（供定时任务记录日志）。
     */
    public int expireTimeoutOrders() {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "超时关单尚未实现");
    }
}
