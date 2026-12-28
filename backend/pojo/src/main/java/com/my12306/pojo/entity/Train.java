package com.my12306.pojo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalTime;

/**
 * 车次（运行区间与时刻；具体日期的余票见 SeatInventory）。
 */
@Data
@TableName("train")
public class Train {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 车次号，例如：G1 */
    private String trainNo;

    private Long fromStationId;

    private Long toStationId;

    private LocalTime departTime;

    private LocalTime arriveTime;

    /** 历时（分钟） */
    private Integer durationMinutes;
}
