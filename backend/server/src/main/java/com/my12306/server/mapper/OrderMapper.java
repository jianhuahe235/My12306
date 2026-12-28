package com.my12306.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.my12306.pojo.entity.Order;

/**
 * 订单 Mapper。
 * 后续在 OrderMapper.xml 中补充超时订单扫描等自定义 SQL。
 */
public interface OrderMapper extends BaseMapper<Order> {
}
