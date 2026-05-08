package com.inventory.recon.service;

import com.inventory.recon.dto.ReconciliationResultDto;
import com.inventory.recon.model.StockMovement;
import com.inventory.recon.repository.StockMovementRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReconciliationService {

    private final StockMovementRepository repository;

    public ReconciliationService(StockMovementRepository repository) {
        this.repository = repository;
    }

    public List<ReconciliationResultDto> reconcile(LocalDate date) {

        List<StockMovement> data = repository.findByMovementDate(date);

        Map<String, List<StockMovement>> grouped =
                data.stream().collect(Collectors.groupingBy(StockMovement::getSku));

        List<ReconciliationResultDto> results = new ArrayList<>();

        for (String sku : grouped.keySet()) {

            int totalIn = 0;
            int totalOut = 0;

            for (StockMovement sm : grouped.get(sku)) {
                if ("IN".equalsIgnoreCase(sm.getMovementType())) {
                    totalIn += sm.getQuantity();
                } else if ("OUT".equalsIgnoreCase(sm.getMovementType())) {
                    totalOut += sm.getQuantity();
                }
            }

            ReconciliationResultDto dto = new ReconciliationResultDto();
            dto.setSku(sku);
            dto.setTotalIn(totalIn);
            dto.setTotalOut(totalOut);
            dto.setNetStock(totalIn - totalOut);

            if (totalIn - totalOut < 0) {
                dto.setStatus("MISMATCH");
                dto.setReason("Stock OUT greater than Stock IN");
            } else {
                dto.setStatus("MATCH");
                dto.setReason("OK");
            }

            results.add(dto);
        }

        return results;
    }
}