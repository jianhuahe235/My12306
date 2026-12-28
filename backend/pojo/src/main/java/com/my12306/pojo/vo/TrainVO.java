package com.my12306.pojo.vo;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * 车次查询返回项：车次基本信息 + 各席别（票价与余票）。
 */
@Data
public class TrainVO {

    private Long trainId;
    private String trainNo;
    private LocalDate travelDate;
    private String fromStation;
    private String toStation;
    private LocalTime departTime;
    private LocalTime arriveTime;
    private Integer durationMinutes;
    private List<SeatVO> seats;
}
