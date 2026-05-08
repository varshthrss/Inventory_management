package com.inventory.recon.service;

import com.inventory.recon.model.StockMovement;
import com.inventory.recon.repository.StockMovementRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StockMovementService {

    private final StockMovementRepository repository;

    public StockMovementService(StockMovementRepository repository) {
        this.repository = repository;
    }

    // Save single record
    public StockMovement save(StockMovement stockMovement) {
        return repository.save(stockMovement);
    }

    // Save ALL (CSV upload)
    public List<StockMovement> saveAll(List<StockMovement> stockMovements) {
        return repository.saveAll(stockMovements);
    }

    // PERMANENT FIX: Delete all old data before new CSV upload
    public void deleteAll() {
        repository.deleteAll();
    }
}