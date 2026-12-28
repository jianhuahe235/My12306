package com.my12306.pojo.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * 车次查询参数：由 GET /api/trains 的查询参数绑定而来。
 */
@Data
public class TrainQueryDTO {

    @NotBlank(message = "出发站不能为空")
    private String from;

    @NotBlank(message = "到达站不能为空")
    private String to;

    @NotNull(message = "出发日期不能为空")
    @FutureOrPresent(message = "出发日期不能早于今天")
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;
}
