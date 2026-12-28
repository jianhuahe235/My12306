package com.my12306.server;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * 启动测试：使用 H2 内存库加载 Spring 上下文，验证配置和 Bean 装配，不依赖本机 MySQL。
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:my12306;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
class ServerApplicationTests {

    @Test
    void contextLoads() {
    }
}
