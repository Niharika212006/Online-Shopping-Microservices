package com.ecommerce.productservice.service;

import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.exception.ProductNotFoundException;
import com.ecommerce.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public Product addProduct(Product product) {
        if (product.getCategory() == null || product.getCategory().isBlank()) {
            product.setCategory("Electronics");
        }
        return repository.save(product);
    }

    public List<Product> getAllProducts(String category, String search) {
        if (search != null && !search.isBlank()) {
            return repository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(search.trim(), search.trim());
        }
        if (category != null && !category.isBlank() && !category.equalsIgnoreCase("All")) {
            return repository.findByCategoryIgnoreCase(category.trim());
        }
        return repository.findAll();
    }

    public Product getProductById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    public Product updateProduct(Long id, Product updated) {
        Product product = getProductById(id);
        product.setName(updated.getName());
        product.setDescription(updated.getDescription());
        if (updated.getCategory() != null && !updated.getCategory().isBlank()) {
            product.setCategory(updated.getCategory());
        }
        product.setPrice(updated.getPrice());
        product.setQuantity(updated.getQuantity());
        if (updated.getImageUrl() != null && !updated.getImageUrl().isBlank()) {
            product.setImageUrl(updated.getImageUrl());
        }
        return repository.save(product);
    }

    // Called by order-service when an order is placed to keep inventory in sync
    public Product reduceStock(Long id, int amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Quantity to reduce must be positive");
        }
        Product product = getProductById(id);
        if (product.getQuantity() < amount) {
            throw new IllegalArgumentException(
                    "Only " + product.getQuantity() + " item(s) left in stock for " + product.getName());
        }
        product.setQuantity(product.getQuantity() - amount);
        return repository.save(product);
    }

    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        repository.delete(product);
    }
}
