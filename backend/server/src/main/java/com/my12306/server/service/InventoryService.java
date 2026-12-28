package com.my12306.server.service;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.enums.SeatType;
import com.my12306.common.exception.BusinessException;
import com.my12306.pojo.entity.SeatInventory;
import com.my12306.server.mapper.SeatInventoryMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

/**
 * 库存服务：查询、预占、确认已售、释放。
 * 业务约束：remaining + reserved + sold = total，任何操作都不能破坏这个等式。
 */
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final SeatInventoryMapper seatInventoryMapper;

    /**
     * 查询某车次某日期下的各席别库存。
     */
    public List<SeatInventory> listByTrainAndDate(Long trainId, LocalDate travelDate) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "库存查询尚未实现");
    }

    /**
     * 预占 1 张：remaining - 1，reserved + 1；余票不足时抛出库存不足。
     * TODO 实现提示：使用带条件原子更新 remaining > 0，影响行数为 0 表示余票不足。
     */
    public void reserve(Long trainId, LocalDate travelDate, SeatType seatType) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "库存预占尚未实现");
    }

    /**
     * 确认已售（支付成功）：reserved - 1，sold + 1。
     * TODO 实现提示：条件中校验 reserved > 0，防止重复确认或误扣。
     */
    public void confirmSold(Long trainId, LocalDate travelDate, SeatType seatType) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "库存确认已售尚未实现");
    }

    /**
     * 释放预占（取消订单 / 超时未支付）：reserved - 1，remaining + 1。
     * TODO 实现提示：条件中校验 reserved > 0，防止重复释放。
     */
    public void release(Long trainId, LocalDate travelDate, SeatType seatType) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "库存释放尚未实现");
    }
}
