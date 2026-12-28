package com.my12306.pojo.vo;

import com.my12306.common.enums.SeatType;
import lombok.Data;

import java.math.BigDecimal;

/**
 * 车次下某一席别的票价与库存。
 */
@Data
public class SeatVO {

    private SeatType seatType;
    private String seatTypeName;
    private BigDecimal price;
    private Integer total;
    private Integer remaining;
    private Integer reserved;
    private Integer sold;
}
