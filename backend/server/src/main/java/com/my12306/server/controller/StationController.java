package com.my12306.server.controller;

import com.my12306.common.result.ApiResponse;
import com.my12306.pojo.entity.Station;
import com.my12306.server.service.StationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 车站接口。
 */
@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class StationController {

    private final StationService stationService;

    @GetMapping
    public ApiResponse<List<Station>> listAll() {
        return ApiResponse.success(stationService.listAll());
    }
}
