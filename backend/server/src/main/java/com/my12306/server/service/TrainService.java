package com.my12306.server.service;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.exception.BusinessException;
import com.my12306.pojo.dto.TrainQueryDTO;
import com.my12306.pojo.vo.TrainVO;
import com.my12306.server.mapper.TrainMapper;
import com.my12306.server.mapper.TrainSeatMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 车次查询服务。
 */
@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainMapper trainMapper;
    private final TrainSeatMapper trainSeatMapper;
    private final InventoryService inventoryService;

    /**
     * 查询车次，并组装各席别的票价与余票。
     * TODO 实现提示：
     * 1. 根据 from / to 找到出发站、到达站；
     * 2. 查询符合条件的车次；
     * 3. 对每个车次，读取 TrainSeat（票价、定员）和 InventoryService 的库存；
     * 4. 组装 TrainVO / SeatVO 返回。
     */
    public List<TrainVO> queryTrains(TrainQueryDTO query) {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "车次查询尚未实现");
    }
}
