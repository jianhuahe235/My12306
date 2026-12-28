package com.my12306.server.controller;

import com.my12306.common.result.ApiResponse;
import com.my12306.pojo.dto.TrainQueryDTO;
import com.my12306.pojo.vo.TrainVO;
import com.my12306.server.service.TrainService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 车次查询接口。
 * 示例：GET /api/trains?from=北京南&to=上海虹桥&date=2026-12-29
 */
@RestController
@RequestMapping("/api/trains")
@RequiredArgsConstructor
public class TrainController {

    private final TrainService trainService;

    @GetMapping
    public ApiResponse<List<TrainVO>> queryTrains(@Valid @ModelAttribute TrainQueryDTO query) {
        return ApiResponse.success(trainService.queryTrains(query));
    }
}
