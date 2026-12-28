package com.my12306.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.my12306.pojo.entity.SeatInventory;

/**
 * 库存 Mapper。
 * 后续在 SeatInventoryMapper.xml 中补充预占、确认已售、释放的原子更新 SQL。
 */
public interface SeatInventoryMapper extends BaseMapper<SeatInventory> {
}
