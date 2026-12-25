package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.client.PaymentClient;
import com.ecommerce.orderservice.client.ProductClient;
import com.ecommerce.orderservice.client.UserClient;
import com.ecommerce.orderservice.dto.OrderRequest;
import com.ecommerce.orderservice.dto.PaymentDto;
import com.ecommerce.orderservice.dto.ProductDto;
import com.ecommerce.orderservice.dto.UserDto;
import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.exception.OrderNotFoundException;
import com.ecommerce.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class OrderService {

    private static final Set<String> VALID_STATUSES =
            Set.of("PENDING", "CONFIRMED", "PLACED", "SHIPPED", "DELIVERED", "CANCELLED");

    private final OrderRepository repository;
    private final ProductClient productClient;
    private final UserClient userClient;
    private final PaymentClient paymentClient;

    public OrderService(OrderRepository repository,
                        ProductClient productClient,
                        UserClient userClient,
                        PaymentClient paymentClient) {
        this.repository = repository;
        this.productClient = productClient;
        this.userClient = userClient;
        this.paymentClient = paymentClient;
    }

    public Order placeOrder(OrderRequest request) {
        UserDto user = userClient.getUserById(request.getUserId());
        ProductDto product = productClient.getProductById(request.getProductId());

        if (product.getQuantity() < request.getQuantity()) {
            throw new IllegalArgumentException(
                    "Only " + product.getQuantity() + " unit(s) available for " + product.getName());
        }

        double total = product.getPrice() * request.getQuantity();
        String address = (request.getShippingAddress() != null && !request.getShippingAddress().isBlank())
                ? request.getShippingAddress().trim()
                : user.getAddress();

        // Save order first so payment-service can reference its generated ID
        Order order = new Order();
        order.setUserId(user.getId());
        order.setCustomerName(user.getName());
        order.setProductId(product.getId());
        order.setProductName(product.getName());
        order.setQuantity(request.getQuantity());
        order.setUnitPrice(product.getPrice());
        order.setTotalAmount(total);
        order.setShippingAddress(address);
        order.setStatus("PENDING");
        order = repository.save(order);

        // Deduct stock from product-service
        productClient.reduceStock(product.getId(), request.getQuantity());

        // Trigger simulated payment through payment-service
        String method = (request.getPaymentMethod() == null || request.getPaymentMethod().isBlank())
                ? "UPI"
                : request.getPaymentMethod().trim().toUpperCase();

        PaymentDto paymentReq = new PaymentDto();
        paymentReq.setOrderId(order.getId());
        paymentReq.setUserId(user.getId());
        paymentReq.setAmount(total);
        paymentReq.setPaymentMethod(method);

        PaymentDto savedPayment = paymentClient.processPayment(paymentReq);
        order.setPaymentId(savedPayment.getId());
        order.setStatus("COD".equals(method) ? "PLACED" : "CONFIRMED");

        return repository.save(order);
    }

    public List<Order> getAllOrders() {
        return repository.findAllByOrderByOrderDateDesc();
    }

    public Order getOrderById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
    }

    public List<Order> getOrdersByUser(Long userId) {
        return repository.findByUserIdOrderByOrderDateDesc(userId);
    }

    public Order updateStatus(Long id, String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase();
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid status: " + status + ". Allowed: " + VALID_STATUSES);
        }
        Order order = getOrderById(id);
        order.setStatus(normalized);
        return repository.save(order);
    }
}
