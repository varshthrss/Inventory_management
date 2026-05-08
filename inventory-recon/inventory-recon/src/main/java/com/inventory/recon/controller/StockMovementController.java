package com.inventory.recon.controller;

import com.inventory.recon.model.StockMovement;
import com.inventory.recon.service.StockMovementService;
import com.inventory.recon.util.CsvParser;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/stock")
public class StockMovementController {

    private final StockMovementService stockMovementService;
    private final CsvParser csvParser;

    public StockMovementController(StockMovementService stockMovementService,
                                   CsvParser csvParser) {
        this.stockMovementService = stockMovementService;
        this.csvParser = csvParser;
    }

    // API: Add single stock movement manually
    @PostMapping("/add")
    public StockMovement addStock(@RequestBody StockMovement stockMovement) {
        return stockMovementService.save(stockMovement);
    }

    // API: Upload CSV and save all records
    @PostMapping("/upload")
    public String uploadCsv(@RequestParam("file") MultipartFile file) throws Exception {

        // PERMANENT FIX: Delete ALL existing records before inserting new CSV data
        stockMovementService.deleteAll();

        // Parse & save new CSV rows
        stockMovementService.saveAll(csvParser.parse(file));

        return "CSV uploaded successfully";
    }
}