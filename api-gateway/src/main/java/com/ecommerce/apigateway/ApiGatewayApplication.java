package com.ecommerce.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        ConfigurableApplicationContext ctx = SpringApplication.run(ApiGatewayApplication.class, args);
        String port = ctx.getEnvironment().getProperty("local.server.port", "8080");
        System.out.println("API Gateway started on port " + port + " - Open http://localhost:" + port);
    }
}
