package com.my12306.pojo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.my12306.common.enums.SeatType;
import lombok.Data;

import java.time.LocalDate;

/**
 * 日期库存：按「车次 + 乘车日期 + 席别」记录可售、预占、已售。
 * 约束：remaining + reserved + sold = total。
 */
@Data
@TableName("seat_inventory")
public class SeatInventory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long trainId;

    private LocalDate travelDate;

    private SeatType seatType;

    private Integer total;

    /** 可售余票 */
    private Integer remaining;

    /** 待支付订单预占的张数 */
    private Integer reserved;

    /** 已出票的张数 */
    private Integer sold;
}
