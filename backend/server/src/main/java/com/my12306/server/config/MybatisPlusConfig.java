package com.my12306.server.config;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Configuration;

/**
 * MyBatis-Plus 配置：当前阶段只需要扫描 mapper 接口。
 * 分页插件等后续按需添加（新版本 MyBatis-Plus 的分页插件需要额外引入 mybatis-plus-jsqlparser）。
 */
@Configuration
@MapperScan("com.my12306.server.mapper")
public class MybatisPlusConfig {
}
