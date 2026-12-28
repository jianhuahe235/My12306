package com.my12306.server.service;

import com.my12306.common.enums.ResultCode;
import com.my12306.common.exception.BusinessException;
import com.my12306.pojo.entity.Station;
import com.my12306.server.mapper.StationMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 车站服务。
 */
@Service
@RequiredArgsConstructor
public class StationService {

    private final StationMapper stationMapper;

    /**
     * 查询全部车站。
     * TODO 实现提示：return stationMapper.selectList(null);
     */
    public List<Station> listAll() {
        throw new BusinessException(ResultCode.NOT_IMPLEMENTED, "车站查询尚未实现");
    }
}
