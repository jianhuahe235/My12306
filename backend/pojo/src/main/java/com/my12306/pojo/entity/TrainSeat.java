package com.my12306.pojo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.my12306.common.enums.SeatType;
import lombok.Data;

import java.math.BigDecimal;

/**
 * 车次席别：某车次某席别的票价与定员。
 */
@Data
@TableName("train_seat")
public class TrainSeat {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long trainId;

    private SeatType seatType;

    private BigDecimal price;

    /** 定员（可售总张数） */
    private Integer capacity;
}
