package com.my12306.server.job;

import com.my12306.server.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 超时未支付订单的定时扫描任务。
 * 扫描间隔由 application.yml 的 my12306.order-timeout-scan-ms 配置，默认 30000 毫秒。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OrderTimeoutJob {

    private final OrderService orderService;

    /**
     * TODO 订单超时关单实现后启用：
     * int closed = orderService.expireTimeoutOrders();
     * if (closed > 0) { log.info("已关闭超时未支付订单 {} 笔", closed); }
     */
    @Scheduled(fixedDelayString = "${my12306.order-timeout-scan-ms:30000}")
    public void closeTimeoutOrders() {
        // 骨架阶段：业务方法尚未实现，定时任务暂不执行实际关单逻辑。
    }
}
