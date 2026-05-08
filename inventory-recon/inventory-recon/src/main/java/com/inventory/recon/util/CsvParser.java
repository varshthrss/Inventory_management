package com.inventory.recon.util;

import com.inventory.recon.model.StockMovement;
import com.opencsv.CSVReader;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
public class CsvParser {

    public List<StockMovement> parse(MultipartFile file) throws Exception {

        List<StockMovement> list = new ArrayList<>();
        CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()));

        String[] row;
        reader.readNext(); // skip header

        while ((row = reader.readNext()) != null) {
            StockMovement stock = new StockMovement();
            stock.setSku(row[0]);
            stock.setQuantity(Integer.parseInt(row[1]));
            stock.setMovementType(row[2]);
            stock.setSource(row[3]);
            stock.setMovementDate(LocalDate.parse(row[4]));
            list.add(stock);
        }

        return list;
    }
}