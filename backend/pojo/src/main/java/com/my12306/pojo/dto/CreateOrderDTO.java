package com.my12306.pojo.dto;

import com.my12306.common.enums.SeatType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

/**
 * 提交订单请求体：由 POST /api/orders 接收。
 * 第一版一个订单一个乘车人、一张票，因此不包含数量字段。
 */
@Data
public class CreateOrderDTO {

    @NotBlank(message = "车次号不能为空")
    private String trainNo;

    @NotNull(message = "出发日期不能为空")
    @FutureOrPresent(message = "出发日期不能早于今天")
    private LocalDate travelDate;

    @NotBlank(message = "出发站不能为空")
    private String from;

    @NotBlank(message = "到达站不能为空")
    private String to;

    @NotNull(message = "席别不能为空")
    private SeatType seatType;

    @NotBlank(message = "乘车人不能为空")
    @Size(max = 50, message = "乘车人姓名不能超过 50 个字符")
    private String passengerName;
}
